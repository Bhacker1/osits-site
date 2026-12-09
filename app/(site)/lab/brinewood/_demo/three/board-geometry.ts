/**
 * The board as procedural geometry: no model files.
 *
 * A loft of cross-sections along the length. Each section is two
 * superellipse halves (a soft upper rail over a crowned deck, a hard lower
 * edge into a flat bottom) whose width and thickness come from the plan
 * shape (../shape.ts); each section is then turned to follow the rocker
 * line, which bends the nose and tail up.
 *
 * The section ring is split into regions that become separate meshes, so
 * they can carry their own materials and fly apart in the exploded view:
 * deck skin, rails (both bands plus the tail and nose caps) and bottom skin.
 * Positions and normals are written in place (updateBoard), so a model
 * change can morph the same buffers every frame without reallocating.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  halfWidth,
  rocker,
  rockerSlope,
  thickness,
  type ShapeParams,
} from "../shape";

/* ------------------------------------------------------------ section */

/** Stations along the length. */
export const STATIONS = 140;
const N_RAIL = 16;
const N_DECK = 22;
const N_BOTTOM = 12;
/** Points around one section (a closed loop). */
const K = 2 * N_RAIL + N_DECK + N_BOTTOM;
/** Superellipse exponents: upper (soft rail into the deck) and lower (hard edge). */
const EXP_TOP = 2.6;
const EXP_BOTTOM = 7;
/** Where the deck veneer stops and the rail band begins, as |z|/halfWidth. */
export const DECK_EDGE = 0.8;
const BOTTOM_EDGE = 0.92;

/** Per ring point: z as a fraction of half-width, the vertical blend, upper or lower half. */
const ZC = new Float32Array(K);
const SY = new Float32Array(K);
const TOP = new Uint8Array(K);
/** Station positions along the length, denser at the ends where the curves are. */
const U = new Float32Array(STATIONS);

(function initTables() {
  const aD = Math.acos(Math.pow(DECK_EDGE, EXP_TOP / 2));
  const aB = Math.acos(Math.pow(BOTTOM_EDGE, EXP_BOTTOM / 2));
  let k = 0;
  const push = (a: number) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    if (s >= 0) {
      TOP[k] = 1;
      ZC[k] = Math.sign(c) * Math.pow(Math.abs(c), 2 / EXP_TOP);
      SY[k] = Math.pow(s, 2 / EXP_TOP);
    } else {
      TOP[k] = 0;
      ZC[k] = Math.sign(c) * Math.pow(Math.abs(c), 2 / EXP_BOTTOM);
      SY[k] = Math.pow(-s, 2 / EXP_BOTTOM);
    }
    k++;
  };
  for (let j = 0; j < N_RAIL; j++) push(-aB + ((aD + aB) * j) / N_RAIL);
  for (let j = 0; j < N_DECK; j++) push(aD + ((Math.PI - 2 * aD) * j) / N_DECK);
  for (let j = 0; j < N_RAIL; j++) push(Math.PI - aD + ((aD + aB) * j) / N_RAIL);
  for (let j = 0; j < N_BOTTOM; j++) push(Math.PI + aB + ((Math.PI - 2 * aB) * j) / N_BOTTOM);
  for (let i = 0; i < STATIONS; i++) {
    const t = i / (STATIONS - 1);
    U[i] = 0.55 * (0.5 - 0.5 * Math.cos(Math.PI * t)) + 0.45 * t;
  }
})();

/** Ring index ranges (inclusive; index K wraps to 0). */
const RANGES = {
  rightRail: [0, N_RAIL],
  deck: [N_RAIL, N_RAIL + N_DECK],
  leftRail: [N_RAIL + N_DECK, 2 * N_RAIL + N_DECK],
  bottom: [2 * N_RAIL + N_DECK, K],
} as const;

/* -------------------------------------------------------------- board */

type Strip = { from: number; to: number; offset: number };

function stripIndices(index: number[], cols: number, offset: number) {
  for (let i = 0; i < STATIONS - 1; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = offset + i * cols + j;
      const b = offset + (i + 1) * cols + j;
      const c = offset + (i + 1) * cols + j + 1;
      const d = offset + i * cols + j + 1;
      index.push(a, b, d, b, c, d);
    }
  }
}

function makeGeometry(vertexCount: number, index: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(vertexCount * 3), 3);
  const nor = new THREE.BufferAttribute(new Float32Array(vertexCount * 3), 3);
  pos.setUsage(THREE.DynamicDrawUsage);
  nor.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute("position", pos);
  g.setAttribute("normal", nor);
  g.setIndex(index);
  return g;
}

export class BoardGeometry {
  readonly deck: THREE.BufferGeometry;
  readonly rails: THREE.BufferGeometry;
  readonly bottom: THREE.BufferGeometry;
  private readonly P = new Float32Array(STATIONS * K * 3);
  private readonly Nm = new Float32Array(STATIONS * K * 3);
  private readonly deckStrips: Strip[];
  private readonly railStrips: Strip[];
  private readonly bottomStrips: Strip[];
  private readonly capOffset: number;

  constructor() {
    const cols = (r: readonly [number, number]) => r[1] - r[0] + 1;

    const deckIdx: number[] = [];
    this.deckStrips = [{ from: RANGES.deck[0], to: RANGES.deck[1], offset: 0 }];
    stripIndices(deckIdx, cols(RANGES.deck), 0);
    this.deck = makeGeometry(cols(RANGES.deck) * STATIONS, deckIdx);

    const bottomIdx: number[] = [];
    this.bottomStrips = [{ from: RANGES.bottom[0], to: RANGES.bottom[1], offset: 0 }];
    stripIndices(bottomIdx, cols(RANGES.bottom), 0);
    this.bottom = makeGeometry(cols(RANGES.bottom) * STATIONS, bottomIdx);

    const railIdx: number[] = [];
    const rc = cols(RANGES.rightRail);
    this.railStrips = [
      { from: RANGES.rightRail[0], to: RANGES.rightRail[1], offset: 0 },
      { from: RANGES.leftRail[0], to: RANGES.leftRail[1], offset: rc * STATIONS },
    ];
    stripIndices(railIdx, rc, 0);
    stripIndices(railIdx, rc, rc * STATIONS);
    // Tail and nose caps: a centre point plus the ring (closed), each.
    this.capOffset = 2 * rc * STATIONS;
    const capSize = K + 2;
    for (let c = 0; c < 2; c++) {
      const base = this.capOffset + c * capSize;
      for (let k = 0; k < K; k++) {
        // Seen from outside, the ring runs counter-clockwise at the tail and clockwise at the nose.
        if (c === 0) railIdx.push(base, base + 1 + k, base + 2 + k);
        else railIdx.push(base, base + 2 + k, base + 1 + k);
      }
    }
    this.rails = makeGeometry(this.capOffset + 2 * capSize, railIdx);
  }

  /** Recompute every vertex for these shape parameters. */
  update(p: ShapeParams) {
    const { P, Nm } = this;
    for (let i = 0; i < STATIONS; i++) {
      const u = U[i]!;
      const h = halfWidth(p, u);
      const t = thickness(p, u);
      const hBot = p.apex * t;
      const dome = Math.min(p.dome, 0.25 * t);
      const hTop = t - hBot - dome;
      const yb = rocker(p, u);
      const phi = Math.atan(rockerSlope(p, u));
      const sn = Math.sin(phi);
      const cs = Math.cos(phi);
      const x = (u - 0.5) * p.L;
      for (let k = 0; k < K; k++) {
        const zc = ZC[k]!;
        const yl = TOP[k] ? hBot + (hTop + dome * (1 - zc * zc)) * SY[k]! : hBot * (1 - SY[k]!);
        const o = (i * K + k) * 3;
        P[o] = x - yl * sn;
        P[o + 1] = yb + yl * cs;
        P[o + 2] = h * zc;
      }
    }
    // Normals from the grid: (along the length) × (around the section).
    for (let i = 0; i < STATIONS; i++) {
      const i0 = Math.max(0, i - 1);
      const i1 = Math.min(STATIONS - 1, i + 1);
      for (let k = 0; k < K; k++) {
        const km = (k - 1 + K) % K;
        const kp = (k + 1) % K;
        const a = (i1 * K + k) * 3;
        const b = (i0 * K + k) * 3;
        const c = (i * K + kp) * 3;
        const d = (i * K + km) * 3;
        const ux = P[a]! - P[b]!, uy = P[a + 1]! - P[b + 1]!, uz = P[a + 2]! - P[b + 2]!;
        const ax = P[c]! - P[d]!, ay = P[c + 1]! - P[d + 1]!, az = P[c + 2]! - P[d + 2]!;
        let nx = uy * az - uz * ay;
        let ny = uz * ax - ux * az;
        let nz = ux * ay - uy * ax;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;
        const o = (i * K + k) * 3;
        Nm[o] = nx;
        Nm[o + 1] = ny;
        Nm[o + 2] = nz;
      }
    }
    this.copy(this.deck, this.deckStrips);
    this.copy(this.bottom, this.bottomStrips);
    this.copy(this.rails, this.railStrips);
    this.writeCaps();
    for (const g of [this.deck, this.rails, this.bottom]) {
      g.attributes.position!.needsUpdate = true;
      g.attributes.normal!.needsUpdate = true;
    }
  }

  private copy(g: THREE.BufferGeometry, strips: Strip[]) {
    const pos = g.attributes.position!.array as Float32Array;
    const nor = g.attributes.normal!.array as Float32Array;
    for (const s of strips) {
      const cols = s.to - s.from + 1;
      for (let i = 0; i < STATIONS; i++) {
        for (let j = 0; j < cols; j++) {
          const k = (s.from + j) % K;
          const src = (i * K + k) * 3;
          const dst = (s.offset + i * cols + j) * 3;
          pos[dst] = this.P[src]!;
          pos[dst + 1] = this.P[src + 1]!;
          pos[dst + 2] = this.P[src + 2]!;
          nor[dst] = this.Nm[src]!;
          nor[dst + 1] = this.Nm[src + 1]!;
          nor[dst + 2] = this.Nm[src + 2]!;
        }
      }
    }
  }

  private writeCaps() {
    const pos = this.rails.attributes.position!.array as Float32Array;
    const nor = this.rails.attributes.normal!.array as Float32Array;
    const capSize = K + 2;
    for (let c = 0; c < 2; c++) {
      const i = c === 0 ? 0 : STATIONS - 1;
      const inner = c === 0 ? 1 : STATIONS - 2;
      let cx = 0, cy = 0, cz = 0, tx = 0, ty = 0, tz = 0;
      for (let k = 0; k < K; k++) {
        const o = (i * K + k) * 3;
        const q = (inner * K + k) * 3;
        cx += this.P[o]!;
        cy += this.P[o + 1]!;
        cz += this.P[o + 2]!;
        tx += this.P[o]! - this.P[q]!;
        ty += this.P[o + 1]! - this.P[q + 1]!;
        tz += this.P[o + 2]! - this.P[q + 2]!;
      }
      const tl = Math.hypot(tx, ty, tz) || 1;
      const base = this.capOffset + c * capSize;
      const put = (v: number, x: number, y: number, z: number) => {
        pos[v * 3] = x;
        pos[v * 3 + 1] = y;
        pos[v * 3 + 2] = z;
        nor[v * 3] = tx / tl;
        nor[v * 3 + 1] = ty / tl;
        nor[v * 3 + 2] = tz / tl;
      };
      put(base, cx / K, cy / K, cz / K);
      for (let k = 0; k <= K; k++) {
        const o = (i * K + (k % K)) * 3;
        put(base + 1 + k, this.P[o]!, this.P[o + 1]!, this.P[o + 2]!);
      }
    }
  }

  dispose() {
    this.deck.dispose();
    this.rails.dispose();
    this.bottom.dispose();
  }
}

/* ------------------------------------------------------- deck surface */

/**
 * A point on the deck at (u, fraction of half-width), lifted `lift` metres
 * off the surface. Used by the traction pad and the deck hardware.
 */
export function deckPoint(p: ShapeParams, u: number, zf: number, lift: number, out: THREE.Vector3): THREE.Vector3 {
  const h = halfWidth(p, u);
  const t = thickness(p, u);
  const hBot = p.apex * t;
  const dome = Math.min(p.dome, 0.25 * t);
  const hTop = t - hBot - dome;
  const c = Math.sign(zf) * Math.pow(Math.min(1, Math.abs(zf)), EXP_TOP / 2);
  const s = Math.sqrt(Math.max(0, 1 - c * c));
  const yl = hBot + (hTop + dome * (1 - zf * zf)) * Math.pow(s, 2 / EXP_TOP) + lift;
  const phi = Math.atan(rockerSlope(p, u));
  const x = (u - 0.5) * p.L;
  return out.set(x - yl * Math.sin(phi), rocker(p, u) + yl * Math.cos(phi), zf * h);
}

/** A point on the bottom's centre line at u, plus the rocker angle there. */
export function bottomPoint(p: ShapeParams, u: number, out: THREE.Vector3): number {
  const phi = Math.atan(rockerSlope(p, u));
  out.set((u - 0.5) * p.L, rocker(p, u), 0);
  return phi;
}

/* ---------------------------------------------------- traction pad */

const PAD_LONG = 26;
const PAD_SHORT = 8;
const PAD_ARC = 6;
const PAD_M = 2 * PAD_LONG + 2 * PAD_SHORT + 4 * PAD_ARC;
/** Insets (metres) of the rings, then scales toward the centre. */
const PAD_RINGS: { inset: number; scale: number; lift: number }[] = [
  { inset: 0, scale: 1, lift: 0.0009 },
  { inset: 0.007, scale: 1, lift: 1 },
  { inset: 0.007, scale: 0.82, lift: 1 },
  { inset: 0.007, scale: 0.62, lift: 1 },
  { inset: 0.007, scale: 0.42, lift: 1 },
  { inset: 0.007, scale: 0.22, lift: 1 },
];
export const PAD_THICK = 0.0055;
/** The pad's sides sit at this fraction of the half-width (inside the deck veneer). */
const PAD_EDGE = 0.72;

/** Point j (0..PAD_M-1) of a rounded rectangle with half sizes a, b and corner radius r. */
function roundedRectPoint(j: number, a: number, b: number, r: number): [number, number] {
  const segs: [number, (t: number) => [number, number]][] = [
    [PAD_SHORT, (t) => [a, -(b - r) + 2 * (b - r) * t]],
    [PAD_ARC, (t) => [a - r + r * Math.cos((Math.PI / 2) * t), b - r + r * Math.sin((Math.PI / 2) * t)]],
    [PAD_LONG, (t) => [a - r - 2 * (a - r) * t, b]],
    [PAD_ARC, (t) => [-(a - r) - r * Math.sin((Math.PI / 2) * t), b - r + r * Math.cos((Math.PI / 2) * t)]],
    [PAD_SHORT, (t) => [-a, b - r - 2 * (b - r) * t]],
    [PAD_ARC, (t) => [-(a - r) - r * Math.cos((Math.PI / 2) * t), -(b - r) - r * Math.sin((Math.PI / 2) * t)]],
    [PAD_LONG, (t) => [-(a - r) + 2 * (a - r) * t, -b]],
    [PAD_ARC, (t) => [a - r + r * Math.sin((Math.PI / 2) * t), -(b - r) - r * Math.cos((Math.PI / 2) * t)]],
  ];
  let n = j;
  for (const [count, f] of segs) {
    if (n < count) return f(n / count);
    n -= count;
  }
  return [a, -(b - r)];
}

export class PadGeometry {
  readonly geometry: THREE.BufferGeometry;
  private flipped = false;
  private readonly v = new THREE.Vector3();

  constructor() {
    const rings = PAD_RINGS.length;
    const count = rings * PAD_M + 1;
    const index: number[] = [];
    for (let r = 0; r < rings - 1; r++) {
      for (let j = 0; j < PAD_M; j++) {
        const a = r * PAD_M + j;
        const b = r * PAD_M + ((j + 1) % PAD_M);
        const c = (r + 1) * PAD_M + ((j + 1) % PAD_M);
        const d = (r + 1) * PAD_M + j;
        index.push(a, b, d, b, c, d);
      }
    }
    const center = rings * PAD_M;
    for (let j = 0; j < PAD_M; j++) {
      index.push((rings - 1) * PAD_M + j, (rings - 1) * PAD_M + ((j + 1) % PAD_M), center);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(index);
    this.geometry = g;
  }

  update(p: ShapeParams) {
    const pos = this.geometry.attributes.position!.array as Float32Array;
    const uv = this.geometry.attributes.uv!.array as Float32Array;
    const uc = (p.padU0 + p.padU1) / 2;
    const A = ((p.padU1 - p.padU0) * p.L) / 2;
    const B = PAD_EDGE * halfWidth(p, uc);
    const R = Math.min(0.085, 0.5 * B);
    const write = (vi: number, xm: number, zm: number, lift: number) => {
      const u = uc + xm / p.L;
      const zf = (zm / B) * PAD_EDGE;
      deckPoint(p, u, zf, lift, this.v);
      pos[vi * 3] = this.v.x;
      pos[vi * 3 + 1] = this.v.y;
      pos[vi * 3 + 2] = this.v.z;
      uv[vi * 2] = this.v.x / 0.11;
      uv[vi * 2 + 1] = this.v.z / 0.11;
    };
    PAD_RINGS.forEach((ring, r) => {
      const a = A - ring.inset;
      const b = B - ring.inset;
      const rr = Math.max(0.01, R - ring.inset);
      const lift = ring.lift === 1 ? PAD_THICK : ring.lift;
      for (let j = 0; j < PAD_M; j++) {
        const [xm, zm] = roundedRectPoint(j, a, b, rr);
        write(r * PAD_M + j, xm * ring.scale, zm * ring.scale, lift);
      }
    });
    write(PAD_RINGS.length * PAD_M, 0, 0, PAD_THICK);
    this.geometry.attributes.position!.needsUpdate = true;
    this.geometry.attributes.uv!.needsUpdate = true;
    this.geometry.computeVertexNormals();
    // The outline's direction decides the winding; make the top face up, once.
    if (!this.flipped) {
      const n = this.geometry.attributes.normal!.array as Float32Array;
      const centre = PAD_RINGS.length * PAD_M;
      if (n[centre * 3 + 1]! < 0) {
        const idx = this.geometry.index!.array as Uint16Array | Uint32Array;
        for (let i = 0; i < idx.length; i += 3) {
          const t = idx[i + 1]!;
          idx[i + 1] = idx[i + 2]!;
          idx[i + 2] = t;
        }
        this.geometry.index!.needsUpdate = true;
        this.geometry.computeVertexNormals();
      }
      this.flipped = true;
    }
  }

  dispose() {
    this.geometry.dispose();
  }
}

/* ------------------------------------------------ frame and stringer */

/**
 * The hollow frame: plywood ribs at intervals plus the centre stringer,
 * merged into one geometry. Only shown in the exploded view, so it is built
 * from the final shape (not every morph frame).
 */
export function buildFrameGeometry(p: ShapeParams): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const skin = 0.006;
  const ply = 0.006;

  for (let u = 0.1; u <= 0.905; u += 0.08) {
    const h = halfWidth(p, u) - skin;
    const t = thickness(p, u) - 2 * skin;
    if (h < 0.05 || t < 0.03) continue;
    const hBot = p.apex * t;
    const dome = Math.min(p.dome, 0.25 * t);
    const hTop = t - hBot - dome;
    const shape = new THREE.Shape();
    for (let k = 0; k < K; k++) {
      const zc = ZC[k]!;
      const yl = TOP[k] ? hBot + (hTop + dome * (1 - zc * zc)) * SY[k]! : hBot * (1 - SY[k]!);
      if (k === 0) shape.moveTo(h * zc, yl + skin);
      else shape.lineTo(h * zc, yl + skin);
    }
    shape.closePath();
    // Lightening hole.
    const hw = h * 0.62;
    const hh = t * 0.26;
    const cy = skin + t * 0.48;
    const r = Math.min(hh, 0.03);
    const hole = new THREE.Path();
    hole.moveTo(-hw + r, cy - hh);
    hole.lineTo(hw - r, cy - hh);
    hole.quadraticCurveTo(hw, cy - hh, hw, cy - hh + r);
    hole.lineTo(hw, cy + hh - r);
    hole.quadraticCurveTo(hw, cy + hh, hw - r, cy + hh);
    hole.lineTo(-hw + r, cy + hh);
    hole.quadraticCurveTo(-hw, cy + hh, -hw, cy + hh - r);
    hole.lineTo(-hw, cy - hh + r);
    hole.quadraticCurveTo(-hw, cy - hh, -hw + r, cy - hh);
    shape.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(shape, { depth: ply, bevelEnabled: false, curveSegments: 4 });
    g.translate(0, 0, -ply / 2);
    g.rotateY(Math.PI / 2);
    g.rotateZ(Math.atan(rockerSlope(p, u)));
    g.translate((u - 0.5) * p.L, rocker(p, u), 0);
    parts.push(g);
  }

  // Stringer: the centre spine, deck line to bottom line, with holes.
  const s = new THREE.Shape();
  const steps = 60;
  const u0 = 0.02;
  const u1 = 0.97;
  for (let i = 0; i <= steps; i++) {
    const u = u0 + ((u1 - u0) * i) / steps;
    const x = (u - 0.5) * p.L;
    const y = rocker(p, u) + skin;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const u = u0 + ((u1 - u0) * i) / steps;
    s.lineTo((u - 0.5) * p.L, rocker(p, u) + Math.max(skin * 2, thickness(p, u) - skin));
  }
  s.closePath();
  for (let u = 0.14; u <= 0.86; u += 0.08) {
    const t = thickness(p, u);
    const rr = t * 0.26;
    if (rr < 0.012) continue;
    const hole = new THREE.Path();
    hole.absellipse((u - 0.5 + 0.04) * p.L, rocker(p, u + 0.04) + t * 0.5, rr * 1.9, rr, 0, Math.PI * 2, false, 0);
    s.holes.push(hole);
  }
  const sg = new THREE.ExtrudeGeometry(s, { depth: ply, bevelEnabled: false, curveSegments: 10 });
  sg.translate(0, 0, -ply / 2);
  parts.push(sg);

  const merged = mergeGeometries(parts, false) ?? new THREE.BufferGeometry();
  for (const g of parts) g.dispose();
  return merged;
}

/* ---------------------------------------------------- small parts */

/** A fin in the x–y plane (base on y = 0, hanging to −y), `depth` metres deep. */
export function buildFinGeometry(depth: number): THREE.BufferGeometry {
  const k = depth / 0.229;
  const shape = new THREE.Shape();
  shape.moveTo(0.072 * k, 0);
  shape.bezierCurveTo(0.064 * k, -0.08 * k, 0.012 * k, -0.18 * k, -0.07 * k, -0.226 * k);
  shape.bezierCurveTo(-0.088 * k, -0.234 * k, -0.1 * k, -0.222 * k, -0.092 * k, -0.204 * k);
  shape.bezierCurveTo(-0.064 * k, -0.15 * k, -0.04 * k, -0.07 * k, -0.062 * k, 0);
  shape.lineTo(0.072 * k, 0);
  const t = 0.0055 * Math.max(0.7, k);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: t,
    bevelEnabled: true,
    bevelThickness: t * 0.45,
    bevelSize: t * 0.42,
    bevelSegments: 3,
    curveSegments: 22,
  });
  g.translate(0, 0.004, -t / 2);
  g.computeVertexNormals();
  return g;
}

/** A stadium (rounded slot) lying flat, `len` × `wid`, `height` tall, optionally with a slot cut out. */
export function buildStadium(len: number, wid: number, height: number, holeInset = 0): THREE.BufferGeometry {
  const stadium = (l: number, w: number) => {
    const p = new THREE.Shape();
    const r = w / 2;
    const half = l / 2 - r;
    p.moveTo(-half, -r);
    p.lineTo(half, -r);
    p.absarc(half, 0, r, -Math.PI / 2, Math.PI / 2, false);
    p.lineTo(-half, r);
    p.absarc(-half, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
    return p;
  };
  const shape = stadium(len, wid);
  if (holeInset > 0) {
    const inner = stadium(len - 2 * holeInset, wid - 2 * holeInset);
    shape.holes.push(new THREE.Path(inner.getPoints(24).reverse()));
  }
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: height * 0.35,
    bevelSize: Math.min(0.003, wid * 0.05),
    bevelSegments: 3,
    curveSegments: 18,
  });
  g.rotateX(-Math.PI / 2);
  return g;
}
