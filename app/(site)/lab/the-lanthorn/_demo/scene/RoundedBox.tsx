"use client";

import { useMemo } from "react";
import type * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Soft-edged boxes for cushions, pillows and upholstery: geometries shared by size, freed with the scene. */
const cache = new Map<string, THREE.BufferGeometry>();

export function disposeRoundedBoxes() {
  for (const g of cache.values()) g.dispose();
  cache.clear();
}

function geometry(w: number, h: number, d: number, radius: number, segments: number) {
  const key = `${w}|${h}|${d}|${radius}|${segments}`;
  let g = cache.get(key);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, segments, Math.min(radius, Math.min(w, h, d) / 2 - 1e-4));
    cache.set(key, g);
  }
  return g;
}

type Props = {
  args: [number, number, number];
  radius?: number;
  smoothness?: number;
  material: THREE.Material;
  [prop: string]: unknown;
};

export function RoundedBox({ args, radius = 0.05, smoothness = 3, material, ...rest }: Props) {
  const [w, h, d] = args;
  const geo = useMemo(() => geometry(w, h, d, radius, smoothness), [w, h, d, radius, smoothness]);
  return <mesh geometry={geo} material={material} {...rest} />;
}
