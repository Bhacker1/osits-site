/**
 * Geometry helpers: walls with openings, window reveals, merged boxes.
 * All dimensions in metres. The room's local frame: floor at y = 0, the
 * window wall's inside face at z = -2.5, its outside face at z = -3.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { WindowLayout } from "../tokens";

export const ROOM = {
  x0: -3,
  x1: 3,
  zWin: -2.5,
  zOut: -3,
  zBack: 2.5,
  wallH: 3,
  apex: 4.85,
  door: { x0: -2.3, x1: -1.2, h: 2.2 },
} as const;

export type RectOpening = {
  kind: "rect";
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  role: "window" | "seat" | "door" | "doorShut";
  cols: number;
  rows: number;
};
export type RoundOpening = { kind: "round"; cx: number; cy: number; r: number };
export type Opening = RectOpening | RoundOpening;

/** The round window in the front gable: in every room's wall (the façade has it), seen inside only under the Loft's vault. */
export const ROUND: RoundOpening = { kind: "round", cx: 0, cy: 3.95, r: 0.42 };
const BALCONY_DOOR: RectOpening = { kind: "rect", x0: -2.55, x1: -1.35, y0: 0, y1: 2.38, role: "door", cols: 2, rows: 4 };

export function openingsFor(layout: WindowLayout): Opening[] {
  switch (layout) {
    case "seat":
      return [BALCONY_DOOR, { kind: "rect", x0: -0.75, x1: 2.5, y0: 0.5, y1: 2.56, role: "seat", cols: 4, rows: 3 }, ROUND];
    case "twin":
      return [
        BALCONY_DOOR,
        { kind: "rect", x0: -0.45, x1: 0.75, y0: 0.42, y1: 2.62, role: "window", cols: 2, rows: 4 },
        { kind: "rect", x0: 1.35, x1: 2.55, y0: 0.42, y1: 2.62, role: "window", cols: 2, rows: 4 },
        ROUND,
      ];
    case "doors":
      return [
        { ...BALCONY_DOOR, x0: -2.6, x1: -1.05 },
        { kind: "rect", x0: -0.85, x1: 0.7, y0: 0, y1: 2.38, role: "doorShut", cols: 2, rows: 4 },
        { kind: "rect", x0: 1.3, x1: 2.55, y0: 0.62, y1: 2.45, role: "window", cols: 2, rows: 3 },
        ROUND,
      ];
    case "vault":
      return [BALCONY_DOOR, { kind: "rect", x0: -0.75, x1: 2.5, y0: 0.3, y1: 2.72, role: "window", cols: 4, rows: 4 }, ROUND];
  }
}

/** The window wall's outline: a pentagon up to the gable's vault. */
export const WINDOW_WALL_OUTLINE: [number, number][] = [
  [ROOM.x0, -0.02],
  [ROOM.x1, -0.02],
  [ROOM.x1, ROOM.wallH],
  [0, ROOM.apex],
  [ROOM.x0, ROOM.wallH],
];

function pathFrom(points: [number, number][], mirror: boolean, target: THREE.Path | THREE.Shape) {
  points.forEach(([x, y], i) => {
    const px = mirror ? -x : x;
    if (i === 0) target.moveTo(px, y);
    else target.lineTo(px, y);
  });
  target.closePath();
}

function holeFor(o: Opening, mirror: boolean): THREE.Path {
  const p = new THREE.Path();
  if (o.kind === "round") {
    p.absarc(mirror ? -o.cx : o.cx, o.cy, o.r, 0, Math.PI * 2, mirror);
    return p;
  }
  const pts: [number, number][] = [
    [o.x0, o.y0],
    [o.x0, o.y1],
    [o.x1, o.y1],
    [o.x1, o.y0],
  ];
  pathFrom(mirror ? pts.reverse() : pts, mirror, p);
  return p;
}

/**
 * A flat wall in the XY plane (facing +z) with holes. `mirror` builds the
 * shape with x negated, for a face that is then turned to look the other way
 * (rotation.y = π) and must keep its holes where they are in world x.
 */
export function wallGeometry(outline: [number, number][], holes: Opening[], mirror = false): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  pathFrom(mirror ? [...outline].reverse() : outline, mirror, shape);
  for (const o of holes) shape.holes.push(holeFor(o, mirror));
  const g = new THREE.ShapeGeometry(shape, 24);
  if (mirror) {
    // keep UVs in world x so textures line up with neighbouring faces
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, -uv.getX(i));
  }
  return g;
}

/** The inside surfaces of each opening through a wall from z0 (outside) to z1 (inside). */
export function revealGeometry(openings: Opening[], z0: number, z1: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const depth = Math.abs(z1 - z0);
  const zc = (z0 + z1) / 2;
  for (const o of openings) {
    if (o.kind === "round") {
      const c = new THREE.CylinderGeometry(o.r, o.r, depth, 40, 1, true);
      c.rotateX(Math.PI / 2);
      // inside faces of an open cylinder: flip normals
      const idx = c.index!;
      for (let i = 0; i < idx.count; i += 3) {
        const a = idx.getX(i);
        idx.setX(i, idx.getX(i + 2));
        idx.setX(i + 2, a);
      }
      const n = c.attributes.normal as THREE.BufferAttribute;
      for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
      c.translate(o.cx, o.cy, zc);
      parts.push(c);
      continue;
    }
    const w = o.x1 - o.x0;
    const h = o.y1 - o.y0;
    const top = new THREE.PlaneGeometry(w, depth);
    top.rotateX(Math.PI / 2);
    top.translate((o.x0 + o.x1) / 2, o.y1, zc);
    parts.push(top);
    if (o.y0 > 0.01) {
      const sill = new THREE.PlaneGeometry(w, depth);
      sill.rotateX(-Math.PI / 2);
      sill.translate((o.x0 + o.x1) / 2, o.y0, zc);
      parts.push(sill);
    }
    const left = new THREE.PlaneGeometry(depth, h);
    left.rotateY(Math.PI / 2);
    left.translate(o.x0, (o.y0 + o.y1) / 2, zc);
    parts.push(left);
    const right = new THREE.PlaneGeometry(depth, h);
    right.rotateY(-Math.PI / 2);
    right.translate(o.x1, (o.y0 + o.y1) / 2, zc);
    parts.push(right);
  }
  return mergeAll(parts);
}

/**
 * Planar UVs in metres, from each face's facing: walls get (horizontal,
 * up), roofs and floors get (along the eave, up the slope), so shingles and
 * planks keep their real size on any box.
 */
export function worldUV(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(nor.getX(i));
    const ny = Math.abs(nor.getY(i));
    const nz = Math.abs(nor.getZ(i));
    let u: number;
    let v: number;
    if (ny >= nx && ny >= nz) {
      if (nx > nz) {
        u = z;
        v = x;
      } else {
        u = x;
        v = z;
      }
    } else if (nx >= nz) {
      u = z;
      v = y;
    } else {
      u = x;
      v = y;
    }
    uv[i * 2] = u;
    uv[i * 2 + 1] = v;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

export type Box = { s: [number, number, number]; p: [number, number, number]; r?: [number, number, number] };

/** Many boxes as one geometry (one draw call). */
export function boxes(list: Box[]): THREE.BufferGeometry {
  const parts = list.map(({ s, p, r }) => {
    const g = new THREE.BoxGeometry(s[0], s[1], s[2]);
    if (r) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r[0], r[1], r[2])));
    g.translate(p[0], p[1], p[2]);
    return g;
  });
  return mergeAll(parts);
}

export function mergeAll(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  if (parts.length === 0) return new THREE.BufferGeometry();
  // Normalise attributes so geometries of different types merge (uv everywhere, no index mix).
  const prepared = parts.map((g) => (g.index ? g.toNonIndexed() : g));
  for (const g of prepared) {
    for (const name of Object.keys(g.attributes)) {
      if (name !== "position" && name !== "normal" && name !== "uv") g.deleteAttribute(name);
    }
    if (!g.attributes.uv) {
      g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((g.attributes.position as THREE.BufferAttribute).count * 2), 2));
    }
    if (!g.attributes.normal) g.computeVertexNormals();
  }
  const merged = mergeGeometries(prepared, false);
  parts.forEach((g) => g.dispose());
  prepared.forEach((g) => g.dispose());
  return merged ?? new THREE.BufferGeometry();
}

/**
 * The window's sash (frame + muntins), as boxes, for a rect opening; the
 * glass sits at `zGlass`.
 */
export function sashBoxes(o: RectOpening, zGlass: number, frame = 0.06, bar = 0.028): Box[] {
  const w = o.x1 - o.x0;
  const h = o.y1 - o.y0;
  const cx = (o.x0 + o.x1) / 2;
  const cy = (o.y0 + o.y1) / 2;
  const d = 0.07;
  const list: Box[] = [
    { s: [w, frame, d], p: [cx, o.y1 - frame / 2, zGlass] },
    { s: [w, frame * 1.4, d], p: [cx, o.y0 + frame * 0.7, zGlass] },
    { s: [frame, h, d], p: [o.x0 + frame / 2, cy, zGlass] },
    { s: [frame, h, d], p: [o.x1 - frame / 2, cy, zGlass] },
  ];
  for (let i = 1; i < o.cols; i++) {
    list.push({ s: [i === o.cols / 2 ? frame : bar, h, d * 0.8], p: [o.x0 + (w * i) / o.cols, cy, zGlass] });
  }
  for (let j = 1; j < o.rows; j++) {
    list.push({ s: [w, bar, d * 0.8], p: [cx, o.y0 + (h * j) / o.rows, zGlass] });
  }
  return list;
}
