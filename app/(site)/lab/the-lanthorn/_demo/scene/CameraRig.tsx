"use client";
/* eslint-disable react-hooks/immutability -- three.js objects (materials,
   uniforms, lights, the shared per-frame state) are mutable by design and
   are changed in frame callbacks and effects, never during render. */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "./fiber";
import { useDemo } from "../state";
import { useScene } from "./context";
import type { WindowLayout } from "../tokens";

/**
 * The tour's camera path, in the room's frame. Five chapter poses (door,
 * room, window, balcony, façade) with in-between points that keep the path
 * clear of walls: through the doorway, out through the balcony doors, and
 * up over the dunes for the pull-back.
 */
const PATH: { pos: [number, number, number]; look: [number, number, number] }[] = [
  { pos: [-3.0, 1.58, 6.15], look: [-1.9, 1.2, -1.6] },
  { pos: [-1.7, 1.62, 3.25], look: [-0.4, 1.3, -0.6] },
  { pos: [2.35, 1.72, 1.75], look: [-0.9, 0.95, -0.95] },
  { pos: [1.05, 1.32, -1.35], look: [1.7, 1.05, -14] },
  { pos: [-1.9, 1.5, -2.45], look: [-1.6, 1.25, -12] },
  { pos: [-1.45, 1.62, -3.95], look: [12, -2.4, -60] },
  { pos: [-6.5, 3.2, -24], look: [-1, 0.2, -6] },
  { pos: [-10.5, 4.4, -43], look: [0, 1.7, 0] },
];
/** Which path point each chapter rests on. */
const CHAPTER_POINT = [0, 2, 3, 5, 7];

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

function catmull(a: number, b: number, c: number, d: number, t: number) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
}

function sample(values: number[], u: number) {
  const n = values.length;
  const i = Math.min(n - 2, Math.max(0, Math.floor(u)));
  const t = u - i;
  return catmull(values[Math.max(0, i - 1)]!, values[i]!, values[i + 1]!, values[Math.min(n - 1, i + 2)]!, t);
}

/** Scroll position → path parameter, resting at each chapter's pose. */
export function pathParam(p: number, keyframes: number[]): number {
  const kf = keyframes.length === CHAPTER_POINT.length ? keyframes : CHAPTER_POINT.map((_, i) => i / (CHAPTER_POINT.length - 1));
  if (p <= kf[0]!) return CHAPTER_POINT[0]!;
  for (let c = 0; c < kf.length - 1; c++) {
    const a = kf[c]!;
    const b = kf[c + 1]!;
    if (p <= b) {
      const t = b > a ? (p - a) / (b - a) : 1;
      const e = smooth(0.1, 0.9, t);
      return CHAPTER_POINT[c]! + e * (CHAPTER_POINT[c + 1]! - CHAPTER_POINT[c]!);
    }
  }
  return CHAPTER_POINT[CHAPTER_POINT.length - 1]!;
}

/** Where to stand at the window: in front of each room's biggest opening, never facing a pier of wall. */
const WINDOW_X: Record<WindowLayout, number> = { seat: 1.05, twin: 1.85, doors: -0.05, vault: 1.0 };
const WINDOW_TURN: Record<WindowLayout, number> = { seat: 0.65, twin: 0.05, doors: 0.4, vault: 0.65 };

export function CameraRig() {
  const { refs, reduced } = useDemo();
  const { tour, door, look } = useScene();
  const path = useMemo(() => {
    const wx = WINDOW_X[look.windows];
    return PATH.map((k, i) =>
      i === 3 ? { pos: [wx, k.pos[1], k.pos[2]] as [number, number, number], look: [wx + WINDOW_TURN[look.windows], k.look[1], k.look[2]] as [number, number, number] } : k,
    );
  }, [look.windows]);
  const { camera, invalidate, size } = useThree();
  const spring = useRef({ p: refs.progress.current, v: 0 });
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });

  const curve = useMemo(() => new THREE.CatmullRomCurve3(path.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal", 0.5), [path]);
  const angles = useMemo(() => {
    const yaw: number[] = [];
    const pitch: number[] = [];
    path.forEach((k, i) => {
      const d = new THREE.Vector3(...k.look).sub(new THREE.Vector3(...k.pos)).normalize();
      let y = Math.atan2(-d.x, -d.z);
      if (i > 0) {
        const prev = yaw[i - 1]!;
        while (y - prev > Math.PI) y -= Math.PI * 2;
        while (y - prev < -Math.PI) y += Math.PI * 2;
      }
      yaw.push(y);
      pitch.push(Math.asin(d.y));
    });
    return { yaw, pitch };
  }, [path]);

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  const euler = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  const pos = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const s = spring.current;
    const target = refs.progress.current;
    if (reduced) {
      s.p = target;
      s.v = 0;
    } else {
      // critically damped spring toward the scroll position
      const omega = 6.5;
      const dt = Math.min(delta, 0.05);
      const steps = 4;
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const a = -2 * omega * s.v - omega * omega * (s.p - target);
        s.v += a * h;
        s.p += s.v * h;
      }
      if (Math.abs(s.p - target) < 1e-5 && Math.abs(s.v) < 1e-5) {
        s.p = target;
        s.v = 0;
      } else invalidate();
    }
    tour.p = s.p;
    const u = pathParam(s.p, refs.keyframes.current);
    door.open = 0.62 + 0.38 * smooth(0.05, 0.85, u);

    curve.getPoint(u / (PATH.length - 1), pos);
    camera.position.copy(pos);

    const ptr = pointer.current;
    if (!reduced) {
      ptr.sx += (ptr.x - ptr.sx) * Math.min(1, delta * 2.5);
      ptr.sy += (ptr.y - ptr.sy) * Math.min(1, delta * 2.5);
      if (Math.abs(ptr.x - ptr.sx) + Math.abs(ptr.y - ptr.sy) > 0.001) invalidate();
    } else {
      ptr.sx = 0;
      ptr.sy = 0;
    }
    euler.set(sample(angles.pitch, u) - ptr.sy * 0.025, sample(angles.yaw, u) - ptr.sx * 0.035, 0, "YXZ");
    camera.quaternion.setFromEuler(euler);

    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const fov = THREE.MathUtils.clamp((2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(37)) / aspect) * 180) / Math.PI, 46, 80);
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  }, -2);

  return null;
}
