/**
 * The Tidemark — a FICTIONAL restaurant. Everything in this file is invented
 * for the concept demo (see content/work.ts → the-tidemark.disclaimer).
 * It is plain data, so the server-rendered poster and the client demo share
 * one source for the restaurant's identity and palette.
 */
import type { CSSProperties } from "react";

/**
 * Palette: warm hospitality cream and deep coastal navy.
 * WCAG contrast, measured (relative luminance):
 *   ink      on bg 15.96 · bgSoft 14.6 · surface 17.0
 *   inkSub   on bg 6.69  · bgSoft 6.16
 *   inkMute  on bg 5.16  · bgSoft 4.75 · surface 5.67   (was #9a907f = 2.68, fixed)
 *   navy     on bg 10.78 · bgSoft 9.93 · surface 11.84
 *   rust     on bgSoft 4.96 (text badges)
 *   cream    on navy 11.50 · navyDeep 14.08 · rust 5.75
 *   edge     on surface 3.94 · bg 3.59 (control boundaries, ≥ 3:1)
 */
export const C = {
  bg: "#f3ecdc",
  bgSoft: "#ebe3d0",
  surface: "#fbf7eb",
  ink: "#15110d",
  inkSub: "#5a5044",
  inkMute: "#6b6152",
  line: "rgba(21, 17, 13, 0.12)",
  edge: "#847a6a",
  navy: "#143456",
  navyDeep: "#0c1f37",
  rust: "#9c4623",
  cream: "#fbf3e4",
} as const;

/** The palette as CSS custom properties, set once on the demo root. */
export const PALETTE_VARS = {
  "--tm-bg": C.bg,
  "--tm-bg-soft": C.bgSoft,
  "--tm-surface": C.surface,
  "--tm-ink": C.ink,
  "--tm-ink-sub": C.inkSub,
  "--tm-ink-mute": C.inkMute,
  "--tm-line": C.line,
  "--tm-edge": C.edge,
  "--tm-navy": C.navy,
  "--tm-navy-deep": C.navyDeep,
  "--tm-rust": C.rust,
  "--tm-cream": C.cream,
  // Ribbon (32px) + nav (64px): the sticky chrome the hero fills beneath.
  // _lab/stage.module.css uses the same 6rem as the frames' scroll-padding-top.
  "--tm-chrome": "96px",
  // Focus ring inside the demo: navy on cream (10.78:1).
  "--focus": C.navy,
} as CSSProperties;

/** Motion easing shared by the demo's framer-motion transitions. */
export const EASE = [0.32, 0.72, 0, 1] as const;

export const RESTAURANT = {
  name: "The Tidemark",
  initial: "T",
  tagline: "A coastal kitchen on the point.",
  headline: ["Where the Connecticut", "River meets the Sound."],
  intro:
    "A small, considered dining room on the point where the river meets the Sound. Dinner Wednesday through Sunday, with the day’s catch and a view of the light.",
  phoneDisplay: "(860) 555-0142", // 555-01xx: the range reserved for fiction
  phoneTel: "+18605550142",
  address: "On the point, Old Saybrook (fictional)",
  hours: {
    days: "Wednesday to Sunday",
    daysShort: "Wed–Sun",
    time: "5:30 to 10:00 pm",
    timeShort: "5:30–10 pm",
    lastSeating: "Last seating at 9:00",
    closed: "Closed Monday and Tuesday",
  },
  chef: { name: "Wren Calloway", initials: "WC", role: "Chef and owner" },
} as const;

/** Dinner service, in Old Saybrook's time zone. 0 = Sunday. */
export const SERVICE = {
  timeZone: "America/New_York",
  openDays: [0, 3, 4, 5, 6] as readonly number[],
  opensAt: 17 * 60 + 30,
  closesAt: 22 * 60,
} as const;

export type SectionId = "top" | "story" | "menu" | "reserve" | "press" | "visit";

export const NAV_LINKS: { id: SectionId; label: string }[] = [
  { id: "menu", label: "Menu" },
  { id: "reserve", label: "Reserve" },
  { id: "story", label: "Story" },
  { id: "press", label: "Press" },
  { id: "visit", label: "Visit" },
];

export type Dish = {
  name: string;
  desc: string;
  /** Dollars, or null for market price. */
  price: number | null;
  badge?: "Signature" | "Tonight";
};

export const DISHES: Dish[] = [
  {
    name: "Blackfish Crudo",
    desc: "Diver scallop, Meyer lemon, shoreline sorrel, Spanish olive oil.",
    price: 24,
    badge: "Tonight",
  },
  {
    name: "Saybrook Chowder",
    desc: "A bowl and a roll, the way it should be: quahogs, two kinds of potato, very little else.",
    price: 18,
    badge: "Signature",
  },
  {
    name: "Stonington Halibut",
    desc: "Cooked over hearth coals with brown butter, capers, charred lemon and an old-vine olive.",
    price: 42,
  },
  {
    name: "Wednesday Bouillabaisse",
    desc: "Three fish from this morning, saffron, fennel, and sourdough toasted on the wood stove.",
    price: 36,
    badge: "Tonight",
  },
  {
    name: "Lobster Provisions",
    desc: "A two-pound Connecticut lobster with drawn butter and brown bread. Nothing else.",
    price: 54,
  },
  {
    name: "The Chef’s Plate",
    desc: "Today’s catch, however the kitchen feels like cooking it. Trust the kitchen.",
    price: null,
  },
];

/** Sample press, invented for this concept. The outlets do not exist. */
export const SAMPLE_PRESS = [
  { quote: "The most considered American restaurant on the Connecticut coast.", source: "Coastal Quarterly" },
  {
    quote: "The fish are local. The dining room is local. The point of view is local. The result is anything but provincial.",
    source: "Northeast Table",
  },
  { quote: "There is something to be said for not changing.", source: "Shoreline Table" },
  { quote: "A pilgrimage worth making.", source: "Hearth & Tide" },
] as const;

export const TIMES = ["5:30", "6:00", "6:30", "7:00", "7:30", "8:00", "8:30", "9:00"] as const;
export const PARTY = { min: 1, max: 8 } as const;
