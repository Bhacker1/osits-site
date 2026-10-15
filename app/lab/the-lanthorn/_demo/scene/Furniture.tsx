"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBox } from "./RoundedBox";
import { useScene } from "./context";
import { rng } from "./textures";
import { boxes, type Box } from "./geo";
import type { BedStyle, ChairStyle } from "../tokens";

/* Layout (room frame): bed against the left wall (headboard at x = -3),
   reading chair and floor lamp by the window, desk on the right wall,
   built-in bookcase on the back wall left of the door. */

const BED = { head: -2.94, foot: -0.82, z: -0.1, width: 2.0 };

function useDisposable<T extends { dispose(): void }>(value: T): T {
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

/** Soft dark pools under the furniture, so nothing floats: one radial gradient, instanced. */
const BLOBS: [number, number, number, number, number][] = [
  // x, z, width (x), depth (z), strength
  [(BED.head + BED.foot) / 2, BED.z, 2.6, 2.5, 0.75],
  [-2.7, -1.5, 0.75, 0.75, 0.6],
  [-2.7, 1.32, 0.75, 0.75, 0.6],
  [-0.5, BED.z, 0.75, 1.75, 0.5],
  [1.78, -0.95, 1.25, 1.2, 0.7],
  [1.02, -1.48, 0.7, 0.7, 0.45],
  [2.55, -1.5, 0.5, 0.5, 0.4],
  [2.62, 0.82, 0.95, 1.7, 0.55],
  [2.07, 0.87, 0.75, 0.75, 0.4],
  [0.95, 2.3, 3.8, 0.8, 0.55],
  [2.72, -2.16, 0.65, 0.65, 0.55],
];

function ContactShadows() {
  const tex = useDisposable(
    useMemo(() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const ctx = c.getContext("2d")!;
      const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(0.45, "rgba(0,0,0,0.55)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      const t = new THREE.CanvasTexture(c);
      t.needsUpdate = true;
      return t;
    }, []),
  );
  return (
    <group>
      {BLOBS.map(([x, z, w, d, k], i) => (
        <mesh key={i} position={[x, 0.009 + i * 0.0004, z]} rotation-x={-Math.PI / 2} scale={[w, d, 1]} renderOrder={1}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial attach="material" map={tex} transparent depthWrite={false} opacity={k * 0.62} color="#000000" />
        </mesh>
      ))}
    </group>
  );
}

export function Furniture() {
  const { look } = useScene();
  return (
    <group>
      <Rug />
      <ContactShadows />
      <Bed style={look.bed} />
      <Nightstand z={-1.5} />
      <Nightstand z={1.32} />
      <BedsideLamp position={[-2.7, 0.6, -1.5]} />
      <BedsideLamp position={[-2.7, 0.6, 1.32]} />
      <Bench />
      <Chair style={look.chairStyle} />
      <SideTable />
      <FloorLamp />
      <Desk />
      <Bookcase />
      <Art />
      <Plant position={[2.72, 0, -2.16]} scale={1} seed={4} />
    </group>
  );
}

/* ------------------------------------------------------------------ rug */

function Rug() {
  const { mats } = useScene();
  return (
    <mesh rotation-x={-Math.PI / 2} rotation-z={Math.PI / 2} position={[-1.15, 0.006, -0.15]} material={mats.rug} receiveShadow>
      <planeGeometry args={[3.0, 3.9]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ bed */

function Bed({ style }: { style: BedStyle }) {
  const { mats } = useScene();
  const low = style === "platform";
  const mTop = low ? 0.58 : 0.7;
  const len = BED.foot - BED.head;
  const cx = (BED.head + BED.foot) / 2;
  return (
    <group position-z={BED.z}>
      {/* base */}
      {style === "iron" ? (
        <mesh position={[cx, 0.3, 0]} material={mats.iron} castShadow>
          <boxGeometry args={[len - 0.1, 0.06, BED.width - 0.06]} />
        </mesh>
      ) : (
        <RoundedBox
          args={[len, low ? 0.3 : 0.36, BED.width + (low ? 0.3 : 0.04)]}
          radius={0.03}
          smoothness={2}
          position={[cx + (low ? 0.05 : 0), low ? 0.15 : 0.26, 0]}
          material={style === "upholstered" ? mats.headboard : mats.wood}
          castShadow
          receiveShadow
        />
      )}
      {/* mattress, sheet and duvet with a turned-down top */}
      <RoundedBox args={[len - 0.06, 0.24, BED.width - 0.04]} radius={0.07} smoothness={3} position={[cx, mTop - 0.12, 0]} material={mats.sheet} castShadow receiveShadow />
      <RoundedBox args={[len - 0.55, 0.1, BED.width + 0.08]} radius={0.05} smoothness={4} position={[cx + 0.25, mTop + 0.03, 0]} material={mats.duvet} castShadow receiveShadow />
      <RoundedBox args={[len - 0.6, 0.34, 0.07]} radius={0.03} smoothness={3} position={[cx + 0.27, mTop - 0.12, BED.width / 2 + 0.04]} material={mats.duvet} castShadow />
      <RoundedBox args={[len - 0.6, 0.34, 0.07]} radius={0.03} smoothness={3} position={[cx + 0.27, mTop - 0.12, -BED.width / 2 - 0.04]} material={mats.duvet} castShadow />
      <RoundedBox args={[0.07, 0.34, BED.width + 0.1]} radius={0.03} smoothness={3} position={[BED.foot + 0.02, mTop - 0.12, 0]} material={mats.duvet} castShadow />
      <RoundedBox args={[0.2, 0.115, BED.width + 0.1]} radius={0.05} smoothness={3} position={[cx - len / 2 + 0.66, mTop + 0.045, 0]} material={mats.sheet} castShadow />
      {/* throw across the foot */}
      <RoundedBox args={[0.6, 0.05, BED.width + 0.16]} radius={0.025} smoothness={3} position={[BED.foot - 0.36, mTop + 0.1, 0]} material={mats.throwM} castShadow />
      <RoundedBox args={[0.6, 0.28, 0.04]} radius={0.02} smoothness={2} position={[BED.foot - 0.36, mTop - 0.04, BED.width / 2 + 0.1]} material={mats.throwM} castShadow />
      {/* pillows and cushions */}
      {[-0.48, 0.48].map((z) => (
        <RoundedBox key={z} args={[0.22, 0.48, 0.82]} radius={0.1} smoothness={4} position={[BED.head + 0.28, mTop + 0.2, z]} rotation-z={-0.32} material={mats.sheet} castShadow />
      ))}
      {[-0.42, 0.42].map((z) => (
        <RoundedBox key={z} args={[0.2, 0.42, 0.7]} radius={0.09} smoothness={4} position={[BED.head + 0.46, mTop + 0.17, z]} rotation-z={-0.26} material={mats.sheet} castShadow />
      ))}
      <RoundedBox args={[0.16, 0.36, 0.42]} radius={0.08} smoothness={4} position={[BED.head + 0.62, mTop + 0.15, -0.28]} rotation={[0.05, 0.1, -0.2]} material={mats.cushionA} castShadow />
      <RoundedBox args={[0.16, 0.36, 0.42]} radius={0.08} smoothness={4} position={[BED.head + 0.62, mTop + 0.15, 0.28]} rotation={[-0.05, -0.1, -0.2]} material={mats.cushionB} castShadow />
      <RoundedBox args={[0.14, 0.24, 0.5]} radius={0.06} smoothness={4} position={[BED.head + 0.74, mTop + 0.1, 0]} rotation-z={-0.18} material={mats.throwM} castShadow />
      <Headboard style={style} />
    </group>
  );
}

function Headboard({ style }: { style: BedStyle }) {
  const { mats } = useScene();
  const w = BED.width;
  const geo = useDisposable(
    useMemo(() => {
      const list: Box[] = [];
      if (style === "fourPoster") {
        const H = 2.25;
        for (const x of [BED.head + 0.04, BED.foot - 0.04]) {
          for (const z of [-w / 2 - 0.02, w / 2 + 0.02]) list.push({ s: [0.075, H, 0.075], p: [x, H / 2, z] });
        }
        list.push({ s: [BED.foot - BED.head, 0.07, 0.06], p: [(BED.head + BED.foot) / 2, H - 0.04, -w / 2 - 0.02] });
        list.push({ s: [BED.foot - BED.head, 0.07, 0.06], p: [(BED.head + BED.foot) / 2, H - 0.04, w / 2 + 0.02] });
        list.push({ s: [0.06, 0.07, w], p: [BED.head + 0.04, H - 0.04, 0] });
        list.push({ s: [0.06, 0.07, w], p: [BED.foot - 0.04, H - 0.04, 0] });
        list.push({ s: [0.05, 0.75, w], p: [BED.head + 0.03, 1.05, 0] });
        list.push({ s: [0.06, 0.08, w + 0.06], p: [BED.head + 0.04, 1.44, 0] });
        list.push({ s: [0.05, 0.35, w], p: [BED.foot - 0.03, 0.55, 0] });
      } else if (style === "iron") {
        // thin tubes, as boxes: posts, rails and spindles
        for (const [x, h] of [
          [BED.head + 0.03, 1.32],
          [BED.foot - 0.03, 0.95],
        ] as const) {
          for (const z of [-w / 2 - 0.02, w / 2 + 0.02]) list.push({ s: [0.035, h, 0.035], p: [x, h / 2, z] });
          list.push({ s: [0.03, 0.03, w + 0.04], p: [x, h - 0.06, 0] });
          list.push({ s: [0.03, 0.03, w + 0.04], p: [x, 0.42, 0] });
          for (let i = 1; i < 9; i++) list.push({ s: [0.018, h - 0.5, 0.018], p: [x, 0.42 + (h - 0.48) / 2, -w / 2 + (w * i) / 9] });
        }
      } else if (style === "platform") {
        for (let i = 0; i < 11; i++) list.push({ s: [0.05, 1.0, 0.2], p: [BED.head - 0.01, 0.62, -1.2 + i * 0.24] });
        list.push({ s: [0.08, 0.06, 2.7], p: [BED.head + 0.01, 1.15, 0] });
      }
      return boxes(list);
    }, [style, w]),
  );
  if (style === "upholstered") {
    return (
      <group>
        <RoundedBox args={[0.14, 1.32, w + 0.3]} radius={0.06} smoothness={4} position={[BED.head - 0.02, 1.0, 0]} material={mats.headboard} castShadow receiveShadow />
        {[-0.75, -0.25, 0.25, 0.75].map((z) => (
          <mesh key={z} position={[BED.head + 0.055, 1.08, z]} material={mats.headboard}>
            <boxGeometry args={[0.01, 1.05, 0.012]} />
          </mesh>
        ))}
      </group>
    );
  }
  return <mesh geometry={geo} material={style === "iron" ? mats.iron : mats.wood} castShadow receiveShadow />;
}

function Nightstand({ z }: { z: number }) {
  const { mats } = useScene();
  return (
    <group position={[-2.7, 0, z]}>
      <RoundedBox args={[0.46, 0.56, 0.46]} radius={0.015} smoothness={2} position-y={0.31} material={mats.wood} castShadow receiveShadow />
      <mesh position={[0.235, 0.42, 0]} material={mats.woodDark}>
        <boxGeometry args={[0.01, 0.005, 0.36]} />
      </mesh>
      <mesh position={[0.24, 0.47, 0]} material={mats.brass}>
        <sphereGeometry args={[0.014, 10, 8]} />
      </mesh>
      {[-0.19, 0.19].map((dz) =>
        [-0.19, 0.19].map((dx) => (
          <mesh key={`${dx}${dz}`} position={[dx, 0.015, dz]} material={mats.woodDark}>
            <boxGeometry args={[0.04, 0.03, 0.04]} />
          </mesh>
        )),
      )}
      {/* a book and a glass */}
      <mesh position={[0.04, 0.605, -0.08]} rotation-y={0.3} material={mats.cushionA}>
        <boxGeometry args={[0.16, 0.03, 0.22]} />
      </mesh>
    </group>
  );
}

function useLamp(kind: string) {
  const { lamps } = useScene();
  return (l: THREE.PointLight | null) => {
    if (l && !lamps.includes(l)) {
      l.userData.kind = kind;
      lamps.push(l);
    }
  };
}

function BedsideLamp({ position }: { position: [number, number, number] }) {
  const { mats } = useScene();
  const register = useLamp("room");
  return (
    <group position={position}>
      <mesh position-y={0.17} material={mats.ceramic} castShadow>
        <sphereGeometry args={[0.11, 24, 16]} />
      </mesh>
      <mesh position-y={0.33} material={mats.brass}>
        <cylinderGeometry args={[0.012, 0.012, 0.16, 8]} />
      </mesh>
      <mesh position-y={0.47} material={mats.shadeOn}>
        <cylinderGeometry args={[0.1, 0.17, 0.22, 28, 1, true]} />
      </mesh>
      <pointLight ref={register} position-y={0.43} color="#ffb169" intensity={0} distance={7} decay={2} />
    </group>
  );
}

function Bench() {
  const { mats } = useScene();
  return (
    <group position={[-0.5, 0, BED.z]}>
      <RoundedBox args={[0.44, 0.12, 1.4]} radius={0.05} smoothness={3} position-y={0.44} material={mats.chair} castShadow receiveShadow />
      {[-0.62, 0.62].map((z) =>
        [-0.17, 0.17].map((x) => (
          <mesh key={`${x}${z}`} position={[x, 0.19, z]} material={mats.wood} castShadow>
            <cylinderGeometry args={[0.022, 0.016, 0.38, 10]} />
          </mesh>
        )),
      )}
    </group>
  );
}

/* --------------------------------------------------------------- chairs */

function Chair({ style }: { style: ChairStyle }) {
  const { mats } = useScene();
  // Faces the window (−z), turned a little toward the window seat.
  return (
    <group position={[1.78, 0, -0.95]} rotation-y={Math.PI - 0.42}>
      {style === "wingback" ? (
        <>
          <RoundedBox args={[0.82, 0.2, 0.7]} radius={0.06} smoothness={3} position={[0, 0.42, 0.04]} material={mats.chair} castShadow receiveShadow />
          <RoundedBox args={[0.84, 0.16, 0.7]} radius={0.06} smoothness={3} position={[0, 0.56, 0.06]} material={mats.chair} castShadow />
          <RoundedBox args={[0.84, 0.95, 0.2]} radius={0.08} smoothness={3} position={[0, 0.95, -0.3]} rotation-x={-0.12} material={mats.chair} castShadow />
          <RoundedBox args={[0.14, 0.5, 0.5]} radius={0.06} smoothness={3} position={[-0.42, 1.05, -0.12]} rotation-y={-0.3} material={mats.chair} castShadow />
          <RoundedBox args={[0.14, 0.5, 0.5]} radius={0.06} smoothness={3} position={[0.42, 1.05, -0.12]} rotation-y={0.3} material={mats.chair} castShadow />
          {[-0.4, 0.4].map((x) => (
            <mesh key={x} position={[x, 0.66, 0.06]} rotation-x={Math.PI / 2} material={mats.chair} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 0.66, 16]} />
            </mesh>
          ))}
        </>
      ) : style === "slipper" ? (
        <>
          <RoundedBox args={[0.7, 0.22, 0.66]} radius={0.08} smoothness={3} position={[0, 0.36, 0.04]} material={mats.chair} castShadow receiveShadow />
          <RoundedBox args={[0.72, 0.82, 0.18]} radius={0.09} smoothness={4} position={[0, 0.78, -0.28]} rotation-x={-0.18} material={mats.chair} castShadow />
        </>
      ) : (
        <>
          <mesh position={[0, 0.4, 0.02]} material={mats.wood} castShadow>
            <boxGeometry args={[0.72, 0.05, 0.66]} />
          </mesh>
          <mesh position={[0, 0.8, -0.3]} rotation-x={-0.15} material={mats.cushionB} castShadow>
            <boxGeometry args={[0.62, 0.62, 0.03]} />
          </mesh>
          <mesh position={[0, 0.8, -0.32]} rotation-x={-0.15} material={mats.wood} castShadow>
            <boxGeometry args={[0.72, 0.72, 0.025]} />
          </mesh>
          <RoundedBox args={[0.66, 0.1, 0.6]} radius={0.04} smoothness={3} position={[0, 0.47, 0.04]} material={mats.chair} castShadow />
          {[-0.34, 0.34].map((x) => (
            <mesh key={x} position={[x, 0.62, 0.02]} material={mats.wood} castShadow>
              <boxGeometry args={[0.04, 0.04, 0.62]} />
            </mesh>
          ))}
        </>
      )}
      {[-0.3, 0.3].map((x) =>
        [-0.24, 0.3].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.15, z]} material={mats.woodDark} castShadow>
            <cylinderGeometry args={[0.022, 0.016, 0.3, 10]} />
          </mesh>
        )),
      )}
      <RoundedBox args={[0.5, 0.06, 0.44]} radius={0.025} smoothness={2} position={[0.08, 0.56, 0.12]} rotation={[0, 0.3, 0.05]} material={mats.throwM} castShadow />
    </group>
  );
}

function SideTable() {
  const { mats } = useScene();
  return (
    <group position={[1.02, 0, -1.48]}>
      <mesh position-y={0.56} material={mats.wood} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.03, 32]} />
      </mesh>
      <mesh position-y={0.28} material={mats.wood} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 0.54, 12]} />
      </mesh>
      <mesh position-y={0.02} material={mats.wood} castShadow>
        <cylinderGeometry args={[0.16, 0.18, 0.03, 24]} />
      </mesh>
      <mesh position={[0.06, 0.62, 0.04]} material={mats.ceramic} castShadow>
        <cylinderGeometry args={[0.04, 0.035, 0.09, 20]} />
      </mesh>
      <mesh position={[-0.07, 0.59, -0.05]} rotation-y={0.5} material={mats.cushionA} castShadow>
        <boxGeometry args={[0.15, 0.03, 0.21]} />
      </mesh>
    </group>
  );
}

function FloorLamp() {
  const { mats } = useScene();
  const register = useLamp("room");
  return (
    <group position={[2.55, 0, -1.5]}>
      <mesh position-y={0.015} material={mats.brass} castShadow>
        <cylinderGeometry args={[0.15, 0.17, 0.03, 32]} />
      </mesh>
      <mesh position-y={0.76} material={mats.brass} castShadow>
        <cylinderGeometry args={[0.013, 0.013, 1.5, 10]} />
      </mesh>
      <mesh position-y={1.6} material={mats.shadeOn} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.28, 32, 1, true]} />
      </mesh>
      <pointLight ref={register} position-y={1.52} color="#ffb169" intensity={0} distance={8} decay={2} />
    </group>
  );
}

/* ----------------------------------------------------------------- desk */

function Desk() {
  const { mats } = useScene();
  const register = useLamp("room");
  return (
    <group position={[2.62, 0, 0.82]}>
      <mesh position-y={0.755} material={mats.wood} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.035, 1.35]} />
      </mesh>
      <mesh position={[0, 0.68, 0]} material={mats.wood} castShadow>
        <boxGeometry args={[0.58, 0.12, 1.3]} />
      </mesh>
      {[-0.27, 0.27].map((x) =>
        [-0.62, 0.62].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.34, z]} material={mats.wood} castShadow>
            <boxGeometry args={[0.04, 0.68, 0.04]} />
          </mesh>
        )),
      )}
      {/* desk lamp: brass, green glass shade */}
      <group position={[0.12, 0.775, 0.48]}>
        <mesh position-y={0.015} material={mats.brass}>
          <cylinderGeometry args={[0.07, 0.08, 0.03, 20]} />
        </mesh>
        <mesh position-y={0.16} material={mats.brass}>
          <cylinderGeometry args={[0.01, 0.01, 0.28, 8]} />
        </mesh>
        <mesh position={[-0.06, 0.3, 0]} rotation-z={Math.PI / 2} material={mats.shadeOn}>
          <cylinderGeometry args={[0.06, 0.06, 0.3, 20, 1, true, 0, Math.PI]} />
        </mesh>
        <pointLight ref={register} position={[-0.08, 0.26, 0]} color="#ffbe7a" intensity={0} distance={4} decay={2} />
      </group>
      {/* a stack of books, a notebook, a pen */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.1, 0.79 + i * 0.035, -0.4]} rotation-y={i * 0.12} material={i === 1 ? mats.throwM : i === 2 ? mats.cushionA : mats.paper} castShadow>
          <boxGeometry args={[0.2, 0.032, 0.27]} />
        </mesh>
      ))}
      <mesh position={[-0.12, 0.78, 0.05]} rotation-y={-0.2} material={mats.paper} castShadow>
        <boxGeometry args={[0.2, 0.012, 0.28]} />
      </mesh>
      <Plant position={[0.18, 0.775, 0.05]} scale={0.32} seed={9} />
      {/* chair */}
      <group position={[-0.55, 0, 0.05]} rotation-y={Math.PI / 2}>
        <mesh position-y={0.46} material={mats.wood} castShadow>
          <boxGeometry args={[0.46, 0.04, 0.44]} />
        </mesh>
        <RoundedBox args={[0.42, 0.06, 0.4]} radius={0.025} smoothness={2} position-y={0.5} material={mats.chair} castShadow />
        {[-0.2, 0.2].map((x) =>
          [-0.19, 0.19].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.23, z]} material={mats.wood} castShadow>
              <boxGeometry args={[0.035, 0.46, 0.035]} />
            </mesh>
          )),
        )}
        {[-0.2, 0.2].map((x) => (
          <mesh key={x} position={[x, 0.72, -0.2]} material={mats.wood} castShadow>
            <boxGeometry args={[0.035, 0.5, 0.035]} />
          </mesh>
        ))}
        <mesh position={[0, 0.9, -0.2]} material={mats.wood} castShadow>
          <boxGeometry args={[0.44, 0.12, 0.03]} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------- bookcase */

const BOOK_COLORS = ["#6b2a22", "#2b3550", "#4d5a35", "#b0874a", "#e3d9c4", "#1e1d1b", "#7b4b2a", "#8f3b2a", "#36475e", "#c9b48b"];

const X0 = -0.85;
const X1 = 2.75;
const D = 0.34;
const zF = 2.5 - D;
const H = 2.28;
const shelves = [0.42, 0.86, 1.3, 1.74, 2.18];

function Bookcase() {
  const { mats } = useScene();
  const frame = useDisposable(
    useMemo(() => {
      const list: Box[] = [
        { s: [X1 - X0, 0.04, D], p: [(X0 + X1) / 2, H, 2.5 - D / 2] },
        { s: [X1 - X0, 0.36, D], p: [(X0 + X1) / 2, 0.18, 2.5 - D / 2] },
        { s: [0.04, H, D], p: [X0 + 0.02, H / 2, 2.5 - D / 2] },
        { s: [0.04, H, D], p: [X1 - 0.02, H / 2, 2.5 - D / 2] },
        { s: [0.04, H - 0.36, D], p: [(X0 + X1) / 2, 0.36 + (H - 0.36) / 2, 2.5 - D / 2] },
      ];
      for (const y of shelves) list.push({ s: [X1 - X0, 0.03, D], p: [(X0 + X1) / 2, y, 2.5 - D / 2] });
      return boxes(list);
    }, []),
  );
  const booksRef = useRef<THREE.InstancedMesh>(null);
  const books = useMemo(() => {
    const r = rng(21);
    const out: { pos: [number, number, number]; scale: [number, number, number]; rot: number; color: string }[] = [];
    const bays: [number, number][] = [
      [X0 + 0.05, (X0 + X1) / 2 - 0.03],
      [(X0 + X1) / 2 + 0.03, X1 - 0.05],
    ];
    for (const [a, b] of bays) {
      for (let s = 0; s < shelves.length - 1; s++) {
        const y = shelves[s]! + 0.015;
        let x = a;
        while (x < b - 0.04) {
          if (r() < 0.1) {
            x += 0.12 + r() * 0.15; // a gap, an object's place
            continue;
          }
          const t = 0.022 + r() * 0.03;
          const h = 0.2 + r() * 0.11;
          const d = 0.15 + r() * 0.07;
          const lean = r() < 0.06 ? 0.25 : 0;
          if (x + t > b) break;
          out.push({ pos: [x + t / 2, y + h / 2, zF + 0.02 + d / 2], scale: [t, h, d], rot: lean, color: BOOK_COLORS[Math.floor(r() * BOOK_COLORS.length)]! });
          x += t + 0.002;
        }
      }
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    const mesh = booksRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const c = new THREE.Color();
    books.forEach((b, i) => {
      q.setFromEuler(new THREE.Euler(0, 0, b.rot));
      m.compose(new THREE.Vector3(...b.pos), q, new THREE.Vector3(...b.scale));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.set(b.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [books]);
  return (
    <group>
      <mesh geometry={frame} material={mats.trim} castShadow receiveShadow />
      <instancedMesh ref={booksRef} args={[undefined, undefined, books.length]} material={mats.book} castShadow receiveShadow>
        <boxGeometry />
      </instancedMesh>
      {/* a few objects among the books */}
      <mesh position={[0.05, 1.52, 2.32]} material={mats.ceramic} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 0.26, 20]} />
      </mesh>
      <mesh position={[1.85, 0.62, 2.32]} material={mats.terracotta} castShadow>
        <sphereGeometry args={[0.1, 20, 14]} />
      </mesh>
      <Plant position={[2.3, H + 0.02, 2.3]} scale={0.38} seed={13} trailing />
    </group>
  );
}

/* ------------------------------------------------------------------ art */

function Art() {
  const { mats } = useScene();
  return (
    <group>
      <group position={[-2.96, 1.95, BED.z]} rotation-y={Math.PI / 2}>
        <mesh material={mats.woodDark} castShadow>
          <boxGeometry args={[1.32, 0.9, 0.04]} />
        </mesh>
        <mesh position-z={0.022} material={mats.art}>
          <planeGeometry args={[1.24, 0.82]} />
        </mesh>
      </group>
      <group position={[2.965, 1.68, 0.82]} rotation-y={-Math.PI / 2}>
        <mesh material={mats.brass}>
          <boxGeometry args={[0.56, 0.68, 0.025]} />
        </mesh>
        <mesh position-z={0.014} material={mats.chart}>
          <planeGeometry args={[0.5, 0.62]} />
        </mesh>
      </group>
    </group>
  );
}

/* --------------------------------------------------------------- plants */

/** A fiddle-leaf fig (or, small, a trailing pothos): big leaves on a few stems. */
function Plant({ position, scale, seed, trailing = false }: { position: [number, number, number]; scale: number; seed: number; trailing?: boolean }) {
  const { mats } = useScene();
  const leafGeo = useDisposable(
    useMemo(() => {
      // A leaf: a subdivided strip pinched to a leaf outline, folded at the midrib and curled.
      const g = new THREE.PlaneGeometry(1, 1, 6, 10);
      const pos = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i) * 2; // -1..1 across
        const v = pos.getY(i) + 0.5; // 0..1 along
        const half = Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.04)), 0.75) * 0.12;
        const x = u * half;
        const y = v * 0.34;
        const z = -Math.abs(u) * half * 0.35 + v * v * 0.07;
        pos.setXYZ(i, x, y, z);
      }
      g.computeVertexNormals();
      return g;
    }, []),
  );
  const leaves = useMemo(() => {
    const r = rng(seed);
    const out: THREE.Matrix4[] = [];
    const n = trailing ? 22 : 46;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Matrix4();
      const t = i / n;
      let p: THREE.Vector3;
      if (trailing) {
        const side = r() < 0.5 ? -1 : 1;
        p = new THREE.Vector3(side * (0.1 + r() * 0.5), -t * 1.4 + 0.1, (r() - 0.5) * 0.25);
      } else {
        const stem = Math.floor(r() * 3);
        const ang = stem * 2.1 + r() * 0.8;
        const h = 0.55 + t * 1.15;
        const rad = 0.08 + Math.sin(t * Math.PI) * 0.32;
        p = new THREE.Vector3(Math.cos(ang) * rad, h, Math.sin(ang) * rad);
      }
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.6 - r() * 0.9, r() * Math.PI * 2, (r() - 0.5) * 0.6));
      const s = trailing ? 0.5 + r() * 0.3 : 0.75 + r() * 0.5;
      m.compose(p, q, new THREE.Vector3(s, s, s));
      out.push(m);
    }
    return out;
  }, [seed, trailing]);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    leaves.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  }, [leaves]);
  return (
    <group position={position} scale={scale}>
      {!trailing ? (
        <>
          <mesh position-y={0.22} material={mats.terracotta} castShadow receiveShadow>
            <cylinderGeometry args={[0.21, 0.16, 0.44, 28]} />
          </mesh>
          <mesh position-y={0.43} material={mats.woodDark}>
            <cylinderGeometry args={[0.19, 0.19, 0.02, 20]} />
          </mesh>
          <mesh position-y={1.0} material={mats.woodDark} castShadow>
            <cylinderGeometry args={[0.018, 0.026, 1.2, 8]} />
          </mesh>
        </>
      ) : (
        <mesh position-y={0.08} material={mats.ceramic} castShadow>
          <cylinderGeometry args={[0.16, 0.12, 0.18, 20]} />
        </mesh>
      )}
      <instancedMesh ref={ref} args={[leafGeo, undefined, leaves.length]} material={trailing ? mats.leafLight : mats.leaf} castShadow receiveShadow />
    </group>
  );
}
