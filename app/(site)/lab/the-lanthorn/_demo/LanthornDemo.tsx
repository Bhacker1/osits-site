"use client";

/**
 * The Lanthorn: a working website for a FICTIONAL inn (concept demo).
 *
 * Loaded on demand (next/dynamic, ssr: false) by /lab/the-lanthorn's stage,
 * so none of this, three.js included, is in any page's initial JavaScript.
 * The 3D scene is a further chunk of its own: on a device without WebGL it
 * never downloads, and the inn's still takes its place.
 *
 * Host contract (app/lab/_stage/types.ts): it renders inside the stage's
 * `[data-lab-viewport]`, a scrolling size container. Layout uses container
 * queries and cq units; the tour reads that element's scroll, not the
 * window's; in-demo links scroll that element, never the host page.
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { LabDemoProps } from "../../_stage/types";
import { cx } from "@/components/ui/cx";
import { fontVars } from "./fonts";
import { PALETTE_VARS, type RoomId, type SectionId } from "./tokens";
import { DemoContext, useReducedMotion, type DemoContextValue, type SceneStatus } from "./state";
import { createClock, presetInstant, travel, type TimeMode } from "./time";
import { Nav } from "./ui/Nav";
import { Tour } from "./ui/Tour";
import { House, GettingHere, Footer } from "./ui/Sections";
import { Booking } from "./ui/Booking";
import s from "./lanthorn.module.css";

function detectWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    const ok = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

const CHAPTERS = new Set<SectionId>(["arrive", "rooms", "view", "balcony", "house"]);

export function LanthornDemo({ onReady, expanded }: LabDemoProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const base = useMemo(() => `ln-${uid.replace(/[^a-zA-Z0-9]/g, "")}`, [uid]);
  const idFor = useCallback((key: string) => `${base}-${key}`, [base]);
  const reduced = useReducedMotion();

  const [room, setRoom] = useState<RoomId>("keeper");
  const [mode, setModeState] = useState<TimeMode>("now");
  const [now, setNow] = useState(() => new Date());
  const [webgl] = useState(detectWebGL);
  const [sceneStatus, setSceneStatus] = useState<SceneStatus>(() => (webgl ? "loading" : "none"));

  const progress = useRef(0);
  const keyframes = useRef<number[]>([]);
  // Set to the real "now" by the effect below, before the scene's first frame.
  const clock = useRef(createClock(0));
  const swap = useRef<((id: RoomId) => void) | null>(null);
  const invalidate = useRef<(() => void) | null>(null);
  const refs = useMemo(() => ({ progress, keyframes, clock, swap, invalidate }), []);
  const setTour = useCallback((p: number, kf?: number[]) => {
    progress.current = p;
    if (kf) keyframes.current = kf;
    invalidate.current?.();
  }, []);
  const attachScene = useCallback((api: { swap: (id: RoomId) => void; invalidate: () => void } | null) => {
    swap.current = api?.swap ?? null;
    invalidate.current = api?.invalidate ?? null;
  }, []);

  // Wall clock: the light follows the real sun while "Now" is chosen.
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (mode !== "now") return;
    travel(clock.current, now.getTime(), performance.now(), true);
    invalidate.current?.();
  }, [mode, now]);

  const setMode = useCallback(
    (next: TimeMode) => {
      setModeState(next);
      const target = presetInstant(next, new Date()).getTime();
      travel(clock.current, target, performance.now(), reduced);
      invalidate.current?.();
    },
    [reduced],
  );

  const changeRoom = useCallback(
    (id: RoomId) => {
      if (id === room) return;
      if (swap.current && !reduced) swap.current(id);
      else setRoom(id);
    },
    [room, reduced],
  );

  const go = useCallback(
    (id: SectionId) => {
      const root = rootRef.current;
      if (!root) return;
      const viewport = root.closest<HTMLElement>("[data-lab-viewport]");
      if (!viewport) return;
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (id === "top") {
        viewport.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
        root.querySelector<HTMLElement>("[data-ln-focus='arrive']")?.focus({ preventScroll: true });
        return;
      }
      const sectionKey = id === "light" ? "view" : id;
      const target = root.querySelector<HTMLElement>(`[data-ln-section="${sectionKey}"]`);
      if (!target) return;
      const nav = CHAPTERS.has(sectionKey) ? 0 : (root.querySelector<HTMLElement>("[data-ln-nav]")?.offsetHeight ?? 0);
      const top = target.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop - nav;
      viewport.scrollTo({ top: Math.max(0, Math.round(top)), behavior: smooth ? "smooth" : "auto" });
      const focusEl =
        id === "light"
          ? root.querySelector<HTMLElement>("[data-ln-scrubber] input:checked")
          : root.querySelector<HTMLElement>(`[data-ln-focus="${sectionKey}"]`);
      focusEl?.focus({ preventScroll: true });
    },
    [],
  );

  const ctx = useMemo<DemoContextValue>(
    () => ({
      room,
      changeRoom,
      commitRoom: setRoom,
      mode,
      setMode,
      now,
      reduced,
      expanded,
      sceneStatus,
      setSceneStatus,
      refs,
      setTour,
      attachScene,
      go,
      idFor,
    }),
    [room, changeRoom, mode, setMode, now, reduced, expanded, sceneStatus, refs, setTour, attachScene, go, idFor],
  );

  // Ready once the first 3D frame is up (or there will be none); never later than six seconds.
  const readyRef = useRef(false);
  const signalReady = useCallback(() => {
    if (readyRef.current) return;
    readyRef.current = true;
    onReady?.({ goTo: (id: string) => go(id as SectionId) });
  }, [onReady, go]);
  useEffect(() => {
    if (sceneStatus !== "loading") signalReady();
  }, [sceneStatus, signalReady]);
  useEffect(() => {
    const t = window.setTimeout(signalReady, 6000);
    return () => window.clearTimeout(t);
  }, [signalReady]);

  return (
    <DemoContext value={ctx}>
      <div ref={rootRef} className={cx(fontVars, s.root)} style={PALETTE_VARS} data-ln-root>
        <Nav />
        <Tour webgl={webgl} />
        <House />
        <Booking />
        <GettingHere />
        <Footer />
      </div>
    </DemoContext>
  );
}
