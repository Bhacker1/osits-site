"use client";
/* eslint-disable react-hooks/immutability -- three.js objects (materials,
   uniforms, lights, the shared per-frame state) are mutable by design and
   are changed in frame callbacks and effects, never during render. */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "./fiber";
import { RoundedBox } from "./RoundedBox";
import { useScene } from "./context";
import {
  ROOM,
  ROUND,
  WINDOW_WALL_OUTLINE,
  boxes,
  mergeAll,
  openingsFor,
  revealGeometry,
  sashBoxes,
  wallGeometry,
  type Box,
  type Opening,
  type RectOpening,
} from "./geo";
import { Furniture } from "./Furniture";
import { lettering } from "./textures";

const { x0, x1, zWin, zOut, zBack, wallH, apex } = ROOM;
const Z_GLASS = -2.86;
const BACK_T = 0.12;

/** Frees memoised geometry when it is replaced or the room unmounts. */
function useDisposable<T extends { dispose(): void }>(value: T): T {
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

export function Room() {
  const { mats, look, shaftSource, shadowsDirty } = useScene();
  const openings = useMemo(() => openingsFor(look.windows), [look.windows]);
  const vault = look.windows === "vault";

  useEffect(() => {
    shaftSource.openings = openings;
    shadowsDirty.value = true;
  }, [openings, shaftSource, shadowsDirty]);

  /* ------------------------------------------------ the window wall */
  const winInside = useDisposable(useMemo(() => wallGeometry(WINDOW_WALL_OUTLINE, openings), [openings]));
  const winOutside = useDisposable(useMemo(() => wallGeometry(WINDOW_WALL_OUTLINE, openings, true), [openings]));
  const reveals = useDisposable(useMemo(() => revealGeometry(openings, zOut, zWin), [openings]));
  const sashes = useDisposable(
    useMemo(() => {
      const list: Box[] = [];
      for (const o of openings) {
        if (o.kind !== "rect" || o.role === "door") continue;
        if (o.role === "doorShut") {
          const mid = (o.x0 + o.x1) / 2;
          list.push(...sashBoxes({ ...o, x1: mid, cols: 1, rows: o.rows }, Z_GLASS + 0.02));
          list.push(...sashBoxes({ ...o, x0: mid, cols: 1, rows: o.rows }, Z_GLASS + 0.02));
          // kick panels
          list.push({ s: [o.x1 - o.x0 - 0.1, 0.38, 0.05], p: [mid, 0.24, Z_GLASS + 0.02] });
          continue;
        }
        list.push(...sashBoxes(o, Z_GLASS));
      }
      // the round window: a cross of glazing bars
      list.push({ s: [ROUND.r * 2, 0.03, 0.05], p: [ROUND.cx, ROUND.cy, Z_GLASS] });
      list.push({ s: [0.03, ROUND.r * 2, 0.05], p: [ROUND.cx, ROUND.cy, Z_GLASS] });
      return boxes(list);
    }, [openings]),
  );
  const glass = useDisposable(
    useMemo(() => {
      const parts: THREE.BufferGeometry[] = [];
      for (const o of openings) {
        if (o.kind === "round") {
          const c = new THREE.CircleGeometry(o.r, 40);
          c.translate(o.cx, o.cy, Z_GLASS);
          parts.push(c);
        } else if (o.role !== "door") {
          const p = new THREE.PlaneGeometry(o.x1 - o.x0, o.y1 - o.y0);
          p.translate((o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2, Z_GLASS);
          parts.push(p);
        }
      }
      return mergeAll(parts);
    }, [openings]),
  );
  const roundRing = useDisposable(useMemo(() => new THREE.TorusGeometry(ROUND.r, 0.045, 10, 48), []));

  /* -------------------------------------------- side and back walls */
  const sideWall = useDisposable(
    useMemo(
      () =>
        wallGeometry(
          [
            [zWin, 0],
            [zBack, 0],
            [zBack, wallH],
            [zWin, wallH],
          ],
          [],
        ),
      [],
    ),
  );
  const backOutline = useMemo<[number, number][]>(
    () =>
      vault
        ? [
            [x0, -0.02],
            [x1, -0.02],
            [x1, wallH],
            [0, apex],
            [x0, wallH],
          ]
        : [
            [x0, -0.02],
            [x1, -0.02],
            [x1, wallH],
            [x0, wallH],
          ],
    [vault],
  );
  const doorHole = useMemo<RectOpening>(
    () => ({ kind: "rect", x0: ROOM.door.x0, x1: ROOM.door.x1, y0: 0, y1: ROOM.door.h, role: "door", cols: 1, rows: 1 }),
    [],
  );
  const backInside = useDisposable(useMemo(() => wallGeometry(backOutline, [doorHole], true), [backOutline, doorHole]));
  const backHall = useDisposable(
    useMemo(
      () =>
        wallGeometry(
          [
            [-6.2, -0.02],
            [6.8, -0.02],
            [6.8, 2.8],
            [-6.2, 2.8],
          ],
          [doorHole],
        ),
      [doorHole],
    ),
  );
  const doorReveal = useDisposable(useMemo(() => revealGeometry([doorHole], zBack + BACK_T, zBack), [doorHole]));

  /* ---------------------------------------------------- the ceiling */
  const ceiling = useDisposable(
    useMemo(() => {
      if (!vault) {
        const g = new THREE.PlaneGeometry(x1 - x0, zBack - zWin);
        g.rotateX(Math.PI / 2);
        g.translate(0, wallH, (zWin + zBack) / 2);
        return g;
      }
      const len = Math.hypot(x1, apex - wallH);
      const tilt = Math.atan2(apex - wallH, x1);
      const left = new THREE.PlaneGeometry(len, zBack - zWin + 0.6);
      left.rotateX(Math.PI / 2);
      left.rotateZ(tilt);
      left.translate(x0 / 2, (wallH + apex) / 2, (zWin + zBack) / 2 - 0.3);
      const right = new THREE.PlaneGeometry(len, zBack - zWin + 0.6);
      right.rotateX(Math.PI / 2);
      right.rotateZ(-tilt);
      right.translate(x1 / 2, (wallH + apex) / 2, (zWin + zBack) / 2 - 0.3);
      return mergeAll([left, right]);
    }, [vault]),
  );
  const beams = useDisposable(
    useMemo(() => {
      const list: Box[] = [];
      if (vault) {
        list.push({ s: [0.16, 0.2, zBack - zWin], p: [0, apex - 0.12, (zWin + zBack) / 2] });
        for (const z of [-1.7, -0.2]) {
          const y = 3.72;
          const half = x1 - ((y - wallH) * x1) / (apex - wallH);
          list.push({ s: [half * 2, 0.16, 0.14], p: [0, y, z] });
        }
        const tilt = Math.atan2(apex - wallH, x1);
        const len = Math.hypot(x1, apex - wallH);
        for (const z of [-2.35, -1.7, -1.0, -0.2, 0.6, 1.4, 2.2]) {
          list.push({ s: [len, 0.12, 0.09], p: [x0 / 2, (wallH + apex) / 2 - 0.08, z], r: [0, 0, tilt] });
          list.push({ s: [len, 0.12, 0.09], p: [x1 / 2, (wallH + apex) / 2 - 0.08, z], r: [0, 0, -tilt] });
        }
      } else {
        // crown: a stepped cornice on all four walls
        for (const [s, p] of [
          [[x1 - x0, 0.1, 0.1], [0, wallH - 0.05, zWin + 0.05]],
          [[x1 - x0, 0.1, 0.1], [0, wallH - 0.05, zBack - 0.05]],
          [[0.1, 0.1, zBack - zWin], [x0 + 0.05, wallH - 0.05, 0]],
          [[0.1, 0.1, zBack - zWin], [x1 - 0.05, wallH - 0.05, 0]],
          [[x1 - x0, 0.05, 0.16], [0, wallH - 0.125, zWin + 0.08]],
          [[x1 - x0, 0.05, 0.16], [0, wallH - 0.125, zBack - 0.08]],
          [[0.16, 0.05, zBack - zWin], [x0 + 0.08, wallH - 0.125, 0]],
          [[0.16, 0.05, zBack - zWin], [x1 - 0.08, wallH - 0.125, 0]],
        ] as [Box["s"], Box["p"]][]) {
          list.push({ s, p });
        }
        if (look.panelStyle !== "board") {
          for (const z of [-0.9, 1.2]) list.push({ s: [x1 - x0, 0.16, 0.16], p: [0, wallH - 0.08, z] });
        }
      }
      return boxes(list);
    }, [vault, look.panelStyle]),
  );

  /* ------------------------------------------------ the mezzanine */
  const loft = useDisposable(
    useMemo(() => {
      if (!vault) return new THREE.BufferGeometry();
      const list: Box[] = [
        { s: [x1 - x0, 0.14, zBack - 0.95], p: [0, 2.36, (0.95 + zBack) / 2] },
        { s: [x1 - x0, 0.07, 0.07], p: [0, 3.32, 0.98] },
        { s: [x1 - x0, 0.05, 0.05], p: [0, 2.48, 0.98] },
      ];
      for (let x = x0 + 0.12; x < x1 - 0.05; x += 0.16) list.push({ s: [0.03, 0.84, 0.03], p: [x, 2.9, 0.98] });
      // the ladder
      const tilt = -0.2;
      list.push({ s: [0.05, 2.5, 0.06], p: [-0.55, 1.2, 0.72], r: [tilt, 0, 0] });
      list.push({ s: [0.05, 2.5, 0.06], p: [0.05, 1.2, 0.72], r: [tilt, 0, 0] });
      for (let i = 0; i < 8; i++) {
        const y = 0.25 + i * 0.29;
        list.push({ s: [0.6, 0.035, 0.05], p: [-0.25, y, 0.72 - (y - 1.2) * Math.tan(tilt)] });
      }
      return boxes(list);
    }, [vault]),
  );

  /* ------------------------------------------------- curtains + rods */
  const curtainGeo = useDisposable(
    useMemo(() => {
      const g = new THREE.PlaneGeometry(0.4, 1, 18, 1);
      const pos = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        pos.setZ(i, Math.sin((x / 0.4) * Math.PI * 7) * 0.03);
      }
      g.computeVertexNormals();
      return g;
    }, []),
  );
  const rods = useDisposable(
    useMemo(() => {
      const list: Box[] = [];
      for (const o of openings) {
        if (o.kind !== "rect") continue;
        const y = Math.min(o.y1 + 0.2, wallH - 0.2);
        list.push({ s: [o.x1 - o.x0 + 0.85, 0.025, 0.025], p: [(o.x0 + o.x1) / 2, y, zWin + 0.1] });
        list.push({ s: [0.06, 0.06, 0.06], p: [o.x0 - 0.45, y, zWin + 0.1] });
        list.push({ s: [0.06, 0.06, 0.06], p: [o.x1 + 0.45, y, zWin + 0.1] });
      }
      return boxes(list);
    }, [openings]),
  );
  const curtains = openings.flatMap((o) => {
    if (o.kind !== "rect") return [];
    const top = Math.min(o.y1 + 0.18, wallH - 0.22);
    const h = top - 0.03;
    const left = Math.max(x0 + 0.21, o.x0 - 0.18);
    const right = Math.min(x1 - 0.21, o.x1 + 0.18);
    return [
      { key: `${o.x0}-l`, x: left, y: top - h / 2, h },
      { key: `${o.x0}-r`, x: right, y: top - h / 2, h },
    ];
  });

  /* ------------------------------------------------ the window seat */
  const seat = openings.find((o): o is RectOpening => o.kind === "rect" && o.role === "seat");

  return (
    <group dispose={null}>
      {/* floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, (zOut + zBack) / 2]} material={mats.floor} receiveShadow>
        <planeGeometry args={[x1 - x0, zBack - zOut]} />
      </mesh>
      {/* walls */}
      <mesh geometry={winInside} position-z={zWin} material={mats.wall} receiveShadow castShadow />
      <mesh geometry={winOutside} position-z={zOut} rotation-y={Math.PI} material={mats.shingleWall} receiveShadow castShadow />
      <mesh geometry={reveals} material={mats.trim} receiveShadow castShadow />
      <mesh geometry={sashes} material={mats.trimOut} castShadow receiveShadow />
      <mesh geometry={glass} material={mats.glass} renderOrder={2} />
      <mesh geometry={roundRing} position={[ROUND.cx, ROUND.cy, Z_GLASS]} material={mats.trimOut} />
      <mesh geometry={sideWall} position-x={x0} rotation-y={Math.PI / 2} material={mats.wall} receiveShadow castShadow />
      <mesh geometry={sideWall} position-x={x1} rotation-y={-Math.PI / 2} material={mats.wall} receiveShadow castShadow />
      <mesh geometry={backInside} position-z={zBack} rotation-y={Math.PI} material={mats.wall} receiveShadow castShadow />
      <mesh geometry={doorReveal} material={mats.trim} receiveShadow />
      <mesh geometry={ceiling} material={mats.trim} receiveShadow castShadow />
      <mesh geometry={beams} material={vault ? mats.woodDark : mats.trim} castShadow receiveShadow />
      {vault ? <mesh geometry={loft} material={mats.wood} castShadow receiveShadow /> : null}
      {vault ? <LoftBeds /> : null}
      <mesh geometry={rods} material={mats.brass} />
      {curtains.map((c) => (
        <mesh key={c.key} geometry={curtainGeo} position={[c.x, c.y, zWin + 0.06]} scale-y={c.h} material={mats.curtain} receiveShadow />
      ))}
      {seat ? <WindowSeat o={seat} /> : null}
      <BalconyDoors openings={openings} />
      <EntryDoor />
      <Hallway backHall={backHall} />
      <Furniture />
    </group>
  );
}

function LoftBeds() {
  const { mats } = useScene();
  return (
    <group position={[0, 2.43, 1.75]}>
      {[-1.4, 1.4].map((x) => (
        <group key={x} position-x={x}>
          <RoundedBox args={[1.0, 0.2, 1.9]} radius={0.06} smoothness={3} position-y={0.1} material={mats.sheet} castShadow />
          <RoundedBox args={[1.06, 0.08, 1.5]} radius={0.04} smoothness={3} position={[0, 0.22, 0.18]} material={mats.duvet} castShadow />
          <RoundedBox args={[0.6, 0.12, 0.35]} radius={0.05} smoothness={3} position={[0, 0.26, -0.7]} material={mats.sheet} />
        </group>
      ))}
    </group>
  );
}

function WindowSeat({ o }: { o: RectOpening }) {
  const { mats } = useScene();
  const w = o.x1 - o.x0;
  const cx = (o.x0 + o.x1) / 2;
  return (
    <group>
      <mesh position={[cx, 0.22, zWin + 0.24]} material={mats.trim} castShadow receiveShadow>
        <boxGeometry args={[w, 0.44, 0.48]} />
      </mesh>
      {/* panel moldings on the seat front */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[o.x0 + (w / 4) * (i + 0.5), 0.22, zWin + 0.485]} material={mats.trim} castShadow>
          <boxGeometry args={[w / 4 - 0.14, 0.26, 0.02]} />
        </mesh>
      ))}
      <RoundedBox args={[w - 0.04, 0.11, 0.8]} radius={0.045} smoothness={3} position={[cx, 0.53, -2.42]} material={mats.cushionB} castShadow receiveShadow />
      <RoundedBox args={[0.5, 0.42, 0.14]} radius={0.07} smoothness={3} position={[o.x0 + 0.32, 0.79, -2.66]} rotation={[-0.25, 0.5, 0.08]} material={mats.cushionA} castShadow />
      <RoundedBox args={[0.44, 0.36, 0.13]} radius={0.07} smoothness={3} position={[o.x1 - 0.3, 0.77, -2.66]} rotation={[-0.2, -0.45, -0.06]} material={mats.throwM} castShadow />
      <RoundedBox args={[0.42, 0.34, 0.12]} radius={0.06} smoothness={3} position={[o.x1 - 0.62, 0.74, -2.7]} rotation={[-0.3, -0.1, 0.04]} material={mats.sheet} castShadow />
      {/* a folded blanket and two books */}
      <RoundedBox args={[0.5, 0.09, 0.36]} radius={0.03} smoothness={2} position={[cx + 0.2, 0.63, -2.25]} rotation-y={0.12} material={mats.throwM} castShadow />
      <mesh position={[cx - 0.35, 0.61, -2.2]} rotation-y={-0.3} material={mats.paper} castShadow>
        <boxGeometry args={[0.16, 0.035, 0.23]} />
      </mesh>
      <mesh position={[cx - 0.35, 0.645, -2.2]} rotation-y={-0.1} material={mats.cushionA} castShadow>
        <boxGeometry args={[0.15, 0.03, 0.22]} />
      </mesh>
    </group>
  );
}

/** The glazed doors to the balcony: open (outward) on the balcony door, shut on the Garden Room's second pair. */
function BalconyDoors({ openings }: { openings: Opening[] }) {
  const { mats } = useScene();
  const leaves = useMemo(() => openings.filter((o): o is RectOpening => o.kind === "rect" && o.role === "door"), [openings]);
  const frames = useDisposable(
    useMemo(
      () =>
        boxes(
          leaves.flatMap((o): Box[] => [
            { s: [o.x1 - o.x0 + 0.24, 0.12, 0.06], p: [(o.x0 + o.x1) / 2, o.y1 + 0.06, zOut - 0.03] },
            { s: [0.12, o.y1 - o.y0, 0.06], p: [o.x0 - 0.06, (o.y0 + o.y1) / 2, zOut - 0.03] },
            { s: [0.12, o.y1 - o.y0, 0.06], p: [o.x1 + 0.06, (o.y0 + o.y1) / 2, zOut - 0.03] },
          ]),
        ),
      [leaves],
    ),
  );
  return (
    <>
      {leaves.map((o) => {
        const w = (o.x1 - o.x0) / 2;
        return (
          <group key={o.x0}>
            <DoorLeaf w={w} h={o.y1 - o.y0} position={[o.x0 + 0.03, 0, zOut + 0.04]} angle={1.25} hingeLeft />
            <DoorLeaf w={w} h={o.y1 - o.y0} position={[o.x1 - 0.03, 0, zOut + 0.04]} angle={-1.25} hingeLeft={false} />
          </group>
        );
      })}
      {/* frames around each door opening on the outside */}
      <mesh geometry={frames} material={mats.trimOut} castShadow />
    </>
  );
}

function DoorLeaf({
  w,
  h,
  position,
  angle,
  hingeLeft,
}: {
  w: number;
  h: number;
  position: [number, number, number];
  angle: number;
  hingeLeft: boolean;
}) {
  const { mats } = useScene();
  const geo = useDisposable(
    useMemo(() => {
      const s = hingeLeft ? 1 : -1;
      const pane: RectOpening = { kind: "rect", x0: 0, x1: w, y0: 0.42, y1: h - 0.02, role: "window", cols: 1, rows: 4 };
      const list = sashBoxes(pane, 0, 0.07, 0.025).map((b) => ({ ...b, p: [b.p[0] * s, b.p[1], b.p[2]] as Box["p"] }));
      list.push({ s: [w, 0.42, 0.05], p: [(w / 2) * s, 0.21, 0] });
      return boxes(list);
    }, [w, h, hingeLeft]),
  );
  const glassGeo = useDisposable(
    useMemo(() => {
      const g = new THREE.PlaneGeometry(w - 0.12, h - 0.5);
      g.translate(((hingeLeft ? 1 : -1) * w) / 2, 0.42 + (h - 0.44) / 2, 0);
      return g;
    }, [w, h, hingeLeft]),
  );
  // The doors open outward, onto the balcony (−z).
  return (
    <group position={position} rotation-y={angle}>
      <mesh geometry={geo} material={mats.trimOut} castShadow receiveShadow />
      <mesh geometry={glassGeo} material={mats.glass} renderOrder={2} />
    </group>
  );
}

/** The paneled door from the hallway, which swings open as the tour starts. */
function EntryDoor() {
  const { mats } = useScene();
  const { x0: dx0, x1: dx1, h } = ROOM.door;
  const w = dx1 - dx0 - 0.02;
  // Hinged on the left (seen from the hall), so it swings away from the view into the room.
  return (
    <group position={[dx0 + 0.01, 0, zBack + BACK_T / 2]}>
      <DoorSwing>
        <mesh position={[w / 2, h / 2, 0]} material={mats.door} castShadow receiveShadow>
          <boxGeometry args={[w, h - 0.01, 0.045]} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[w - 0.1, 1.02, side * 0.05]} material={mats.brass}>
            <sphereGeometry args={[0.032, 16, 12]} />
          </mesh>
        ))}
        <DoorPlate x={w / 2} />
      </DoorSwing>
      {/* casing on the hallway side */}
      <mesh position={[w / 2 + 0.01, h + 0.07, BACK_T / 2 + 0.02]} material={mats.trim}>
        <boxGeometry args={[w + 0.3, 0.14, 0.04]} />
      </mesh>
      {[-0.07, w + 0.09].map((x) => (
        <mesh key={x} position={[x, h / 2, BACK_T / 2 + 0.02]} material={mats.trim}>
          <boxGeometry args={[0.14, h, 0.04]} />
        </mesh>
      ))}
      <mesh position={[w / 2 + 0.01, 0.005, 0]} material={mats.woodDark}>
        <boxGeometry args={[w + 0.02, 0.012, BACK_T + 0.04]} />
      </mesh>
    </group>
  );
}

/** Opens into the room as the tour begins. */
function DoorSwing({ children }: { children: React.ReactNode }) {
  const { door, shadowsDirty } = useScene();
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const angle = door.open * 1.72;
    if (Math.abs(g.rotation.y - angle) > 1e-4) {
      g.rotation.y = angle;
      shadowsDirty.value = true;
    }
  });
  return <group ref={ref}>{children}</group>;
}

/** A small brass number on the hall side of the door. */
function DoorPlate({ x }: { x: number }) {
  const tex = useDisposable(
    useMemo(() => lettering("3", { font: "Georgia, serif", w: 128, h: 160, bg: "#a8814a", fg: "#2a1d10", size: 118, border: "#6e5230" }), []),
  );
  const mat = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ map: tex, metalness: 0.8, roughness: 0.35, envMapIntensity: 1 }), [tex]));
  return (
    <mesh position={[x, 1.58, 0.026]} material={mat}>
      <planeGeometry args={[0.075, 0.095]} />
    </mesh>
  );
}

/** The corridor outside the room: deep green paneling, a runner, two sconces. */
function Hallway({ backHall }: { backHall: THREE.BufferGeometry }) {
  const { mats } = useScene();
  const zF = 6.6;
  return (
    <group>
      <mesh geometry={backHall} position-z={zBack + BACK_T} material={mats.hallWall} receiveShadow />
      {/* wainscot on the hall side, either side of the door */}
      {[
        [-6.2, ROOM.door.x0 - 0.12],
        [ROOM.door.x1 + 0.12, 6.8],
      ].map(([a, b]) => (
        <group key={a}>
          <mesh position={[(a! + b!) / 2, 0.5, zBack + BACK_T + 0.012]} material={mats.hallPanel} receiveShadow>
            <boxGeometry args={[b! - a!, 1.0, 0.024]} />
          </mesh>
          <mesh position={[(a! + b!) / 2, 1.02, zBack + BACK_T + 0.03]} material={mats.trim}>
            <boxGeometry args={[b! - a!, 0.05, 0.05]} />
          </mesh>
        </group>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0.3, 0, (zBack + zF) / 2]} material={mats.woodDark} receiveShadow>
        <planeGeometry args={[13, zF - zBack]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} rotation-z={Math.PI / 2} position={[0.3, 0.004, (zBack + BACK_T + zF) / 2]} material={mats.runner} receiveShadow>
        <planeGeometry args={[1.0, 11]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0.3, 2.8, (zBack + zF) / 2]} material={mats.hallCeiling}>
        <planeGeometry args={[13, zF - zBack]} />
      </mesh>
      <mesh position={[0.3, 1.4, zF]} rotation-y={Math.PI} material={mats.hallWall} receiveShadow>
        <planeGeometry args={[13, 2.8]} />
      </mesh>
      <mesh position={[-6.2, 1.4, (zBack + zF) / 2]} rotation-y={Math.PI / 2} material={mats.hallWall}>
        <planeGeometry args={[zF - zBack, 2.8]} />
      </mesh>
      <mesh position={[6.8, 1.4, (zBack + zF) / 2]} rotation-y={-Math.PI / 2} material={mats.hallWall}>
        <planeGeometry args={[zF - zBack, 2.8]} />
      </mesh>
      {/* a framed print beside the door, a console with a lantern and flowers */}
      <group position={[0.35, 1.62, zBack + BACK_T + 0.03]}>
        <mesh material={mats.woodDark}>
          <boxGeometry args={[0.72, 0.92, 0.03]} />
        </mesh>
        <mesh position-z={0.017} material={mats.chart}>
          <planeGeometry args={[0.6, 0.8]} />
        </mesh>
      </group>
      <group position={[0.35, 0, zBack + BACK_T + 0.22]}>
        <mesh position-y={0.8} material={mats.woodDark} castShadow>
          <boxGeometry args={[1.2, 0.04, 0.34]} />
        </mesh>
        {[-0.56, 0.56].map((x) => (
          <mesh key={x} position={[x, 0.4, 0]} material={mats.woodDark}>
            <boxGeometry args={[0.04, 0.8, 0.3]} />
          </mesh>
        ))}
        <mesh position={[-0.3, 0.92, 0]} material={mats.ceramic}>
          <cylinderGeometry args={[0.07, 0.09, 0.2, 20]} />
        </mesh>
        <mesh position={[-0.3, 1.1, 0]} material={mats.leafLight}>
          <icosahedronGeometry args={[0.13, 1]} />
        </mesh>
        <mesh position={[0.32, 0.9, 0]} material={mats.paper}>
          <boxGeometry args={[0.22, 0.16, 0.28]} />
        </mesh>
      </group>
      <Sconce position={[-0.72, 1.78, zBack + BACK_T + 0.02]} />
      <Sconce position={[-2.78, 1.78, zBack + BACK_T + 0.02]} />
    </group>
  );
}

function Sconce({ position }: { position: [number, number, number] }) {
  const { mats, lamps } = useScene();
  return (
    <group position={position}>
      <mesh material={mats.brass} position-z={0.01}>
        <boxGeometry args={[0.08, 0.18, 0.02]} />
      </mesh>
      <mesh material={mats.brass} position={[0, -0.05, 0.07]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
      </mesh>
      <mesh material={mats.sconce} position={[0, 0.03, 0.14]}>
        <cylinderGeometry args={[0.055, 0.075, 0.13, 20, 1, true]} />
      </mesh>
      <pointLight
        ref={(l) => {
          if (l && !lamps.includes(l)) {
            l.userData.kind = "hall";
            lamps.push(l);
          }
        }}
        position={[0, -0.12, 0.32]}
        color="#ffb46b"
        intensity={1.2}
        distance={5}
        decay={2}
      />
    </group>
  );
}
