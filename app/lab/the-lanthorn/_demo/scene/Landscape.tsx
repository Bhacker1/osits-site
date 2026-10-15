"use client";
/* eslint-disable react-hooks/immutability -- three.js objects (materials,
   uniforms, lights, the shared per-frame state) are mutable by design and
   are changed in frame callbacks and effects, never during render. */

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "./fiber";
import { useScene } from "./context";
import { rng } from "./textures";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { beamFragment, beamVertex, skyFragment, skyVertex, waterFragment, waterVertex } from "./shaders";

/* The view, in the room's frame (−z = south-west, out over the water).
   Sea level y = −4. The inn's ground y = −3.4. Dunes between the inn and
   a beach about 50 m out; the river mouth's far bank on the left; the
   breakwater running out on the right to its light; the Sound beyond. */

export const SEA = -4;
export const LIGHTHOUSE = new THREE.Vector3(34, SEA, -182);

function useDisposable<T extends { dispose(): void }>(value: T): T {
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

/* ------------------------------------------------------------ terrain */

function hash2(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise2(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export const shoreZ = (x: number) => -50 + 5 * Math.sin(x * 0.018 + 0.6) + 3 * Math.sin(x * 0.051 + 2.0);
/** The boardwalk's deck height along its length (z from −6.9 to the beach). */
export const walkY = (z: number) => -3.45 + Math.max(0, Math.min(1, (z + 6.9) / (shoreZ(0) + 9 + 6.9))) * -0.35;

function duneMask(x: number, z: number) {
  return noise2(x * 0.045, z * 0.07) * 0.65 + noise2(x * 0.12 + 7, z * 0.14) * 0.35;
}

export function groundY(x: number, z: number): number {
  const s = z - shoreZ(x);
  let y: number;
  if (s < 0) y = SEA + s * 0.09;
  else if (s < 9) y = SEA + s * 0.064;
  else {
    const dunes = (0.4 + 2.1 * duneMask(x, z)) * smooth(9, 17, s) * (1 - smooth(38, 47, s));
    const inland = (noise2(x * 0.02, z * 0.02) - 0.5) * 0.8 * smooth(42, 60, s);
    y = -3.42 + dunes + inland;
  }
  // the house and its lawn sit flat
  const inn = smooth(18, 13, Math.abs(x)) * smooth(-13, -8, z) * smooth(16, 12, z);
  y = y + (-3.4 - y) * inn;
  // the boardwalk's cut through the dunes
  if (z < -6 && z > shoreZ(0) + 6) {
    const cut = smooth(3.4, 1.6, Math.abs(x - 0.0));
    y = y + (Math.min(y, walkY(z) - 0.3) - y) * cut;
  }
  return y;
}

function Ground() {
  const geo = useDisposable(
    useMemo(() => {
      const g = new THREE.PlaneGeometry(760, 660, 300, 250);
      g.rotateX(-Math.PI / 2);
      g.translate(0, 0, 160);
      const pos = g.attributes.position as THREE.BufferAttribute;
      const colors = new Float32Array(pos.count * 3);
      const c = new THREE.Color();
      const wet = new THREE.Color("#8d7859");
      const sand = new THREE.Color("#c4ad85");
      const dry = new THREE.Color("#cfb88f");
      const grass = new THREE.Color("#8d8452");
      const green = new THREE.Color("#5f6a37");
      const lawn = new THREE.Color("#55633a");
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const y = groundY(x, z);
        pos.setY(i, y);
        const s = z - shoreZ(x);
        const n = noise2(x * 0.3, z * 0.3);
        if (s < 1.5) c.copy(wet).lerp(sand, Math.max(0, s / 1.5));
        else if (s < 11) c.copy(sand).lerp(dry, smooth(2, 10, s));
        else if (s < 46) {
          const m = duneMask(x * 1.7, z * 1.3);
          c.copy(dry).lerp(grass, smooth(0.42, 0.62, m) * 0.85).lerp(green, smooth(0.6, 0.8, m) * 0.4);
        } else c.copy(grass).lerp(green, 0.5 + n * 0.5).lerp(lawn, smooth(-14, -6, z) * smooth(16, 10, z) * smooth(20, 14, Math.abs(x)));
        const k = 0.9 + n * 0.18;
        colors[i * 3] = c.r * k;
        colors[i * 3 + 1] = c.g * k;
        colors[i * 3 + 2] = c.b * k;
      }
      g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      g.computeVertexNormals();
      return g;
    }, []),
  );
  const mat = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, envMapIntensity: 0.8 }), []));
  return <mesh geometry={geo} material={mat} receiveShadow />;
}

/** Beach grass: tufts of thin blades, swaying unless motion is reduced. */
function Grass() {
  const { anim } = useScene();
  const tuft = useDisposable(
    useMemo(() => {
      const r = rng(2);
      const verts: number[] = [];
      for (let b = 0; b < 7; b++) {
        const a = r() * Math.PI * 2;
        const lean = 0.15 + r() * 0.35;
        const h = 0.45 + r() * 0.45;
        const w = 0.018;
        const dx = Math.cos(a);
        const dz = Math.sin(a);
        const ox = (r() - 0.5) * 0.15;
        const oz = (r() - 0.5) * 0.15;
        const tipX = ox + dx * lean * h;
        const tipZ = oz + dz * lean * h;
        const px = -dz * w;
        const pz = dx * w;
        verts.push(ox - px, 0, oz - pz, ox + px, 0, oz + pz, tipX, h, tipZ);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      g.computeVertexNormals();
      return g;
    }, []),
  );
  const material = useDisposable(
    useMemo(() => {
      const m = new THREE.MeshStandardMaterial({ color: "#c9b97c", roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 1.1 });
      const sway = { value: 0 };
      m.onBeforeCompile = (shader) => {
        shader.uniforms.uSway = sway;
        shader.vertexShader = `uniform float uSway;\n${shader.vertexShader}`.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
           float bend = position.y * position.y * 0.35;
           transformed.x += sin(uSway * 1.3 + wp.x * 0.35 + wp.z * 0.21) * bend;
           transformed.z += cos(uSway * 1.1 + wp.x * 0.27) * bend * 0.6;`,
        );
      };
      m.userData.sway = sway;
      return m;
    }, []),
  );
  const instances = useMemo(() => {
    const r = rng(17);
    const out: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    const base = new THREE.Color("#c9b97c");
    for (let i = 0; i < 14000 && out.length < 3600; i++) {
      const x = (r() - 0.5) * 220;
      const z = -48 + r() * 46;
      const s = z - shoreZ(x);
      if (s < 13 || s > 46) continue;
      if (Math.abs(x) < 2.6 && z < -6) continue;
      if (Math.abs(x) < 15 && z > -9) continue;
      const m = duneMask(x * 1.7, z * 1.3);
      if (m < 0.4 + r() * 0.12) continue;
      const y = groundY(x, z);
      const sc = 0.7 + r() * 0.7;
      const mat = new THREE.Matrix4().compose(
        new THREE.Vector3(x, y - 0.03, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * Math.PI * 2, 0)),
        new THREE.Vector3(sc, sc * (0.8 + r() * 0.5), sc),
      );
      const col = base.clone().offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
      out.push({ m: mat, c: col });
    }
    return out;
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    instances.forEach(({ m, c }, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [instances]);
  useFrame(() => {
    (material.userData.sway as { value: number }).value = anim.t;
  });
  return <instancedMesh ref={ref} args={[tuft, material, instances.length]} receiveShadow frustumCulled={false} />;
}

/** The boardwalk from the porch steps through the dunes to the beach. */
function Boardwalk() {
  const { mats } = useScene();
  const planks = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const end = shoreZ(0) + 8;
    for (let z = -6.9; z > end; z -= 0.17) {
      out.push(new THREE.Matrix4().makeTranslation(0, walkY(z), z));
    }
    return out;
  }, []);
  const posts = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const end = shoreZ(0) + 8;
    for (let z = -7.5; z > end; z -= 2.2) {
      for (const x of [-0.82, 0.82]) {
        const top = walkY(z) + 0.65;
        const bottom = groundY(x, z) - 0.2;
        const h = top - bottom;
        out.push(new THREE.Matrix4().compose(new THREE.Vector3(x, bottom + h / 2, z), new THREE.Quaternion(), new THREE.Vector3(1, h, 1)));
      }
    }
    return out;
  }, []);
  const pRef = useRef<THREE.InstancedMesh>(null);
  const qRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    planks.forEach((m, i) => pRef.current?.setMatrixAt(i, m));
    posts.forEach((m, i) => qRef.current?.setMatrixAt(i, m));
    if (pRef.current) pRef.current.instanceMatrix.needsUpdate = true;
    if (qRef.current) qRef.current.instanceMatrix.needsUpdate = true;
  }, [planks, posts]);
  return (
    <group>
      <instancedMesh ref={pRef} args={[undefined, mats.deck, planks.length]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.045, 0.15]} />
      </instancedMesh>
      <instancedMesh ref={qRef} args={[undefined, mats.deck, posts.length]} castShadow>
        <boxGeometry args={[0.09, 1, 0.09]} />
      </instancedMesh>
    </group>
  );
}

/* --------------------------------------------------------- far shores */

/** Across the river mouth: a low wooded bank, with house lights after dark. */
function FarBank() {
  const { light } = useScene();
  const geo = useDisposable(
    useMemo(() => {
      const g = new THREE.PlaneGeometry(1500, 1100, 150, 110);
      g.rotateX(-Math.PI / 2);
      g.translate(-950, 0, -620);
      const pos = g.attributes.position as THREE.BufferAttribute;
      const colors = new Float32Array(pos.count * 3);
      const sand = new THREE.Color("#c8b28c");
      const marsh = new THREE.Color("#6c6a45");
      const wood = new THREE.Color("#2f3a26");
      const c = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const edge = -230 - Math.max(0, -z - 140) * 0.42 + Math.sin(z * 0.02) * 18;
        const d = edge - x; // + inland
        const n = noise2(x * 0.03, z * 0.03);
        const trees = smooth(25, 60, d) * (6 + n * 10 + noise2(x * 0.11, z * 0.11) * 5);
        const y = d < 0 ? SEA - 3 : SEA - 0.6 + Math.min(1.6, d * 0.08) + trees;
        pos.setY(i, y);
        if (d < 8) c.copy(sand);
        else if (d < 35) c.copy(marsh);
        else c.copy(wood).multiplyScalar(0.8 + n * 0.4);
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      g.computeVertexNormals();
      return g;
    }, []),
  );
  const mat = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.7 }), []));
  const lights = useDisposable(
    useMemo(() => {
      const r = rng(66);
      const pts: number[] = [];
      for (let i = 0; i < 60; i++) {
        const z = -170 - r() * 700;
        const edge = -230 - Math.max(0, -z - 140) * 0.42 + Math.sin(z * 0.02) * 18;
        const x = edge - 20 - r() * 160;
        pts.push(x, SEA + 1.5 + r() * 3, z);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      return g;
    }, []),
  );
  const pmat = useDisposable(useMemo(() => new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, color: new THREE.Color(0, 0, 0), transparent: true, depthWrite: false }), []));
  useFrame(() => {
    const k = light.lamps * 3.2;
    pmat.color.setRGB(1.0 * k, 0.7 * k, 0.4 * k);
    pmat.visible = light.lamps > 0.05;
  });
  return (
    <group>
      <mesh geometry={geo} material={mat} />
      <points geometry={lights} material={pmat} />
    </group>
  );
}

/**
 * Trees behind and beside the house, and a low ridge
 * inland: lumpy canopies (one displaced sphere, instanced), so the house
 * sits in a landscape instead of on an edge.
 */
function Trees() {
  const canopy = useDisposable(
    useMemo(() => {
      // Polyhedra come unindexed (flat-shaded); weld them so the canopy shades smooth.
      const g = mergeVertices(new THREE.IcosahedronGeometry(1, 3));
      const pos = g.attributes.position as THREE.BufferAttribute;
      const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const n = noise2(v.x * 2.3 + v.z * 1.7, v.y * 2.1 + 3) * 0.32 + noise2(v.x * 5 + 9, v.z * 5) * 0.12;
        v.multiplyScalar(0.82 + n);
        if (v.y < -0.2) v.y = -0.2 + (v.y + 0.2) * 0.3;
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals();
      return g;
    }, []),
  );
  const mat = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, envMapIntensity: 0.8 }), []));
  const items = useMemo(() => {
    const r = rng(303);
    const out: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    const greens = ["#3f4a2c", "#4a5531", "#36412a", "#55603a", "#46502f"].map((c) => new THREE.Color(c));
    const lump = (x: number, y: number, z: number, rad: number, tall: number, col: THREE.Color) => {
      out.push({
        m: new THREE.Matrix4().compose(
          new THREE.Vector3(x, y, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3)),
          new THREE.Vector3(rad, rad * tall, rad),
        ),
        c: col.clone().offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.08, (r() - 0.5) * 0.07),
      });
    };
    const place = (x: number, z: number, rad: number, tall: number, col: THREE.Color) => {
      const y = groundY(x, z);
      const h = rad * tall;
      lump(x, y + h * 0.95, z, rad * 0.78, tall * 0.9, col);
      const a = r() * 6.28;
      lump(x + Math.cos(a) * rad * 0.55, y + h * 0.55, z + Math.sin(a) * rad * 0.55, rad * 0.62, tall * 0.8, col);
      lump(x - Math.cos(a) * rad * 0.5, y + h * 0.5, z - Math.sin(a) * rad * 0.5, rad * 0.58, tall * 0.85, col);
    };
    // woods behind the house, thicker with distance
    for (let i = 0; i < 1400 && out.length < 1300; i++) {
      const x = (r() - 0.5) * 520;
      const z = 14 + r() * 300;
      if (Math.abs(x) < 17 && z < 22) continue;
      if (r() > 0.25 + (z / 300) * 0.75) continue;
      place(x, z, 2.6 + r() * 3.6, 1.15 + r() * 0.6, greens[Math.floor(r() * greens.length)]!);
    }
    // beside the house
    for (const [x, z] of [
      [-16, 4],
      [-19, 9],
      [15.5, 5],
      [18, 11],
      [-14.5, 12],
      [21, 1],
    ] as const) {
      place(x + (r() - 0.5) * 2, z + (r() - 0.5) * 2, 2.8 + r() * 1.6, 1.3, greens[Math.floor(r() * greens.length)]!);
    }
    return out;
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach(({ m, c }, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  const ridge = useDisposable(
    useMemo(() => {
      const shape = new THREE.Shape();
      shape.moveTo(-3000, -10);
      for (let x = -3000; x <= 3000; x += 60) shape.lineTo(x, 26 + noise2(x * 0.003, 2) * 46 + noise2(x * 0.015, 7) * 12);
      shape.lineTo(3000, -10);
      shape.closePath();
      const g = new THREE.ShapeGeometry(shape, 2);
      g.rotateY(Math.PI);
      g.translate(0, SEA, 1100);
      return g;
    }, []),
  );
  const ridgeMat = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ color: "#3b4632", roughness: 1, envMapIntensity: 0.7 }), []));
  return (
    <group>
      <instancedMesh ref={ref} args={[canopy, mat, items.length]} castShadow receiveShadow />
      <mesh geometry={ridge} material={ridgeMat} />
    </group>
  );
}

/** Long Island, a low line on the horizon across the Sound. */
function FarIsland() {
  const geo = useDisposable(
    useMemo(() => {
      const shape = new THREE.Shape();
      shape.moveTo(-2600, -2);
      for (let x = -2600; x <= 5200; x += 100) shape.lineTo(x, 9 + noise2(x * 0.004, 1) * 22 + noise2(x * 0.02, 4) * 6);
      shape.lineTo(5200, -2);
      shape.closePath();
      const g = new THREE.ShapeGeometry(shape, 4);
      g.rotateY(0.1);
      g.translate(0, SEA, -5200);
      return g;
    }, []),
  );
  const mat = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ color: "#3c4a52", roughness: 1, envMapIntensity: 0.6 }), []));
  return <mesh geometry={geo} material={mat} />;
}

/* -------------------------------------------- breakwater + lighthouse */

function Breakwater() {
  const { mats } = useScene();
  const rocks = useMemo(() => {
    const r = rng(12);
    const out: THREE.Matrix4[] = [];
    const a = new THREE.Vector3(118, 0, shoreZ(118) + 4);
    const b = new THREE.Vector3(LIGHTHOUSE.x + 3, 0, LIGHTHOUSE.z + 6);
    for (let i = 0; i < 420; i++) {
      const t = r();
      const p = a.clone().lerp(b, t);
      const side = (r() - 0.5) * 7;
      const dir = b.clone().sub(a).normalize();
      p.x += -dir.z * side;
      p.z += dir.x * side;
      p.y = SEA - 0.4 + (1 - Math.abs(side) / 3.5) * 1.7 + r() * 0.6;
      const s = 0.9 + r() * 1.5;
      out.push(
        new THREE.Matrix4().compose(
          p,
          new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)),
          new THREE.Vector3(s * (1 + r() * 0.6), s * 0.8, s * (1 + r() * 0.6)),
        ),
      );
    }
    return out;
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const c = new THREE.Color();
    const r = rng(5);
    rocks.forEach((mat, i) => {
      m.setMatrixAt(i, mat);
      m.setColorAt(i, c.set("#8d8a83").offsetHSL(0, 0, (r() - 0.5) * 0.18));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [rocks]);
  return (
    <instancedMesh ref={ref} args={[undefined, mats.stone, rocks.length]}>
      <dodecahedronGeometry args={[1, 0]} />
    </instancedMesh>
  );
}

function Lighthouse() {
  const { mats, light, anim, water, reduced } = useScene();
  const beam = useRef<THREE.Group>(null);
  const white = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ color: "#f0ede6", roughness: 0.6, envMapIntensity: 1 }), []));
  const dark = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ color: "#1f2522", roughness: 0.5, metalness: 0.4, envMapIntensity: 1 }), []));
  const lamp = useDisposable(useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0) }), []));
  const beamMat = useDisposable(
    useMemo(
      () =>
        new THREE.ShaderMaterial({
          vertexShader: beamVertex,
          fragmentShader: beamFragment,
          uniforms: { uBeam: { value: 0 }, uColor: { value: new THREE.Color(1.6, 1.32, 0.95) } },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        }),
      [],
    ),
  );
  const cone = useDisposable(
    useMemo(() => {
      const g = new THREE.CylinderGeometry(0.35, 16, 320, 32, 1, true);
      g.translate(0, -160, 0);
      g.rotateZ(Math.PI / 2); // tip at the origin, pointing +x
      return g;
    }, []),
  );
  useFrame(() => {
    const k = light.beam;
    lamp.color.setRGB(0.6 + 9 * k, 0.5 + 7.4 * k, 0.35 + 4.6 * k);
    beamMat.uniforms.uBeam!.value = k;
    // one turn every eight seconds; held still when motion is reduced
    const angle = reduced ? 0.55 : (anim.t / 8) * Math.PI * 2;
    if (beam.current) {
      beam.current.rotation.y = angle;
      beam.current.visible = k > 0.01;
    }
    water.uBeamAngle.value = -angle;
    water.uBeam.value = k;
  });
  return (
    <group position={LIGHTHOUSE}>
      <mesh position-y={0.4} material={mats.stone} castShadow receiveShadow>
        <cylinderGeometry args={[5.2, 5.8, 3.6, 28]} />
      </mesh>
      <mesh position-y={8.2} material={white} castShadow>
        <cylinderGeometry args={[1.3, 2.05, 12, 28]} />
      </mesh>
      <mesh position-y={14.3} material={dark}>
        <cylinderGeometry args={[2.0, 2.0, 0.22, 28]} />
      </mesh>
      <mesh position-y={14.8} material={dark}>
        <cylinderGeometry args={[1.95, 1.95, 0.8, 28, 1, true]} />
      </mesh>
      <mesh position-y={15.3} material={lamp}>
        <cylinderGeometry args={[1.0, 1.0, 1.4, 20]} />
      </mesh>
      <mesh position-y={16.55} material={dark}>
        <coneGeometry args={[1.35, 1.1, 20]} />
      </mesh>
      <mesh position-y={17.2} material={dark}>
        <sphereGeometry args={[0.22, 12, 10]} />
      </mesh>
      {/* the keeper's house on the pier */}
      <mesh position={[3.2, 3.2, 1.5]} material={white} castShadow>
        <boxGeometry args={[3.2, 2.4, 3.2]} />
      </mesh>
      <mesh position={[3.2, 4.85, 1.5]} rotation-y={Math.PI / 4} material={dark}>
        <coneGeometry args={[2.5, 1.0, 4]} />
      </mesh>
      <group ref={beam} position-y={15.3}>
        <mesh geometry={cone} material={beamMat} renderOrder={5} />
        <mesh geometry={cone} rotation-y={Math.PI} material={beamMat} renderOrder={5} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------- moored boats */

const BOATS: { p: [number, number]; h: number; hull: string; cover: string }[] = [
  { p: [-58, -96], h: 0.5, hull: "#f2efe8", cover: "#24324a" },
  { p: [-6, -132], h: 1.9, hull: "#1f3b30", cover: "#d9cfbb" },
  { p: [44, -104], h: 0.25, hull: "#f2efe8", cover: "#7a2f24" },
  { p: [-96, -160], h: 2.6, hull: "#f2efe8", cover: "#24324a" },
];

function Boat({ i, p, h, hull, cover }: { i: number; p: [number, number]; h: number; hull: string; cover: string }) {
  const { mats, anim, light } = useScene();
  const ref = useRef<THREE.Group>(null);
  const hullGeo = useDisposable(
    useMemo(() => {
      const g = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
      const pos = g.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < pos.count; k++) {
        const z = pos.getZ(k);
        if (z > 0) pos.setX(k, pos.getX(k) * (1 - 0.75 * z * z));
      }
      g.scale(1.25, 0.95, 4.4);
      g.computeVertexNormals();
      return g;
    }, []),
  );
  const deckGeo = useDisposable(
    useMemo(() => {
      const g = new THREE.CircleGeometry(1, 28);
      const pos = g.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < pos.count; k++) {
        const y = pos.getY(k);
        if (y > 0) pos.setX(k, pos.getX(k) * (1 - 0.75 * y * y));
      }
      g.rotateX(-Math.PI / 2);
      g.scale(1.25, 1, 4.4);
      return g;
    }, []),
  );
  const hullMat = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ color: hull, roughness: 0.35, envMapIntensity: 1 }), [hull]));
  const coverMat = useDisposable(useMemo(() => new THREE.MeshStandardMaterial({ color: cover, roughness: 0.8, envMapIntensity: 1 }), [cover]));
  const mast = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const t = anim.t;
    g.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.035;
    g.rotation.x = Math.sin(t * 0.7 + i * 2.3) * 0.018;
    g.position.y = SEA + 0.18 + Math.sin(t * 1.1 + i) * 0.05;
    if (mast.current) {
      const k = 0.15 + light.lamps * 1.6;
      mast.current.color.setRGB(k, k * 0.95, k * 0.85);
    }
  });
  return (
    <group position={[p[0], SEA, p[1]]} rotation-y={h}>
      <group ref={ref}>
        <mesh geometry={hullGeo} material={hullMat} />
        <mesh geometry={deckGeo} position-y={0.02} material={mats.deck} />
        <mesh position={[0, 0.3, -0.4]} material={hullMat}>
          <boxGeometry args={[1.3, 0.5, 2.2]} />
        </mesh>
        <mesh position={[0, 5.4, 0.8]} material={mats.trimOut}>
          <cylinderGeometry args={[0.06, 0.08, 10.6, 8]} />
        </mesh>
        <mesh position={[0, 1.35, -1.0]} rotation-x={Math.PI / 2} material={coverMat}>
          <cylinderGeometry args={[0.2, 0.15, 3.6, 10]} />
        </mesh>
        <mesh position={[0, 10.75, 0.8]}>
          <sphereGeometry args={[0.06, 8, 6]} />
          <meshBasicMaterial ref={mast} color="black" />
        </mesh>
      </group>
    </group>
  );
}

/* ----------------------------------------------------- water and sky */

function Water() {
  const { water, sky } = useScene();
  const mat = useDisposable(
    useMemo(
      () =>
        new THREE.ShaderMaterial({
          vertexShader: waterVertex,
          fragmentShader: waterFragment,
          uniforms: { ...sky, ...water },
        }),
      [sky, water],
    ),
  );
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={SEA} material={mat} renderOrder={-1}>
      <planeGeometry args={[16000, 16000]} />
    </mesh>
  );
}

export function SkyDome() {
  const { sky } = useScene();
  const ref = useRef<THREE.Mesh>(null);
  const mat = useDisposable(
    useMemo(
      () =>
        new THREE.ShaderMaterial({
          vertexShader: skyVertex,
          fragmentShader: skyFragment,
          uniforms: { ...sky, uDetail: { value: 1 } },
          side: THREE.BackSide,
          depthWrite: false,
        }),
      [sky],
    ),
  );
  useFrame(({ camera }) => {
    ref.current?.position.copy(camera.position);
  });
  return (
    <mesh ref={ref} material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[100, 48, 24]} />
    </mesh>
  );
}

export function Landscape() {
  return (
    <group dispose={null}>
      <SkyDome />
      <Water />
      <Ground />
      <Grass />
      <Boardwalk />
      <FarBank />
      <FarIsland />
      <Trees />
      <Breakwater />
      <Lighthouse />
      {BOATS.map((b, i) => (
        <Boat key={i} i={i} {...b} />
      ))}
    </group>
  );
}
