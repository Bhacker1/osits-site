"use client";

import { createContext, use } from "react";
import type * as THREE from "three";
import type { RoomId, RoomLook } from "../tokens";
import type { LightState } from "./atmosphere";
import type { SceneMaterials } from "./materials";
import type { SkyUniforms, WaterUniforms } from "./shaders";

/** Shared, per-frame-mutable values every part of the scene reads. */
export type SceneShared = {
  mats: SceneMaterials;
  light: LightState;
  sky: SkyUniforms;
  water: WaterUniforms;
  /** Seconds of animation time; frozen when motion is reduced. */
  anim: { t: number };
  /** Door swing, 0 (shut) → 1 (open), from the tour. */
  door: { open: number };
  /** Tour progress after smoothing (0 → 1). */
  tour: { p: number };
  /** Set when something that casts shadows moved; the sun's shadow map re-renders once. */
  shadowsDirty: { value: boolean };
  /** Meshes the window light shafts are built from (set by the room). */
  shaftSource: { openings: import("./geo").Opening[] };
  /** Lamp lights, registered by the furniture so the light controller can dim them. */
  lamps: THREE.PointLight[];
  reduced: boolean;
};

export type SceneContextValue = SceneShared & { roomId: RoomId; look: RoomLook };

export const SceneContext = createContext<SceneContextValue | null>(null);

export function useScene(): SceneContextValue {
  const v = use(SceneContext);
  if (!v) throw new Error("useScene: outside the scene");
  return v;
}
