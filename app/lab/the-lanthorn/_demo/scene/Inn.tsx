"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "./fiber";
import { useScene } from "./context";
import { boxes, mergeAll, wallGeometry, worldUV, ROOM, type Box, type Opening, type RectOpening } from "./geo";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { lettering, rng } from "./textures";
import { serif } from "../fonts";

/**
 * The house: a two-storey shingle-style inn with a front cross gable over
 * the Keeper's Room, a porch below and an open balcony above, all facing
 * the water (−z). Built around the one room that exists inside: its window
 * wall fills the pentagon cut out of the façade.
 */

export const INN = {
  x0: -12,
  x1: 12,
  front: -3,
  back: 10,
  ground: -3.4,
  floor0: -3.25,
  eave: 3.4,
  ridge: 8.6,
  ridgeZ: 3.5,
  deckFront: -6,
} as const;

function useDisposable<T extends { dispose(): void }>(value: T): T {
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

type Win = { x: number; y0: number; y1: number; w: number; glow: number; door?: boolean };

const r = rng(40);
const SECOND: Win[] = [-10.3, -7.6, -5.0, 5.0, 7.6, 10.3].map((x) => ({ x, y0: 0.6, y1: 2.35, w: 1.05, glow: r() < 0.3 ? 0 : 0.6 + r() * 0.6 }));
const FIRST: Win[] = [
  ...[-9.6, -6.4, 6.4, 9.6].map((x) => ({ x, y0: -3.25, y1: -1.0, w: 1.3, glow: 0.8 + r() * 0.5, door: true })),
  { x: -3.6, y0: -2.6, y1: -1.1, w: 1.0, glow: 1.0 },
  { x: 3.6, y0: -2.6, y1: -1.1, w: 1.0, glow: 0.7 },
  { x: 0, y0: -3.25, y1: -0.95, w: 1.5, glow: 1.2, door: true },
];

function winOpening(w: Win): RectOpening {
  return { kind: "rect", x0: w.x - w.w / 2, x1: w.x + w.w / 2, y0: w.y0, y1: w.y1, role: "window", cols: w.door ? 2 : 2, rows: w.door ? 4 : 3 };
}

export function Inn() {
  const { mats, look } = useScene();

  /* ------------------------------------------------------- the front */
  const front = useDisposable(
    useMemo(() => {
      const outline: [number, number][] = [
        [INN.x0, -3.62],
        [INN.x1, -3.62],
        [INN.x1, INN.eave],
        [3.62, INN.eave],
        [0, 7.45],
        [-3.62, INN.eave],
        [INN.x0, INN.eave],
      ];
      const holes: Opening[] = [...SECOND, ...FIRST].map(winOpening);
      // the Keeper's Room's own wall fills this pentagon
      const room = new THREE.Path();
      room.moveTo(3, -0.02);
      room.lineTo(-3, -0.02);
      room.lineTo(-3, ROOM.wallH);
      room.lineTo(0, ROOM.apex);
      room.lineTo(3, ROOM.wallH);
      room.closePath();
      // Build with the extra pentagon hole (mirrored, as the face looks toward −z).
      const s2 = new THREE.Shape();
      [...outline].reverse().forEach(([x, y], i) => (i ? s2.lineTo(-x, y) : s2.moveTo(-x, y)));
      s2.closePath();
      for (const o of holes) {
        const h = new THREE.Path();
        if (o.kind === "rect") {
          h.moveTo(-o.x0, o.y0);
          h.lineTo(-o.x1, o.y0);
          h.lineTo(-o.x1, o.y1);
          h.lineTo(-o.x0, o.y1);
          h.closePath();
        }
        s2.holes.push(h);
      }
      s2.holes.push(room);
      const g = new THREE.ShapeGeometry(s2, 12);
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setX(i, -uv.getX(i));
      return g;
    }, []),
  );

  const sides = useDisposable(
    useMemo(() => {
      const prof: [number, number][] = [
        [INN.front, -3.62],
        [INN.back, -3.62],
        [INN.back, INN.eave],
        [INN.ridgeZ, INN.ridge],
        [INN.front, INN.eave],
      ];
      const left = wallGeometry(prof, []);
      left.rotateY(-Math.PI / 2);
      left.translate(INN.x0, 0, 0);
      const right = wallGeometry(
        prof.map(([z, y]) => [-z, y] as [number, number]),
        [],
      );
      right.rotateY(Math.PI / 2);
      right.translate(INN.x1, 0, 0);
      const back = new THREE.PlaneGeometry(INN.x1 - INN.x0, INN.eave + 3.62);
      back.translate(0, (INN.eave - 3.62) / 2, INN.back);
      return mergeAll([left, right, back]);
    }, []),
  );

  /* -------------------------------------------------------- the roofs */
  const roof = useDisposable(
    useMemo(() => {
      const run = INN.ridgeZ - -3.6;
      const len = Math.hypot(run, INN.ridge - 3.25);
      const ang = Math.atan2(INN.ridge - 3.25, run);
      const cz = (INN.ridgeZ + -3.6) / 2;
      const cy = (INN.ridge + 3.25) / 2;
      const list: Box[] = [
        // front slope, either side of the cross gable, and a strip behind it
        { s: [8.9, 0.16, len], p: [-8.15, cy, cz], r: [-ang, 0, 0] },
        { s: [8.9, 0.16, len], p: [8.15, cy, cz], r: [-ang, 0, 0] },
        { s: [7.6, 0.16, len * 0.42], p: [0, INN.ridge - len * 0.21 * Math.sin(ang), INN.ridgeZ - len * 0.21 * Math.cos(ang)], r: [-ang, 0, 0] },
        // back slope
        { s: [25.2, 0.16, len], p: [0, cy, INN.ridgeZ + run / 2], r: [ang, 0, 0] },
      ];
      // the cross gable over the Keeper's Room
      const gRun = 3.98;
      const gRise = 7.65 - 3.12;
      const gLen = Math.hypot(gRun, gRise);
      const gAng = Math.atan2(gRise, gRun);
      list.push({ s: [gLen, 0.16, 6.8], p: [-gRun / 2, (7.65 + 3.12) / 2, -0.35], r: [0, 0, gAng] });
      list.push({ s: [gLen, 0.16, 6.8], p: [gRun / 2, (7.65 + 3.12) / 2, -0.35], r: [0, 0, -gAng] });
      return worldUV(boxes(list));
    }, []),
  );
  const trim = useDisposable(
    useMemo(() => {
      const list: Box[] = [
        // corner boards, eave fascia, water table
        { s: [0.22, 7.0, 0.22], p: [INN.x0, -0.1, INN.front - 0.02] },
        { s: [0.22, 7.0, 0.22], p: [INN.x1, -0.1, INN.front - 0.02] },
        { s: [8.9, 0.22, 0.12], p: [-8.15, 3.22, -3.62] },
        { s: [8.9, 0.22, 0.12], p: [8.15, 3.22, -3.62] },
        { s: [24.2, 0.16, 0.08], p: [0, -3.5, INN.front - 0.04] },
        // the band between the storeys
        { s: [24.2, 0.18, 0.06], p: [0, -0.42, INN.front - 0.03] },
      ];
      // window trim (frames, sills, heads) on both storeys
      for (const w of [...SECOND, ...FIRST]) {
        const o = winOpening(w);
        list.push({ s: [w.w + 0.32, 0.14, 0.1], p: [w.x, o.y1 + 0.07, INN.front - 0.05] });
        if (!w.door) list.push({ s: [w.w + 0.26, 0.06, 0.16], p: [w.x, o.y0 - 0.03, INN.front - 0.08] });
        list.push({ s: [0.12, o.y1 - o.y0, 0.08], p: [o.x0 - 0.06, (o.y0 + o.y1) / 2, INN.front - 0.04] });
        list.push({ s: [0.12, o.y1 - o.y0, 0.08], p: [o.x1 + 0.06, (o.y0 + o.y1) / 2, INN.front - 0.04] });
        // the sash and muntins
        const inset: RectOpening = { ...o };
        const zg = INN.front + 0.08;
        const ww = o.x1 - o.x0;
        const hh = o.y1 - o.y0;
        list.push({ s: [ww, 0.05, 0.05], p: [w.x, o.y0 + 0.025, zg] }, { s: [ww, 0.05, 0.05], p: [w.x, o.y1 - 0.025, zg] });
        list.push({ s: [0.05, hh, 0.05], p: [o.x0 + 0.025, (o.y0 + o.y1) / 2, zg] }, { s: [0.05, hh, 0.05], p: [o.x1 - 0.025, (o.y0 + o.y1) / 2, zg] });
        for (let i = 1; i < inset.cols; i++) list.push({ s: [0.03, hh, 0.04], p: [o.x0 + (ww * i) / inset.cols, (o.y0 + o.y1) / 2, zg] });
        for (let j = 1; j < inset.rows; j++) list.push({ s: [ww, 0.03, 0.04], p: [w.x, o.y0 + (hh * j) / inset.rows, zg] });
      }
      // the round window's surround in the gable
      return boxes(list);
    }, []),
  );
  const reveals = useDisposable(
    useMemo(() => {
      const parts: THREE.BufferGeometry[] = [];
      for (const w of [...SECOND, ...FIRST]) {
        const o = winOpening(w);
        const d = 0.2;
        const top = new THREE.PlaneGeometry(o.x1 - o.x0, d);
        top.rotateX(Math.PI / 2);
        top.translate(w.x, o.y1, INN.front + d / 2);
        const l = new THREE.PlaneGeometry(d, o.y1 - o.y0);
        l.rotateY(Math.PI / 2);
        l.translate(o.x0, (o.y0 + o.y1) / 2, INN.front + d / 2);
        const rr = new THREE.PlaneGeometry(d, o.y1 - o.y0);
        rr.rotateY(-Math.PI / 2);
        rr.translate(o.x1, (o.y0 + o.y1) / 2, INN.front + d / 2);
        parts.push(top, l, rr);
      }
      return mergeAll(parts);
    }, []),
  );
  const panes = useDisposable(
    useMemo(() => {
      const parts: THREE.BufferGeometry[] = [];
      for (const w of [...SECOND, ...FIRST]) {
        const p = new THREE.PlaneGeometry(w.w, w.y1 - w.y0);
        p.rotateY(Math.PI);
        p.translate(w.x, (w.y0 + w.y1) / 2, INN.front + 0.1);
        parts.push(p);
      }
      return mergeAll(parts);
    }, []),
  );
  /** Rooms behind the other windows: a warm plane, a curtain either side; some rooms stay dark. */
  const glow = useDisposable(
    useMemo(() => {
      // Coloured per vertex, so built unindexed and merged directly (mergeAll keeps only position/normal/uv).
      const parts: THREE.BufferGeometry[] = [];
      const warm = new THREE.Color("#ffb067");
      for (const w of [...SECOND, ...FIRST]) {
        const p = new THREE.PlaneGeometry(w.w + 0.4, w.y1 - w.y0 + 0.4, 1, 4).toNonIndexed();
        p.rotateY(Math.PI);
        p.translate(w.x, (w.y0 + w.y1) / 2, INN.front + 0.45);
        const pos = p.attributes.position as THREE.BufferAttribute;
        const colors = new Float32Array(pos.count * 3);
        for (let i = 0; i < pos.count; i++) {
          const k = w.glow * (0.65 + 0.35 * ((pos.getY(i) - w.y0) / (w.y1 - w.y0 + 0.01)));
          colors[i * 3] = warm.r * k;
          colors[i * 3 + 1] = warm.g * k;
          colors[i * 3 + 2] = warm.b * k;
        }
        p.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        parts.push(p);
      }
      const g = mergeGeometries(parts, false) ?? new THREE.BufferGeometry();
      parts.forEach((p) => p.dispose());
      return g;
    }, []),
  );

  /* ------------------------------------------- porch, balcony, steps */
  const porch = useDisposable(
    useMemo(() => {
      const list: Box[] = [
        // upper deck (the balcony's floor and the porch's ceiling)
        { s: [24.6, 0.3, 3.0], p: [0, -0.15, -4.5] },
        // porch floor and the steps down to the boardwalk
        { s: [24.6, 0.22, 3.0], p: [0, -3.36, -4.5] },
        { s: [2.6, 0.2, 0.36], p: [0, -3.55, -6.18] },
        { s: [2.6, 0.2, 0.36], p: [0, -3.75, -6.5] },
        // foundation
        { s: [24.2, 0.45, 13.1], p: [0, -3.48, 3.5] },
      ];
      return boxes(list);
    }, []),
  );
  const posts = useDisposable(
    useMemo(() => {
      const list: Box[] = [];
      for (const x of [-12.15, -9, -6, -3.2, 3.2, 6, 9, 12.15]) {
        list.push({ s: [0.2, 3.0, 0.2], p: [x, -1.75, -5.85] });
        list.push({ s: [0.3, 0.12, 0.3], p: [x, -3.2, -5.85] });
      }
      // balcony railing
      list.push({ s: [24.5, 0.07, 0.12], p: [0, 1.02, -5.9] });
      list.push({ s: [24.5, 0.05, 0.06], p: [0, 0.1, -5.9] });
      for (const x of [-12.2, 12.2]) {
        list.push({ s: [0.12, 0.07, 2.9], p: [x, 1.02, -4.45] });
        list.push({ s: [0.06, 0.05, 2.9], p: [x, 0.1, -4.45] });
      }
      for (const x of [-12.2, -6, 0, 6, 12.2]) list.push({ s: [0.14, 1.12, 0.14], p: [x, 0.56, -5.9] });
      // the porch's fascia, and the porch rail either side of the steps
      list.push({ s: [24.6, 0.32, 0.08], p: [0, -0.16, -6.02] });
      for (const [a, b] of [
        [-12.1, -1.4],
        [1.4, 12.1],
      ]) {
        list.push({ s: [b! - a!, 0.06, 0.1], p: [(a! + b!) / 2, -2.4, -5.85] });
        list.push({ s: [b! - a!, 0.05, 0.06], p: [(a! + b!) / 2, -3.16, -5.85] });
      }
      return boxes(list);
    }, []),
  );
  const balusters = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let x = -12.1; x <= 12.1; x += 0.14) out.push(new THREE.Matrix4().makeTranslation(x, 0.56, -5.9));
    for (const x of [-12.2, 12.2]) for (let z = -5.8; z <= -3.1; z += 0.14) out.push(new THREE.Matrix4().makeTranslation(x, 0.56, z));
    // the porch below has a rail too
    for (let x = -12.1; x <= 12.1; x += 0.16) if (Math.abs(x) > 1.4) out.push(new THREE.Matrix4().makeTranslation(x, -2.85, -5.85));
    return out;
  }, []);
  const balRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = balRef.current;
    if (!m) return;
    balusters.forEach((mat, i) => m.setMatrixAt(i, mat));
    m.instanceMatrix.needsUpdate = true;
  }, [balusters]);

  const chimneys = useDisposable(
    useMemo(
      () =>
        boxes([
          { s: [1.1, 5.0, 0.9], p: [-8.6, 8.4, 6.0] },
          { s: [1.1, 5.0, 0.9], p: [8.6, 8.4, 6.0] },
          { s: [1.3, 0.16, 1.1], p: [-8.6, 10.95, 6.0] },
          { s: [1.3, 0.16, 1.1], p: [8.6, 10.95, 6.0] },
        ]),
      [],
    ),
  );

  return (
    <group dispose={null}>
      <mesh geometry={front} position-z={INN.front} rotation-y={Math.PI} material={mats.shingleWall} castShadow receiveShadow />
      <mesh geometry={sides} material={mats.shingleWall} castShadow receiveShadow />
      <mesh geometry={roof} material={mats.shingleRoof} castShadow receiveShadow />
      <mesh geometry={trim} material={mats.trimOut} castShadow receiveShadow />
      <mesh geometry={reveals} material={mats.trimOut} />
      <mesh geometry={panes} material={mats.glassOut} renderOrder={2} />
      <mesh geometry={glow} material={mats.windowGlow} />
      <mesh geometry={porch} material={mats.deck} castShadow receiveShadow />
      <mesh geometry={posts} material={mats.trimOut} castShadow receiveShadow />
      <instancedMesh ref={balRef} args={[undefined, undefined, balusters.length]} material={mats.trimOut} castShadow>
        <boxGeometry args={[0.045, 0.86, 0.045]} />
      </instancedMesh>
      <mesh geometry={chimneys} material={mats.brick} castShadow />
      <GableTrim />
      <BalconyChairs />
      <Sign />
      <Lanterns />
      {look.windows === "doors" ? <Planters /> : null}
    </group>
  );
}

/** Two painted Adirondack chairs and a little table, facing the water from the Keeper's balcony. */
function BalconyChairs() {
  const { mats } = useScene();
  const geo = useDisposable(
    useMemo(() => {
      const chair = (cx: number, cz: number, turn: number): Box[] => {
        const parts: Box[] = [];
        const local: Box[] = [
          // seat slats, sloping back
          ...[0, 1, 2, 3, 4].map((i): Box => ({ s: [0.62, 0.025, 0.08], p: [0, 0.36 - i * 0.025, -0.24 + i * 0.11], r: [-0.22, 0, 0] })),
          // back slats, fanned
          ...[-2, -1, 0, 1, 2].map((i): Box => ({ s: [0.09, 0.85, 0.02], p: [i * 0.12, 0.72, 0.36], r: [0.42, 0, -i * 0.05] })),
          { s: [0.7, 0.03, 0.04], p: [0, 0.62, 0.27], r: [0.42, 0, 0] },
          // arms
          { s: [0.12, 0.025, 0.62], p: [-0.38, 0.6, -0.04] },
          { s: [0.12, 0.025, 0.62], p: [0.38, 0.6, -0.04] },
          // legs
          { s: [0.05, 0.6, 0.05], p: [-0.36, 0.3, -0.3] },
          { s: [0.05, 0.6, 0.05], p: [0.36, 0.3, -0.3] },
          { s: [0.05, 0.42, 0.05], p: [-0.33, 0.21, 0.24] },
          { s: [0.05, 0.42, 0.05], p: [0.33, 0.21, 0.24] },
        ];
        const m = new THREE.Matrix4().makeRotationY(turn).setPosition(cx, 0, cz);
        for (const b of local) {
          const v = new THREE.Vector3(...b.p).applyMatrix4(m);
          parts.push({ s: b.s, p: [v.x, v.y, v.z], r: [b.r?.[0] ?? 0, (b.r?.[1] ?? 0) + turn, b.r?.[2] ?? 0] });
        }
        return parts;
      };
      return boxes([
        ...chair(0.55, -5.0, Math.PI + 0.25),
        ...chair(2.05, -5.05, Math.PI - 0.2),
        { s: [0.42, 0.03, 0.42], p: [1.3, 0.46, -5.25] },
        { s: [0.04, 0.45, 0.04], p: [1.3, 0.225, -5.25] },
      ]);
    }, []),
  );
  return <mesh geometry={geo} material={mats.trimOut} castShadow receiveShadow />;
}

/** Rake boards along the cross gable and a ring around its round window. */
function GableTrim() {
  const { mats } = useScene();
  const geo = useDisposable(
    useMemo(() => {
      const ang = Math.atan2(7.45 - INN.eave, 3.62);
      const len = Math.hypot(3.62, 7.45 - INN.eave) + 0.4;
      return boxes([
        { s: [len, 0.2, 0.1], p: [-1.81, (7.45 + INN.eave) / 2 + 0.08, -3.68], r: [0, 0, ang] },
        { s: [len, 0.2, 0.1], p: [1.81, (7.45 + INN.eave) / 2 + 0.08, -3.68], r: [0, 0, -ang] },
      ]);
    }, []),
  );
  return (
    <>
      <mesh geometry={geo} material={mats.trimOut} castShadow />
      <mesh position={[0, 3.95, INN.front - 0.05]} material={mats.trimOut}>
        <torusGeometry args={[0.52, 0.07, 10, 40]} />
      </mesh>
    </>
  );
}

function Sign() {
  const { mats } = useScene();
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    let live = true;
    document.fonts
      .load(`104px ${serif.style.fontFamily}`)
      .catch(() => undefined)
      .finally(() => live && setFontReady(true));
    return () => {
      live = false;
    };
  }, []);
  const tex = useDisposable(
    useMemo(
      () =>
        lettering("THE LANTHORN", {
          font: serif.style.fontFamily,
          w: 1024,
          h: 168,
          bg: "#1f2b25",
          fg: "#e9dcc0",
          size: 104,
          tracking: 0.16,
          border: "#b08a52",
        }),
      // eslint-disable-next-line react-hooks/exhaustive-deps -- repaint once the face has loaded
      [fontReady],
    ),
  );
  const mat = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, envMapIntensity: 1 }), [tex]));
  return (
    <group position={[0, 0.48, -6.06]}>
      <mesh material={mats.deck}>
        <boxGeometry args={[3.5, 0.62, 0.06]} />
      </mesh>
      <mesh position-z={-0.032} rotation-y={Math.PI} material={mat}>
        <planeGeometry args={[3.4, 0.56]} />
      </mesh>
    </group>
  );
}

/** Brass lanterns by the door and on the porch posts; lit from dusk. */
function Lanterns() {
  const { mats, light } = useScene();
  const spots: [number, number, number][] = [
    [-1.15, -1.55, -3.1],
    [1.15, -1.55, -3.1],
    [-3.2, -1.2, -6.0],
    [3.2, -1.2, -6.0],
    [1.3, 0.62, -5.25],
  ];
  const glowRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = glowRef.current;
    if (!m) return;
    spots.forEach((p, i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)));
    m.instanceMatrix.needsUpdate = true;
  });
  useFrame(() => {
    const k = 0.15 + light.lamps * 5;
    mats.lanternGlow.color.setRGB(1.0 * k, 0.62 * k, 0.3 * k);
  });
  return (
    <>
      <instancedMesh ref={glowRef} args={[undefined, mats.lanternGlow, spots.length]}>
        <boxGeometry args={[0.12, 0.2, 0.12]} />
      </instancedMesh>
      {spots.map((p, i) => (
        <group key={i} position={p}>
          <mesh position-y={0.14} material={mats.brass}>
            <coneGeometry args={[0.11, 0.1, 4]} />
          </mesh>
          <mesh position-y={-0.12} material={mats.brass}>
            <boxGeometry args={[0.13, 0.03, 0.13]} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** The Garden Room's balcony: planters of lavender and grasses along the rail. */
function Planters() {
  const { mats } = useScene();
  const stalks = useMemo(() => {
    const rr = rng(8);
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < 260; i++) {
      const x = -2.9 + rr() * 5.8;
      if (x > -2.65 && x < -1.0) continue; // keep the doors clear
      const p = new THREE.Vector3(x, 0.42, -5.62 + (rr() - 0.5) * 0.3);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler((rr() - 0.5) * 0.4, 0, (rr() - 0.5) * 0.4));
      const s = 0.6 + rr() * 0.6;
      out.push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, s, 1)));
    }
    return out;
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  const purple = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a6a9e", roughness: 0.9 }), []));
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    stalks.forEach((mat, i) => m.setMatrixAt(i, mat));
    m.instanceMatrix.needsUpdate = true;
  }, [stalks]);
  return (
    <group>
      {[
        [-2.85, -2.7],
        [-0.9, 2.95],
      ].map(([a, b]) => (
        <mesh key={a} position={[(a! + b!) / 2, 0.2, -5.62]} material={mats.wood} castShadow receiveShadow>
          <boxGeometry args={[b! - a!, 0.4, 0.42]} />
        </mesh>
      ))}
      <instancedMesh ref={ref} args={[undefined, undefined, stalks.length]} material={mats.leafLight} castShadow>
        <cylinderGeometry args={[0.008, 0.012, 0.6, 4]} />
      </instancedMesh>
      <instancedMesh
        args={[undefined, purple, stalks.length]}
        ref={(m) => {
          if (!m) return;
          const off = new THREE.Matrix4().makeTranslation(0, 0.32, 0);
          stalks.forEach((mat, i) => m.setMatrixAt(i, mat.clone().multiply(off)));
          m.instanceMatrix.needsUpdate = true;
        }}
      >
        <capsuleGeometry args={[0.022, 0.1, 2, 6]} />
      </instancedMesh>
    </group>
  );
}
