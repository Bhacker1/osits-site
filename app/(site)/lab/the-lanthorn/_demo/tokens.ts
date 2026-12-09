/**
 * The Lanthorn: a FICTIONAL inn (concept demo). Everything in this file was
 * invented for the demo (see content/work.ts → the-lanthorn.disclaimer):
 * the inn, its rooms, rates, phone number and address. Plain data, so the
 * demo's UI and its 3D scene read one source.
 */
import type { CSSProperties } from "react";

/**
 * Palette: limewashed linen, lamp-black ink, brass and a deep marsh green.
 * WCAG contrast (relative luminance, measured):
 *   ink       on paper 15.2 · paperDeep 13.5 · surface 16.6
 *   inkSoft   on paper 8.26 · paperDeep 7.34 · surface 9.00
 *   inkMute   on paper 5.25 · paperDeep 4.67 · surface 5.73
 *   ember     on paper 5.50 · surface 6.00 (accent text) · ivory on ember 5.60
 *   ivory     on night 16.5 · marsh 13.1 · ink 15.5
 *   ivoryMute on night 11.0 · marsh 8.79
 *   brassLit  on night 8.96 · marsh 7.14 (labels on dark)
 *   edge      on surface 3.45 · paper 3.17 (control boundaries, ≥ 3:1)
 */
export const C = {
  paper: "#f2ede4",
  paperDeep: "#e7e0d4",
  surface: "#faf7f1",
  ink: "#1a1814",
  inkSoft: "#4a443b",
  inkMute: "#686155",
  line: "rgba(26, 24, 20, 0.14)",
  edge: "#8c8478",
  night: "#12110e",
  marsh: "#1d2924",
  ivory: "#f4efe6",
  ivoryMute: "#cdc5b6",
  brass: "#b08a52",
  brassLit: "#d2ad72",
  ember: "#9a4622",
} as const;

export const PALETTE_VARS = {
  "--ln-paper": C.paper,
  "--ln-paper-deep": C.paperDeep,
  "--ln-surface": C.surface,
  "--ln-ink": C.ink,
  "--ln-ink-soft": C.inkSoft,
  "--ln-ink-mute": C.inkMute,
  "--ln-line": C.line,
  "--ln-edge": C.edge,
  "--ln-night": C.night,
  "--ln-marsh": C.marsh,
  "--ln-ivory": C.ivory,
  "--ln-ivory-mute": C.ivoryMute,
  "--ln-brass": C.brass,
  "--ln-brass-lit": C.brassLit,
  "--ln-ember": C.ember,
  // Focus ring inside the demo: ink on paper (16:1); sections on dark override it.
  "--focus": C.ink,
} as CSSProperties;

export const INN = {
  name: "The Lanthorn",
  wordmark: "The Lanthorn",
  place: "Old Saybrook, Connecticut",
  tagline: "A small inn where the river meets the Sound.",
  // 555-01xx: the range reserved for fiction (same format as the Tidemark demo).
  phoneDisplay: "(860) 555-0163",
  phoneTel: "+18605550163",
  email: "stay@the-lanthorn.example",
  domain: "the-lanthorn.example",
  address: "By the breakwater, Old Saybrook (fictional)",
  checkIn: "3 pm",
  checkOut: "11 am",
} as const;

export type RoomId = "keeper" | "lamp" | "garden" | "loft";

export type PanelStyle = "raised" | "board" | "shiplap" | "tall";
export type BedStyle = "fourPoster" | "upholstered" | "iron" | "platform";
export type ChairStyle = "wingback" | "slipper" | "cane";
export type WindowLayout = "seat" | "twin" | "doors" | "vault";
export type RugKind = "kilim" | "stripe" | "border" | "medallion";

export type RoomLook = {
  /** Upper wall (limewash/plaster). */
  wall: string;
  /** Wainscot or full-height paneling. */
  panel: string;
  panelStyle: PanelStyle;
  /** Ceiling, crown and window trim. */
  trim: string;
  /** Furniture wood. */
  wood: string;
  duvet: string;
  sheet: string;
  throw: string;
  cushionA: string;
  cushionB: string;
  headboard: string;
  chair: string;
  curtain: string;
  rug: { kind: RugKind; field: string; ink: string; accent: string };
  bed: BedStyle;
  chairStyle: ChairStyle;
  windows: WindowLayout;
  /** Ceiling height in metres (the vault is the Loft's). */
  ceiling: number;
};

export type Room = {
  id: RoomId;
  name: string;
  /** The one-line descriptor, e.g. "River view, king". */
  short: string;
  bed: string;
  sleeps: number;
  sqft: number;
  rate: { weekday: number; weekend: number };
  blurb: string;
  look: RoomLook;
};

export const ROOMS: Room[] = [
  {
    id: "keeper",
    name: "The Keeper’s Room",
    short: "River view, king",
    bed: "King four-poster",
    sleeps: 2,
    sqft: 370,
    rate: { weekday: 395, weekend: 465 },
    blurb: "The deep window seat looks straight down the river to the breakwater light. Green paneling, a walnut four-poster, a balcony.",
    look: {
      wall: "#e6dfd1",
      panel: "#2f3d35",
      panelStyle: "raised",
      trim: "#efe9de",
      wood: "#4a3324",
      duvet: "#e9e3d6",
      sheet: "#f4f0e8",
      throw: "#9b4a2a",
      cushionA: "#2e3f5c",
      cushionB: "#c9b38a",
      headboard: "#4a3324",
      chair: "#7a4a2c",
      curtain: "#ece5d6",
      rug: { kind: "kilim", field: "#8e3b2c", ink: "#2d2a3a", accent: "#d9c49a" },
      bed: "fourPoster",
      chairStyle: "wingback",
      windows: "seat",
      ceiling: 3,
    },
  },
  {
    id: "lamp",
    name: "The Lamp Room",
    short: "Two tall windows, queen",
    bed: "Queen",
    sleeps: 2,
    sqft: 290,
    rate: { weekday: 325, weekend: 385 },
    blurb: "Two tall windows and a writing desk, ochre limewash and cream board-and-batten. The evening light reaches the far wall.",
    look: {
      wall: "#d6bd8c",
      panel: "#ece3cf",
      panelStyle: "board",
      trim: "#f1ebdf",
      wood: "#6b4a2e",
      duvet: "#f3efe7",
      sheet: "#f6f3ec",
      throw: "#b9852f",
      cushionA: "#5d6b3c",
      cushionB: "#e2d2ae",
      headboard: "#b8892f",
      chair: "#6a7346",
      curtain: "#f2ecdf",
      rug: { kind: "stripe", field: "#d9ccb1", ink: "#6b5a43", accent: "#a1662f" },
      bed: "upholstered",
      chairStyle: "slipper",
      windows: "twin",
      ceiling: 3,
    },
  },
  {
    id: "garden",
    name: "The Garden Room",
    short: "French doors, planted balcony, queen",
    bed: "Queen",
    sleeps: 2,
    sqft: 310,
    rate: { weekday: 345, weekend: 405 },
    blurb: "Wide French doors open onto a balcony of lavender and grasses. Sage walls, white shiplap, an old iron bed.",
    look: {
      wall: "#b7bea6",
      panel: "#efebe2",
      panelStyle: "shiplap",
      trim: "#f2eee6",
      wood: "#8a6a48",
      duvet: "#f2efe8",
      sheet: "#f7f5ef",
      throw: "#b0613d",
      cushionA: "#7d8a6a",
      cushionB: "#e8dcc4",
      headboard: "#1e1e1c",
      chair: "#b48d5c",
      curtain: "#f1eee6",
      rug: { kind: "border", field: "#cdbd9c", ink: "#4f5a44", accent: "#b0613d" },
      bed: "iron",
      chairStyle: "cane",
      windows: "doors",
      ceiling: 3,
    },
  },
  {
    id: "loft",
    name: "The Loft Suite",
    short: "Two levels under the gable, sleeps four",
    bed: "King, plus two singles in the loft",
    sleeps: 4,
    sqft: 520,
    rate: { weekday: 520, weekend: 610 },
    blurb: "A vaulted room under the front gable with a round window, a sleeping loft up a ladder, and walnut paneling to the rafters.",
    look: {
      wall: "#ebe6dc",
      panel: "#5b4130",
      panelStyle: "tall",
      trim: "#efe9df",
      wood: "#3c2a1f",
      duvet: "#d9d3c8",
      sheet: "#f1ede6",
      throw: "#2d3a52",
      cushionA: "#a5532f",
      cushionB: "#d8cbb3",
      headboard: "#3c2a1f",
      chair: "#2f3b55",
      curtain: "#e7e1d6",
      rug: { kind: "medallion", field: "#2b3550", ink: "#c9a76a", accent: "#8e3b2c" },
      bed: "platform",
      chairStyle: "wingback",
      windows: "vault",
      ceiling: 4.85,
    },
  },
];

export function roomById(id: RoomId): Room {
  return ROOMS.find((r) => r.id === id) ?? ROOMS[0]!;
}

export type ChapterId = "arrive" | "rooms" | "view" | "balcony" | "house";

/** In-demo sections the nav, the footer and the stage's "Things to try" can reach. */
export type SectionId = "top" | ChapterId | "light" | "about" | "book" | "directions";

export const NAV_LINKS: { id: SectionId; label: string }[] = [
  { id: "rooms", label: "Rooms" },
  { id: "about", label: "The house" },
  { id: "directions", label: "Getting here" },
];

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
