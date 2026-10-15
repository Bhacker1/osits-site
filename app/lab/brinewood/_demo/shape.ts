/**
 * Brinewood board shapes as pure math (no three.js), shared by the 3D model,
 * the plan-shape drawings in the option cards and the compare table.
 *
 * Coordinates: metres. u runs 0 (tail) → 1 (nose). x = (u − 0.5)·L, so the
 * board is centred on the origin with the nose at +x; y is up (the bottom's
 * centre line sits on y = 0 amidships) and z runs across the width.
 *
 * Every model is the same handful of numbers, so changing model can morph
 * one shape into another by interpolating them (lerpShape).
 */

export type ShapeParams = {
  /** Length, maximum width, maximum thickness. */
  L: number;
  W: number;
  T: number;
  /** Wide point, as a fraction of length from the tail. */
  wp: number;
  /** Nose curve: f = (1 − t^p)^q. q < 1 rounds the tip, q > 1 points it. */
  noseP: number;
  noseQ: number;
  /** Tail curve: width left at the tail (fraction of W) and its curve. */
  tailW: number;
  tailP: number;
  tailQ: number;
  /** Rocker lift at the nose and tail tips. */
  rockN: number;
  rockT: number;
  /** Deck crown above the rails, and the rail apex as a fraction of thickness. */
  dome: number;
  apex: number;
  /** Where things sit, as u: traction pad start/end, engraving centre, fins, leash plug, handle. */
  padU0: number;
  padU1: number;
  engraveU: number;
  finU: number;
  sideFinU: number;
  leashU: number;
  handleU: number;
};

const KEYS = [
  "L", "W", "T", "wp", "noseP", "noseQ", "tailW", "tailP", "tailQ", "rockN", "rockT",
  "dome", "apex", "padU0", "padU1", "engraveU", "finU", "sideFinU", "leashU", "handleU",
] as const satisfies readonly (keyof ShapeParams)[];

export function lerpShape(a: ShapeParams, b: ShapeParams, t: number, out: ShapeParams): ShapeParams {
  for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t;
  return out;
}

export function copyShape(src: ShapeParams): ShapeParams {
  return { ...src };
}

const HMIN = 0.0025;

/** Plan-shape width at u, as a fraction of the maximum width (0..1). */
export function widthFrac(p: ShapeParams, u: number): number {
  if (u >= p.wp) {
    const t = Math.min(1, (u - p.wp) / (1 - p.wp));
    return Math.pow(Math.max(0, 1 - Math.pow(t, p.noseP)), p.noseQ);
  }
  const s = Math.min(1, (p.wp - u) / p.wp);
  return p.tailW + (1 - p.tailW) * Math.pow(Math.max(0, 1 - Math.pow(s, p.tailP)), p.tailQ);
}

/** Half the board's width at u, in metres. */
export function halfWidth(p: ShapeParams, u: number): number {
  return Math.max(HMIN, 0.5 * p.W * widthFrac(p, u));
}

/** Thickness at u: fullest just behind the middle, foiled toward the ends, closing where the outline does. */
export function thickness(p: ShapeParams, u: number): number {
  const c = 0.47;
  const d = u < c ? (c - u) / c : (u - c) / (1 - c);
  const foil = 1 - 0.5 * Math.pow(d, 2.2);
  const tip = Math.pow(Math.min(1, widthFrac(p, u) / 0.22), 0.6);
  return Math.max(0.004, p.T * foil * tip);
}

/** Height of the bottom's centre line at u (rocker). */
export function rocker(p: ShapeParams, u: number): number {
  let y = 0;
  if (u > 0.55) y += p.rockN * Math.pow((u - 0.55) / 0.45, 2.3);
  if (u < 0.22) y += p.rockT * Math.pow((0.22 - u) / 0.22, 2);
  return y;
}

/** Slope of the rocker line (dy/dx). */
export function rockerSlope(p: ShapeParams, u: number): number {
  const e = 0.002;
  const a = Math.max(0, u - e);
  const b = Math.min(1, u + e);
  return (rocker(p, b) - rocker(p, a)) / ((b - a) * p.L);
}

/** The deck's centre line height at u (bottom line + thickness). */
export function deckY(p: ShapeParams, u: number): number {
  return rocker(p, u) + thickness(p, u);
}

/**
 * The plan shape as an SVG path, nose to the right, in a viewBox of
 * `0 0 width height` (the board fills the width; height follows its aspect).
 */
export function outlinePath(p: ShapeParams, width: number, steps = 96): { d: string; height: number } {
  const scale = width / p.L;
  const height = p.W * scale;
  const cy = height / 2;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    // denser at both ends, where the curves are
    const u = 0.5 - 0.5 * Math.cos((Math.PI * i) / steps);
    const x = (u * p.L * scale).toFixed(2);
    const h = halfWidth(p, u) * scale;
    top.push(`${x},${(cy - h).toFixed(2)}`);
    bottom.push(`${x},${(cy + h).toFixed(2)}`);
  }
  bottom.reverse();
  return { d: `M${top.join("L")}L${bottom.join("L")}Z`, height };
}
