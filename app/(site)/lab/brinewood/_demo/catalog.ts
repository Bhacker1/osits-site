/**
 * The Brinewood catalogue: models, options, prices, lead times and build
 * codes. FICTIONAL: the workshop, its boards and every number here were
 * invented for the demo. Plain data + pure functions, so the 3D scene, the
 * option panel, the cart and the build sheet all read one source.
 */
import type { ShapeParams } from "./shape";

/* ------------------------------------------------------------- models */

export type ModelId = "cruiser" | "tourer" | "surf";

export type Model = {
  id: ModelId;
  code: string;
  name: string;
  length: string;
  width: string;
  thick: string;
  volumeL: number;
  weightLb: number;
  base: number;
  shapeLine: string;
  forWhat: string;
  shape: ShapeParams;
};

export const MODELS: Record<ModelId, Model> = {
  cruiser: {
    id: "cruiser",
    code: "CR106",
    name: "Cruiser",
    length: "10′6″",
    width: "32″",
    thick: "4½″",
    volumeL: 185,
    weightLb: 26,
    base: 2450,
    shapeLine: "Round nose, square tail",
    forWhat: "Flat water, coves and slow mornings. Wide enough for a dog on the nose.",
    shape: {
      L: 3.2, W: 0.813, T: 0.114, wp: 0.5,
      noseP: 2.4, noseQ: 0.5, tailW: 0.5, tailP: 2.2, tailQ: 0.6,
      rockN: 0.12, rockT: 0.03, dome: 0.012, apex: 0.36,
      padU0: 0.19, padU1: 0.6, engraveU: 0.094, finU: 0.04, sideFinU: 0.11, leashU: 0.022, handleU: 0.5,
    },
  },
  tourer: {
    id: "tourer",
    code: "TR126",
    name: "Tourer",
    length: "12′6″",
    width: "28″",
    thick: "6″",
    volumeL: 240,
    weightLb: 29,
    base: 2890,
    shapeLine: "Pointed nose, square tail",
    forWhat: "Open water and long days. It holds a straight line and keeps its speed.",
    shape: {
      L: 3.81, W: 0.711, T: 0.152, wp: 0.43,
      noseP: 1.35, noseQ: 1.1, tailW: 0.38, tailP: 2.0, tailQ: 0.62,
      rockN: 0.1, rockT: 0.02, dome: 0.016, apex: 0.4,
      padU0: 0.17, padU1: 0.55, engraveU: 0.08, finU: 0.034, sideFinU: 0.095, leashU: 0.018, handleU: 0.47,
    },
  },
  surf: {
    id: "surf",
    code: "SF92",
    name: "Surf",
    length: "9′2″",
    width: "30″",
    thick: "4¼″",
    volumeL: 128,
    weightLb: 22,
    base: 2290,
    shapeLine: "Round nose, pintail",
    forWhat: "Small waves. More rocker, and a pintail that turns from the rail.",
    shape: {
      L: 2.794, W: 0.762, T: 0.108, wp: 0.54,
      noseP: 2.2, noseQ: 0.6, tailW: 0.035, tailP: 1.7, tailQ: 1.15,
      rockN: 0.16, rockT: 0.07, dome: 0.01, apex: 0.33,
      padU0: 0.21, padU1: 0.62, engraveU: 0.13, finU: 0.06, sideFinU: 0.14, leashU: 0.03, handleU: 0.52,
    },
  },
};

export const MODEL_IDS: ModelId[] = ["cruiser", "tourer", "surf"];

/* -------------------------------------------------------------- woods */

export type WoodId = "paulownia" | "cedar" | "ash" | "walnut";

/** How the wood is drawn (procedural grain): colours are sRGB. */
export type WoodLook = {
  light: string;
  dark: string;
  /** Strip (or veneer panel) width in metres; strips get their own tone. */
  strip: number;
  stripVar: number;
  contrast: number;
  /** 0 = straight grain, 1 = bold flat-sawn arches. */
  cathedral: number;
  /** Growth rings per metre across the grain. */
  rings: number;
  /** Veneer panels mirrored about the centre line. */
  book: boolean;
  seed: number;
};

export type Wood = { id: WoodId; code: string; name: string; note: string; delta: number; look: WoodLook; inlay: WoodId };

export const WOODS: Record<WoodId, Wood> = {
  paulownia: {
    id: "paulownia",
    code: "PAU",
    name: "Paulownia",
    note: "Pale and very light",
    delta: 0,
    inlay: "walnut",
    look: { light: "#E9D5B1", dark: "#C9A57A", strip: 0.105, stripVar: 0.07, contrast: 0.42, cathedral: 0.55, rings: 70, book: true, seed: 3 },
  },
  cedar: {
    id: "cedar",
    code: "CED",
    name: "Western red cedar",
    note: "Strips that run from honey to deep red",
    delta: 180,
    inlay: "ash",
    look: { light: "#DDA36A", dark: "#86411F", strip: 0.019, stripVar: 0.34, contrast: 0.6, cathedral: 0.3, rings: 120, book: false, seed: 11 },
  },
  ash: {
    id: "ash",
    code: "ASH",
    name: "Ash",
    note: "Pale, with bold cathedral grain",
    delta: 240,
    inlay: "walnut",
    look: { light: "#ECDFC5", dark: "#8E6C45", strip: 0.135, stripVar: 0.05, contrast: 0.95, cathedral: 1, rings: 48, book: true, seed: 7 },
  },
  walnut: {
    id: "walnut",
    code: "WAL",
    name: "Black walnut",
    note: "Dark, dense and warm",
    delta: 420,
    inlay: "ash",
    look: { light: "#7E5A3C", dark: "#3A2416", strip: 0.12, stripVar: 0.08, contrast: 0.6, cathedral: 0.75, rings: 120, book: true, seed: 5 },
  },
};

export const WOOD_IDS: WoodId[] = ["paulownia", "cedar", "ash", "walnut"];

/** A CSS background that suggests the wood in a small swatch. */
export function woodSwatch(id: WoodId): string {
  const { light, dark } = WOODS[id].look;
  if (id === "cedar") {
    return `repeating-linear-gradient(90deg, ${light} 0 7px, #b8784a 7px 13px, ${dark} 13px 18px, #c98e5a 18px 25px)`;
  }
  return `repeating-radial-gradient(ellipse 140% 60% at 50% 120%, ${light} 0 5px, ${dark} 6px 7px, ${light} 8px 12px)`;
}

/* ------------------------------------------------------------ options */

export type InlayCount = 0 | 1 | 2;
export const INLAYS: { count: InlayCount; code: string; name: string; delta: number }[] = [
  { count: 0, code: "I0", name: "None", delta: 0 },
  { count: 1, code: "I1", name: "Single stripe", delta: 90 },
  { count: 2, code: "I2", name: "Double stripe", delta: 160 },
];

export type RailId = "natural" | "navy" | "red" | "seaglass" | "chalk" | "tar";
export type Rail = { id: RailId; code: string; name: string; color: string | null; delta: number };
export const RAILS: Rail[] = [
  { id: "natural", code: "NAT", name: "Natural wood", color: null, delta: 0 },
  { id: "navy", code: "NVY", name: "Harbor navy", color: "#1F2E44", delta: 120 },
  { id: "red", code: "RED", name: "Buoy red", color: "#9E3328", delta: 120 },
  { id: "seaglass", code: "SEA", name: "Sea glass", color: "#9CC3B4", delta: 120 },
  { id: "chalk", code: "CHK", name: "Chalk", color: "#E7E2D7", delta: 120 },
  { id: "tar", code: "TAR", name: "Tar black", color: "#1A1B1C", delta: 120 },
];

export type PadId = "cork" | "sand" | "slate" | "moss" | "black";
export type Pad = { id: PadId; code: string; name: string; material: "cork" | "eva"; color: string; delta: number };
export const PADS: Pad[] = [
  { id: "cork", code: "CRK", name: "Cork", material: "cork", color: "#B98A5B", delta: 60 },
  { id: "sand", code: "SND", name: "Sand", material: "eva", color: "#CDBA98", delta: 0 },
  { id: "slate", code: "SLT", name: "Slate", material: "eva", color: "#5B6268", delta: 0 },
  { id: "moss", code: "MOS", name: "Moss", material: "eva", color: "#69745A", delta: 0 },
  { id: "black", code: "BLK", name: "Black", material: "eva", color: "#232526", delta: 0 },
];

export type FinSetup = "single" | "thruster";
export type FinMat = "wood" | "carbon";
export const FIN_SETUPS: { id: FinSetup; name: string; detail: string }[] = [
  { id: "single", name: "Single 9″", detail: "One centre fin. Tracks straight." },
  { id: "thruster", name: "2+1", detail: "A centre fin and two side bites. Turns sooner." },
];
export const FIN_MATS: { id: FinMat; name: string }[] = [
  { id: "wood", name: "Laminated wood" },
  { id: "carbon", name: "Carbon" },
];
export function finDelta(setup: FinSetup, mat: FinMat): number {
  if (setup === "single") return mat === "carbon" ? 85 : 0;
  return mat === "carbon" ? 295 : 140;
}

export const ENGRAVING_MAX = 16;
export const ENGRAVING_PRICE = 45;
/** Characters the engraving font and the laser both handle. */
const ENGRAVING_ALLOWED = /[A-Za-z0-9 .,'’&!?\-/#+:]/;

export function sanitizeEngraving(raw: string): { text: string; dropped: boolean } {
  let dropped = false;
  let text = "";
  for (const ch of raw.replace(/\s+/g, " ")) {
    if (ENGRAVING_ALLOWED.test(ch)) text += ch;
    else dropped = true;
  }
  if (text.length > ENGRAVING_MAX) {
    text = text.slice(0, ENGRAVING_MAX);
    dropped = true;
  }
  return { text, dropped };
}

/* -------------------------------------------------------------- build */

export type Build = {
  model: ModelId;
  wood: WoodId;
  inlay: InlayCount;
  rail: RailId;
  pad: PadId;
  fins: FinSetup;
  finMat: FinMat;
  engraving: string;
};

export const DEFAULT_BUILD: Build = {
  model: "cruiser",
  wood: "cedar",
  inlay: 1,
  rail: "natural",
  pad: "cork",
  fins: "single",
  finMat: "wood",
  engraving: "",
};

export const railById = (id: RailId) => RAILS.find((r) => r.id === id) ?? RAILS[0]!;
export const padById = (id: PadId) => PADS.find((p) => p.id === id) ?? PADS[0]!;

export type PriceLine = { label: string; amount: number };

export function priceLines(b: Build): PriceLine[] {
  const m = MODELS[b.model];
  const lines: PriceLine[] = [
    { label: `${m.name} ${m.length}`, amount: m.base },
    { label: WOODS[b.wood].name, amount: WOODS[b.wood].delta },
    { label: `Inlay: ${INLAYS[b.inlay]!.name.toLowerCase()}`, amount: INLAYS[b.inlay]!.delta },
    { label: `Rails: ${railById(b.rail).name.toLowerCase()}`, amount: railById(b.rail).delta },
    { label: `${padById(b.pad).name} traction pad`, amount: padById(b.pad).delta },
    { label: `Fins: ${finName(b)}`, amount: finDelta(b.fins, b.finMat) },
  ];
  if (b.engraving) lines.push({ label: "Engraving", amount: ENGRAVING_PRICE });
  return lines;
}

export function price(b: Build): number {
  return priceLines(b).reduce((sum, l) => sum + l.amount, 0);
}

export function leadWeeks(b: Build): number {
  return b.wood === "walnut" || b.inlay === 2 ? 4 : 3;
}

export function leadLine(b: Build): string {
  const w = leadWeeks(b);
  return `Built to order in about ${w === 3 ? "three" : "four"} weeks`;
}

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export function finName(b: Build): string {
  const setup = FIN_SETUPS.find((f) => f.id === b.fins)!.name;
  return `${setup}, ${b.finMat === "carbon" ? "carbon" : "wood"}`;
}

export function inlayName(b: Build): string {
  if (b.inlay === 0) return "No inlay";
  return `${INLAYS[b.inlay]!.name}, ${WOODS[WOODS[b.wood].inlay].name.toLowerCase()}`;
}

/** One line, e.g. "Cruiser 10′6″ in western red cedar". */
export function buildTitle(b: Build): string {
  const m = MODELS[b.model];
  return `${m.name} ${m.length} in ${WOODS[b.wood].name.toLowerCase()}`;
}

export function specRows(b: Build): { label: string; value: string }[] {
  const m = MODELS[b.model];
  return [
    { label: "Model", value: `${m.name}, ${m.shapeLine.toLowerCase()}` },
    { label: "Size", value: `${m.length} × ${m.width} × ${m.thick}` },
    { label: "Deck", value: WOODS[b.wood].name },
    { label: "Inlay", value: inlayName(b) },
    { label: "Rails", value: railById(b.rail).color ? `${railById(b.rail).name} paint` : "Natural wood" },
    { label: "Traction pad", value: padById(b.pad).material === "cork" ? "Cork" : `${padById(b.pad).name} EVA` },
    { label: "Fins", value: finName(b) },
    { label: "Engraving", value: b.engraving ? `“${b.engraving}”` : "None" },
  ];
}

/** A sentence for screen readers describing the board in the 3D view. */
export function buildSentence(b: Build): string {
  const rows = specRows(b);
  const get = (label: string) => rows.find((r) => r.label === label)?.value ?? "";
  const engraving = b.engraving ? `, engraved “${b.engraving}” near the tail` : "";
  return `${buildTitle(b)}: ${get("Inlay").toLowerCase()}, ${get("Rails").toLowerCase()} rails, ${get("Traction pad").toLowerCase()} traction pad, ${get("Fins").toLowerCase()} fins${engraving}.`;
}

/* --------------------------------------------------------- build code */

function toB64Url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string): string | null {
  try {
    let b = s.replace(/-/g, "+").replace(/_/g, "/");
    while (b.length % 4) b += "=";
    const bin = atob(b);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** e.g. BW-CR106-CED-I1-RNAT-PCRK-F1W, plus -E<engraving> when there is one. */
export function buildCode(b: Build): string {
  const parts = [
    "BW",
    MODELS[b.model].code,
    WOODS[b.wood].code,
    INLAYS[b.inlay]!.code,
    `R${railById(b.rail).code}`,
    `P${padById(b.pad).code}`,
    `F${b.fins === "single" ? 1 : 3}${b.finMat === "wood" ? "W" : "C"}`,
  ];
  if (b.engraving) parts.push(`E${toB64Url(b.engraving)}`);
  return parts.join("-");
}

const CODE_RE = /^BW-([A-Z0-9]+)-([A-Z]{3})-I([012])-R([A-Z]{3})-P([A-Z]{3})-F([13])([WC])(?:-E([A-Za-z0-9_-]{1,40}))?$/;

/** Reads a build code back. Returns null for anything that isn't one. */
export function parseBuildCode(raw: string): Build | null {
  const trimmed = raw.trim().replace(/\s+/g, "");
  // Upper-case everything except the engraving, which is case-sensitive.
  const at = trimmed.search(/-E/i);
  const head = (at >= 0 ? trimmed.slice(0, at) : trimmed).toUpperCase();
  const tail = at >= 0 ? `-E${trimmed.slice(at + 2)}` : "";
  const m = CODE_RE.exec(head + tail);
  if (!m) return null;
  const [, modelCode, woodCode, inlay, railCode, padCode, finCount, finMat, engraved] = m;
  const model = MODEL_IDS.find((id) => MODELS[id].code === modelCode);
  const wood = WOOD_IDS.find((id) => WOODS[id].code === woodCode);
  const rail = RAILS.find((r) => r.code === railCode);
  const pad = PADS.find((p) => p.code === padCode);
  if (!model || !wood || !rail || !pad) return null;
  let engraving = "";
  if (engraved) {
    const decoded = fromB64Url(engraved);
    if (decoded === null) return null;
    const clean = sanitizeEngraving(decoded);
    if (clean.dropped) return null;
    engraving = clean.text;
  }
  return {
    model,
    wood,
    inlay: Number(inlay) as InlayCount,
    rail: rail.id,
    pad: pad.id,
    fins: finCount === "1" ? "single" : "thruster",
    finMat: finMat === "W" ? "wood" : "carbon",
    engraving,
  };
}

/* ----------------------------------------------------------- delivery */

/** Boards travel by freight in a padded crate (fictional rate). */
export const SHIPPING = 295;
