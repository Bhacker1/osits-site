"use client";

import Image from "next/image";
import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { MODELS, buildSentence, type Build } from "../catalog";
import { HandGrab } from "../icons";
import { serif } from "../fonts";
import type { SceneBridge } from "../three/bridge";
import type { PartId } from "../three/board-model";
import type { PresetId } from "../three/rig";
import still from "../../_media/board-still.jpg";
import styles from "../demo.module.css";

/** three.js arrives in its own chunk, in parallel with the store UI. */
const BoardScene = lazy(() => import("../three/Scene"));

export const PRESETS: { id: PresetId; label: string }[] = [
  { id: "hero", label: "Hero" },
  { id: "deck", label: "Deck" },
  { id: "profile", label: "Profile" },
  { id: "tail", label: "Tail detail" },
];

export const PART_LABELS: { id: PartId; name: string }[] = [
  { id: "deck", name: "Deck skin" },
  { id: "rails", name: "Rails" },
  { id: "frame", name: "Frame and stringer" },
  { id: "bottom", name: "Bottom skin" },
  { id: "finbox", name: "Fin box" },
];

/** If the renderer can't start, show the still instead of breaking the store. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props = {
  build: Build;
  preset: PresetId | null;
  onPreset: (id: PresetId | null) => void;
  bridge: SceneBridge;
  reduced: boolean;
  /** False while the store is hidden (checkout): the scene stops drawing. */
  shown: boolean;
  howActive: boolean;
  activeStep: number;
  onReady: () => void;
  stageRef: RefObject<HTMLDivElement | null>;
};

/**
 * Can this browser draw WebGL 2? A throwaway context, released at once, so
 * there is never more than one live context and three.js never has to fail
 * (and log) on a browser without WebGL.
 */
function webglAvailable(): boolean {
  if (typeof window === "undefined" || typeof window.WebGL2RenderingContext !== "function") return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function Stage3D({ build, preset, onPreset, bridge, reduced, shown, howActive, activeStep, onReady, stageRef }: Props) {
  const [mode, setMode] = useState<"3d" | "still">(() => (webglAvailable() ? "3d" : "still"));
  const [visible, setVisible] = useState(false);
  const [fontFamily, setFontFamily] = useState("");
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ id: number; x: number; y: number; t: number; moved: boolean } | null>(null);
  const readyRef = useRef(onReady);
  const model = MODELS[build.model];

  useEffect(() => {
    readyRef.current = onReady;
  }, [onReady]);

  // Draw only while the stage is on screen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setVisible(entries.some((e) => e.isIntersecting)), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [stageRef]);

  // The engraving is drawn with the demo's serif, once it has loaded.
  useEffect(() => {
    let cancelled = false;
    const family = serif.style.fontFamily;
    document.fonts
      .load(`400 64px ${family}`, "Brinewood")
      .catch(() => [])
      .then(() => {
        if (!cancelled) setFontFamily(family);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // No WebGL: the still is the first meaningful paint.
  useEffect(() => {
    if (mode === "still") readyRef.current();
  }, [mode]);

  useEffect(() => {
    if (visible && shown) bridge.invalidate();
  }, [visible, shown, bridge]);

  useEffect(() => {
    bridge.setActive(activeStep);
  }, [bridge, activeStep]);

  const touched = () => bridge.touch();

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
    bridge.rig?.dragStart();
    touched();
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
      onPreset(null);
    }
    const now = performance.now();
    bridge.rig?.drag(dx, e.pointerType === "touch" ? 0 : dy, now - d.t);
    d.x = e.clientX;
    d.y = e.clientY;
    d.t = now;
    touched();
    bridge.invalidate();
  }
  function endDrag(e: React.PointerEvent<HTMLDivElement>, fling: boolean) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    bridge.rig?.dragEnd(fling && d.moved && performance.now() - d.t < 80 && !reduced);
    touched();
    bridge.invalidate();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return;
    const step: Record<string, [number, number]> = {
      ArrowLeft: [0.26, 0],
      ArrowRight: [-0.26, 0],
      ArrowUp: [0, -0.12],
      ArrowDown: [0, 0.12],
    };
    const s = step[e.key];
    if (!s) return;
    e.preventDefault();
    bridge.rig?.nudge(s[0], s[1], reduced);
    onPreset(null);
    touched();
    bridge.invalidate();
  }

  const summaryId = "bw-stage-summary";

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      data-how={howActive ? "" : undefined}
      tabIndex={0}
      role="group"
      aria-roledescription="3D view"
      aria-label="Your board. Arrow keys turn it."
      aria-describedby={summaryId}
      onKeyDown={onKeyDown}
    >
      <p id={summaryId} className={styles.srOnly}>
        {buildSentence(build)}
      </p>

      {mode === "3d" ? (
        <div
          className={styles.canvasWrap}
          data-dragging={dragging ? "" : undefined}
          aria-hidden="true"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => endDrag(e, true)}
          onPointerCancel={(e) => endDrag(e, false)}
          onLostPointerCapture={(e) => endDrag(e, false)}
        >
          <SceneBoundary onError={() => setMode("still")}>
            <Suspense fallback={null}>
              <BoardScene
                build={build}
                preset={preset}
                bridge={bridge}
                reduced={reduced}
                fontFamily={fontFamily}
                active={visible && shown}
                onReady={() => readyRef.current()}
                onLost={() => setMode("still")}
              />
            </Suspense>
          </SceneBoundary>
        </div>
      ) : (
        <Image
          src={still}
          alt=""
          className={styles.still}
          sizes="(min-width: 760px) 66vw, 100vw"
          quality={80}
          priority
          onLoad={() => readyRef.current()}
        />
      )}

      <div className={styles.stageCaption} aria-hidden="true">
        <p className={styles.stageName}>{model.name}</p>
        <p className={styles.stageDims}>
          {model.length} × {model.width} × {model.thick}
          <span className={styles.stageShape}> · {model.shapeLine}</span>
        </p>
      </div>

      <div className={styles.labels} aria-hidden="true">
        <svg className={styles.leaders}>
          {PART_LABELS.map((p, i) => (
            <g key={p.id} data-active={howActive && activeStep === i ? "" : undefined}>
              <line ref={(el) => bridge.setLine(p.id, el)} style={{ opacity: 0 }} />
              <circle r="4" ref={(el) => bridge.setDot(p.id, el)} style={{ opacity: 0 }} />
            </g>
          ))}
        </svg>
        {PART_LABELS.map((p, i) => (
          <div
            key={p.id}
            className={styles.label}
            data-active={howActive && activeStep === i ? "" : undefined}
            ref={(el) => bridge.setLabel(p.id, el)}
          >
            <span className={styles.labelNum}>{String(i + 1).padStart(2, "0")}</span>
            <span className={styles.labelName}>{p.name}</span>
          </div>
        ))}
      </div>

      {mode === "3d" ? (
        <div className={styles.stageTools}>
          <p className={styles.hint} aria-hidden="true">
            <HandGrab />
            Drag to turn
          </p>
          <div className={styles.presets} role="group" aria-label="Camera views">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={styles.preset}
                aria-pressed={preset === p.id}
                onClick={() => {
                  onPreset(p.id);
                  touched();
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
