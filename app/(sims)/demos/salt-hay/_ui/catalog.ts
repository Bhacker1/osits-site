/**
 * Salt Hay Oyster Co.: the fixed facts of the farm (products, prices,
 * dock hours, pickup windows) and small pure helpers. No "use client":
 * server pages, client islands and state.ts all read from here.
 */

export const BASE = "/demos/salt-hay";

export const PHONE = "(860) 555-0142";
export const PHONE_HREF = "tel:+18605550142";
export const EMAIL = "dock@salt-hay.example";
export const STREET = "14 Ferry Slip Road";
export const TOWN = "Port Wren, Connecticut";

/** Flat fee for shore delivery, in cents. */
export const DELIVERY_FEE = 1200;
/** Orders each pickup window can take. */
export const WINDOW_CAPACITY = 8;
export const DELIVERY_HOURS = "1:00 – 5:00 pm";

export type VarietyId = "petites" | "selects" | "deep" | "smoked";
export type ExtraId = "knife" | "mignonette";
export type ProductId = VarietyId | ExtraId;
export type UnitId = "dozen" | "bag" | "each";

export type Unit = {
  id: UnitId;
  /** On the unit chooser: "Dozen", "Bag of 50". */
  label: string;
  cents: number;
  /** Dozens it takes out of tonight's count (0 for extras). */
  dozens: number;
  /** Oysters it holds, for the harvest sheet. */
  pieces: number;
  one: string;
  many: string;
  /** Whether the product name follows the unit word: "2 dozen Wren Petites". */
  named: boolean;
};

export type Variety = {
  id: VarietyId;
  name: string;
  size: string;
  blurb: string;
  notes: { brine: number; sweet: number; mineral: number };
  units: [Unit, Unit];
};

export type Extra = { id: ExtraId; name: string; blurb: string; unit: Unit };

const dozen = (cents: number): Unit => ({
  id: "dozen",
  label: "Dozen",
  cents,
  dozens: 1,
  pieces: 12,
  one: "dozen",
  many: "dozen",
  named: true,
});
const bag = (cents: number): Unit => ({
  id: "bag",
  label: "Bag of 50",
  cents,
  dozens: 4,
  pieces: 50,
  one: "bag of 50",
  many: "bags of 50",
  named: true,
});

export const VARIETIES: Variety[] = [
  {
    id: "petites",
    name: "Wren Petites",
    size: "About 3 inches, slim shell",
    blurb: "Small, bright and very salty, with a clean cucumber finish. The easy one to start with, and quick to shuck.",
    notes: { brine: 5, sweet: 2, mineral: 2 },
    units: [dozen(1800), bag(6600)],
  },
  {
    id: "selects",
    name: "Flats Selects",
    size: "3 to 3½ inches",
    blurb: "Grown on the open flats and tumbled often, so the cups are full and the meat is firm. Briny first, then a buttery middle.",
    notes: { brine: 3, sweet: 4, mineral: 3 },
    units: [dozen(2100), bag(7800)],
  },
  {
    id: "deep",
    name: "Channel Deep Cups",
    size: "3½ to 4 inches, deep cup",
    blurb: "From the bags along the channel edge, where the water runs faster. Deep cups, a stony finish, and big enough for the grill.",
    notes: { brine: 3, sweet: 3, mineral: 5 },
    units: [dozen(2600), bag(9600)],
  },
  {
    id: "smoked",
    name: "Marsh Smoked",
    size: "Shucked Selects, a dozen to a jar",
    blurb: "Hot-smoked over oak in small batches and packed in sunflower oil with bay and black pepper. Keep the jar in the fridge.",
    notes: { brine: 2, sweet: 3, mineral: 2 },
    units: [
      { id: "dozen", label: "Jar of 12", cents: 1900, dozens: 1, pieces: 12, one: "jar", many: "jars", named: true },
      { id: "bag", label: "Case of 4 jars", cents: 7000, dozens: 4, pieces: 48, one: "case", many: "cases", named: true },
    ],
  },
];

export const EXTRAS: Extra[] = [
  {
    id: "knife",
    name: "Shucking knife",
    blurb: "A short, stiff blade with a beech handle. The same knife we use on the dock.",
    unit: { id: "each", label: "Each", cents: 2400, dozens: 0, pieces: 0, one: "shucking knife", many: "shucking knives", named: false },
  },
  {
    id: "mignonette",
    name: "Mignonette",
    blurb: "Shallot, red wine vinegar and cracked pepper, made each week. An 8 oz jar keeps two weeks in the fridge.",
    unit: { id: "each", label: "Jar", cents: 900, dozens: 0, pieces: 0, one: "jar of mignonette", many: "jars of mignonette", named: false },
  },
];

export const NOTE_LABELS = [
  ["brine", "Brine"],
  ["sweet", "Sweetness"],
  ["mineral", "Mineral"],
] as const;

export function isVariety(id: ProductId): id is VarietyId {
  return VARIETIES.some((v) => v.id === id);
}

export function variety(id: VarietyId): Variety {
  return VARIETIES.find((v) => v.id === id) ?? VARIETIES[0]!;
}

export function productName(id: ProductId): string {
  return isVariety(id) ? variety(id).name : (EXTRAS.find((e) => e.id === id)?.name ?? id);
}

export function unitOf(id: ProductId, unit: UnitId): Unit {
  if (isVariety(id)) {
    const v = variety(id);
    return v.units.find((u) => u.id === unit) ?? v.units[0];
  }
  return EXTRAS.find((e) => e.id === id)!.unit;
}

export type Line = { id: ProductId; unit: UnitId; qty: number };

export function lineCents(line: Line): number {
  return unitOf(line.id, line.unit).cents * line.qty;
}

export function lineDozens(line: Line): number {
  return unitOf(line.id, line.unit).dozens * line.qty;
}

/** "2 dozen Wren Petites", "1 bag of 50 Flats Selects", "1 shucking knife". */
export function describeLine(line: Line): string {
  const u = unitOf(line.id, line.unit);
  const word = line.qty === 1 ? u.one : u.many;
  return `${line.qty} ${word}${u.named ? ` ${productName(line.id)}` : ""}`;
}

/* ------------------------------------------------------------ schedule */

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** We pull Tuesday to Saturday; the dock is closed Sunday and Monday. */
export const HARVEST_WEEKDAYS = [2, 3, 4, 5, 6];

export type DayHours = { day: number; hours: string | null; note: string; windows: [string, string] | null };

const WEEKDAY_WINDOWS: [string, string] = ["11:00 am – 1:00 pm", "4:00 – 6:00 pm"];
const SATURDAY_WINDOWS: [string, string] = ["9:00 – 11:00 am", "12:00 – 2:00 pm"];

/** Monday first, the way the dock sign reads. */
export const DOCK_HOURS: DayHours[] = [
  { day: 1, hours: null, note: "Gear and grading day", windows: null },
  { day: 2, hours: "11:00 am – 6:00 pm", note: "Pickup windows 11–1 and 4–6", windows: WEEKDAY_WINDOWS },
  { day: 3, hours: "11:00 am – 6:00 pm", note: "Pickup windows 11–1 and 4–6", windows: WEEKDAY_WINDOWS },
  { day: 4, hours: "11:00 am – 6:00 pm", note: "Pickup windows 11–1 and 4–6", windows: WEEKDAY_WINDOWS },
  { day: 5, hours: "11:00 am – 6:00 pm", note: "Pickup windows 11–1 and 4–6", windows: WEEKDAY_WINDOWS },
  { day: 6, hours: "9:00 am – 2:00 pm", note: "Pickup windows 9–11 and 12–2", windows: SATURDAY_WINDOWS },
  { day: 0, hours: null, note: "Rest day", windows: null },
];

export function windowsFor(weekday: number | null): [string, string] {
  return weekday === 6 ? SATURDAY_WINDOWS : WEEKDAY_WINDOWS;
}

/** The next `count` harvest days after `now`. Orders close at 8 pm for the next morning. */
export function harvestDates(now: Date, count = 4): Date[] {
  const out: Date[] = [];
  let offset = now.getHours() >= 20 ? 2 : 1;
  while (out.length < count && offset < 21) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12);
    if (HARVEST_WEEKDAYS.includes(d.getDay())) out.push(d);
    offset += 1;
  }
  return out;
}

/* --------------------------------------------------------- farm share */

export const SHARE_PRICES: Record<2 | 4, number> = { 2: 3800, 4: 7200 };
export const SHARE_DAYS = [2, 3, 4, 5, 6];

/** 4800 → "$48.00"; with trim, "$48". Same as the kit's money(), usable on the server. */
export function price(cents: number, trim = false): string {
  const dollars = cents / 100;
  return `$${dollars.toLocaleString("en-US", {
    minimumFractionDigits: trim && Number.isInteger(dollars) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
