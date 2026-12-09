"use client";
/* eslint-disable react-hooks/immutability -- three.js objects (materials,
   uniforms, lights, the shared per-frame state) are mutable by design and
   are changed in frame callbacks and effects, never during render. */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "./fiber";
import { useDemo } from "../state";
import { roomById, type RoomId } from "../tokens";
import { createLightState } from "./atmosphere";
import { SceneContext, type SceneContextValue, type SceneShared } from "./context";
import { SceneMaterials } from "./materials";
import { createSkyUniforms, type WaterUniforms } from "./shaders";
import { Room } from "./Room";
import { Inn } from "./Inn";
import { Landscape } from "./Landscape";
import { Lighting } from "./Lighting";
import { CameraRig } from "./CameraRig";
import { Effects } from "./Effects";
import { disposeRoundedBoxes } from "./RoundedBox";
import s from "../lanthorn.module.css";

/**
 * The one WebGL context of the demo. Renders only while its stage is on
 * screen (IntersectionObserver → frameloop "never"), on demand when motion
 * is reduced, at a device pixel ratio between 1 and 1.75 that drops if the
 * frame rate does. Tells the demo when the first frame is up, and when the
 * context is lost, so the still can take its place.
 */
export default function Scene({ onFirstFrame, onLost }: { onFirstFrame: () => void; onLost: () => void }) {
  const { room, reduced, commitRoom, attachScene } = useDemo();
  const wrapRef = useRef<HTMLDivElement>(null);
  const snapRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(true);
  const maxDpr = useMemo(() => Math.min(1.75, Math.max(1, typeof window === "undefined" ? 1 : window.devicePixelRatio)), []);
  const [dpr, setDpr] = useState(maxDpr);

  const shared = useMemo<SceneShared>(
    () => ({
      mats: new SceneMaterials(),
      light: createLightState(),
      sky: createSkyUniforms(),
      water: {
        uWater: { value: new THREE.Color() },
        uSunColor: { value: new THREE.Color() },
        uSunVisible: { value: 0 },
        uLighthouse: { value: new THREE.Vector3() },
        uBeamAngle: { value: 0 },
        uBeam: { value: 0 },
        uFog: { value: new THREE.Color() },
        uLampGlow: { value: 0 },
        uWaveTime: { value: 0 },
      } satisfies WaterUniforms,
      anim: { t: 0 },
      door: { open: 0 },
      tour: { p: 0 },
      shadowsDirty: { value: true },
      shaftSource: { openings: [] },
      lamps: [],
      reduced,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- created once; `reduced` is kept current below
    [],
  );
  useLayoutEffect(() => {
    shared.reduced = reduced;
  }, [shared, reduced]);
  useEffect(
    () => () => {
      shared.mats.dispose();
      disposeRoundedBoxes();
    },
    [shared],
  );

  const look = roomById(room).look;
  useLayoutEffect(() => {
    shared.mats.apply(room, look);
    shared.shadowsDirty.value = true;
  }, [shared, room, look]);

  const ctx = useMemo<SceneContextValue>(() => ({ ...shared, roomId: room, look }), [shared, room, look]);

  // Render only while the stage is on screen.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setVisible(entries.some((e) => e.isIntersecting)), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const frameloop = !visible ? "never" : reduced ? "demand" : "always";

  return (
    <div ref={wrapRef} className={s.canvasWrap} aria-hidden="true">
      <Canvas
        className={s.canvas}
        shadows="percentage"
        dpr={dpr}
        frameloop={frameloop}
        gl={{ antialias: false, powerPreference: "high-performance", stencil: false, alpha: false }}
        camera={{ fov: 52, near: 0.08, far: 9000, position: [-3.0, 1.58, 6.15] }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            onLost();
          });
        }}
      >
        <SceneContext value={ctx}>
          {!reduced ? <FrameRate onSlow={() => setDpr((d) => Math.max(1, Math.round((d - 0.25) * 100) / 100))} /> : null}
          <CameraRig />
          <Lighting />
          <Landscape />
          <Inn />
          <Room />
          <Effects samples={dpr > 1.4 ? 2 : 4} />
          <FrameHooks
            visible={visible}
            snapRef={snapRef}
            onFirstFrame={onFirstFrame}
            onSwap={commitRoom}
            attach={attachScene}
          />
        </SceneContext>
      </Canvas>
      <canvas ref={snapRef} className={s.snapshot} aria-hidden="true" />
    </div>
  );
}

/**
 * Drops the pixel ratio a step when frames run long: averaged over two
 * seconds, more than 22 ms a frame (under ~45 fps). Never raises it again
 * within a visit, so the picture doesn't pump.
 */
function FrameRate({ onSlow }: { onSlow: () => void }) {
  const acc = useRef({ t: 0, n: 0, skip: 30 });
  useFrame((_, delta) => {
    const a = acc.current;
    if (a.skip > 0) {
      a.skip -= 1; // shader compiles and first uploads
      return;
    }
    a.t += delta;
    a.n += 1;
    if (a.t >= 2) {
      if (a.t / a.n > 0.022) {
        onSlow();
        a.skip = 30;
      }
      a.t = 0;
      a.n = 0;
    }
  });
  return null;
}

/**
 * After the composer has drawn a frame (priority 2): report the first frame,
 * and take the room-change snapshot for the crossfade. The drawing buffer is
 * still intact inside this frame, so no preserveDrawingBuffer is needed.
 */
function FrameHooks({
  visible,
  snapRef,
  onFirstFrame,
  onSwap,
  attach,
}: {
  visible: boolean;
  snapRef: React.RefObject<HTMLCanvasElement | null>;
  onFirstFrame: () => void;
  onSwap: (id: RoomId) => void;
  attach: (api: { swap: (id: RoomId) => void; invalidate: () => void } | null) => void;
}) {
  const { gl, invalidate } = useThree();
  const frames = useRef(0);
  const pending = useRef<RoomId | null>(null);
  const fade = useRef<number | null>(null);

  // While on screen, the demo can ask for a frame and for a crossfaded room change.
  useEffect(() => {
    if (!visible) {
      attach(null);
      return;
    }
    attach({
      swap: (id) => {
        pending.current = id;
        invalidate();
      },
      invalidate: () => invalidate(),
    });
    return () => attach(null);
  }, [visible, attach, invalidate]);

  useEffect(
    () => () => {
      if (fade.current) cancelAnimationFrame(fade.current);
    },
    [],
  );

  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onFirstFrame();
    const id = pending.current;
    if (!id) return;
    pending.current = null;
    const snap = snapRef.current;
    const src = gl.domElement;
    if (snap && src.width > 0) {
      const scale = Math.min(1, 1600 / src.width);
      snap.width = Math.round(src.width * scale);
      snap.height = Math.round(src.height * scale);
      const c2d = snap.getContext("2d");
      if (c2d) {
        c2d.drawImage(src, 0, 0, snap.width, snap.height);
        snap.style.transition = "none";
        snap.style.opacity = "1";
        if (fade.current) cancelAnimationFrame(fade.current);
        // two frames later (the new room is drawn), fade the snapshot out
        fade.current = requestAnimationFrame(() => {
          fade.current = requestAnimationFrame(() => {
            snap.style.transition = "opacity 520ms cubic-bezier(0.33, 0, 0.2, 1)";
            snap.style.opacity = "0";
            fade.current = null;
          });
        });
      }
    }
    onSwap(id);
  }, 2);

  return null;
}
