"use client";

import { createContext, use, useSyncExternalStore, type RefObject } from "react";
import type { RoomId, SectionId } from "./tokens";
import type { SceneClock, TimeMode } from "./time";

export type SceneStatus = "loading" | "ready" | "none" | "lost";

/**
 * Values the 3D scene reads every frame. Refs, not state, so scrolling and
 * the moving sun never re-render React.
 */
export type SceneRefs = {
  /** Scroll position through the tour, 0 (at the door) → 1 (the façade). */
  progress: RefObject<number>;
  /** Tour progress at which each chapter's camera pose is reached. */
  keyframes: RefObject<number[]>;
  /** The instant whose sun is on screen (see time.ts). */
  clock: RefObject<SceneClock>;
  /** Set by the scene while it is live: snapshot, then swap the room (crossfade). */
  swap: RefObject<((id: RoomId) => void) | null>;
  /** Ask the scene for a frame (it renders on demand when motion is reduced). */
  invalidate: RefObject<(() => void) | null>;
};

export type DemoContextValue = {
  room: RoomId;
  /** Change the room; the scene crossfades when it is on screen. */
  changeRoom: (id: RoomId) => void;
  /** Applies a room immediately (the scene calls this mid-crossfade). */
  commitRoom: (id: RoomId) => void;
  mode: TimeMode;
  setMode: (mode: TimeMode) => void;
  /** Wall-clock "now", refreshed every 30 seconds. */
  now: Date;
  reduced: boolean;
  expanded: boolean;
  sceneStatus: SceneStatus;
  setSceneStatus: (s: SceneStatus) => void;
  refs: SceneRefs;
  /** The tour reports scroll progress and chapter positions here. */
  setTour: (progress: number, keyframes?: number[]) => void;
  /** The scene registers its crossfade and redraw hooks while it is live (null when it isn't). */
  attachScene: (api: { swap: (id: RoomId) => void; invalidate: () => void } | null) => void;
  go: (id: SectionId) => void;
  idFor: (key: string) => string;
};

export const DemoContext = createContext<DemoContextValue | null>(null);

export function useDemo(): DemoContextValue {
  const ctx = use(DemoContext);
  if (!ctx) throw new Error("useDemo: outside <LanthornDemo>");
  return ctx;
}

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}
