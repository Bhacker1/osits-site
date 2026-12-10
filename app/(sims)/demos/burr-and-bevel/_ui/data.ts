/**
 * Burr & Bevel's facts: the price list, the weekly route and the contact
 * details. Everything here is invented (Port Wren is not a real town). Plain
 * data and pure helpers, so server and client components can both use it.
 */

export const BASE = "/demos/burr-and-bevel";
export const PHONE = "(860) 555-0142";
export const PHONE_HREF = "tel:+18605550142";
export const EMAIL = "nora@burr-and-bevel.example";
export const DOMAIN = "burr-and-bevel.example";
export const SHARPENER = "Nora Pell";

/** The meta description of the whole site (layout.tsx), also shown in the owner's link preview. */
export const SITE_DESCRIPTION =
  "Kitchen knives, scissors, garden and workshop tools sharpened in a workshop van, on a weekly route of five stops around Port Wren, Connecticut.";

/* ------------------------------------------------------------ price list */

export type GroupId = "kitchen" | "scissors" | "garden" | "workshop";
export type ItemId =
  | "chef"
  | "paring"
  | "bread"
  | "cleaver"
  | "repair"
  | "scissors"
  | "shears"
  | "pruners"
  | "loppers"
  | "hedge"
  | "mower"
  | "hatchet"
  | "chisel"
  | "plane";

export type Item = {
  id: ItemId;
  group: GroupId;
  /** Full name on the price list. */
  name: string;
  /** Short name for steppers and emails. */
  short: string;
  note: string;
  /** Whole cents. */
  price: number;
  /** Bench time, for the while-you-wait estimate. */
  minutes: number;
  /** Always ready by the end of the stop, never while you wait. */
  endOfStop?: boolean;
};

export const groups: { id: GroupId; name: string; method: string }[] = [
  { id: "kitchen", name: "Kitchen", method: "Water stones, finished on a leather strop." },
  { id: "scissors", name: "Scissors and shears", method: "Honed flat at the original angle, pivot checked." },
  { id: "garden", name: "Garden", method: "On the belt, kept cool, then finished by hand." },
  { id: "workshop", name: "Workshop", method: "Backs flattened, edges honed on stones." },
];

export const items: Item[] = [
  { id: "chef", group: "kitchen", name: "Chef’s knife or santoku", short: "Chef’s knife", note: "Up to 10 inches. Carving and slicing knives too.", price: 1000, minutes: 6 },
  { id: "paring", group: "kitchen", name: "Paring or utility knife", short: "Paring knife", note: "Up to 6 inches. Steak knives count here.", price: 700, minutes: 4 },
  { id: "bread", group: "kitchen", name: "Bread knife", short: "Bread knife", note: "Every serration, one at a time, with a tapered rod.", price: 1200, minutes: 8 },
  { id: "cleaver", group: "kitchen", name: "Cleaver", short: "Cleaver", note: "Heavy bone cleavers and thin vegetable cleavers.", price: 1400, minutes: 8 },
  { id: "repair", group: "kitchen", name: "Broken tip or chipped edge", short: "Tip or chip repair", note: "On top of the knife’s price. Ready by the end of the stop.", price: 500, minutes: 10, endOfStop: true },
  { id: "scissors", group: "scissors", name: "Kitchen or household scissors", short: "Kitchen scissors", note: "Take-apart kitchen shears too.", price: 900, minutes: 5 },
  { id: "shears", group: "scissors", name: "Fabric or sewing shears", short: "Fabric shears", note: "Tested on cloth, never on paper.", price: 1400, minutes: 7 },
  { id: "pruners", group: "garden", name: "Hand pruners", short: "Pruners", note: "Bypass or anvil. Sap cleaned off, pivot oiled.", price: 1200, minutes: 8 },
  { id: "loppers", group: "garden", name: "Loppers", short: "Loppers", note: "Long-handled, bypass or anvil.", price: 1500, minutes: 10 },
  { id: "hedge", group: "garden", name: "Hedge shears", short: "Hedge shears", note: "Hand shears, both blades.", price: 1800, minutes: 12 },
  { id: "mower", group: "garden", name: "Rotary mower blade", short: "Mower blade", note: "Sharpened and balanced. Off the mower, please.", price: 1600, minutes: 14, endOfStop: true },
  { id: "hatchet", group: "workshop", name: "Hatchet or axe", short: "Hatchet", note: "Reshaped on the belt, finished by hand.", price: 1600, minutes: 10 },
  { id: "chisel", group: "workshop", name: "Wood chisel", short: "Chisel", note: "Back flattened, edge honed.", price: 800, minutes: 6 },
  { id: "plane", group: "workshop", name: "Plane iron", short: "Plane iron", note: "Bench and block planes.", price: 1000, minutes: 6 },
];

export const notTaken: { name: string; why: string }[] = [
  { name: "Ceramic knives", why: "They need diamond wheels the van doesn’t carry." },
  { name: "Saw chains and saw blades", why: "Chainsaw chains, hand saws and circular blades go to a saw shop." },
  { name: "Hair-cutting shears", why: "Salon edges are a specialist’s job." },
  { name: "Electric trimmer and clipper blades", why: "Too many small teeth for the bench." },
];

export function itemById(id: ItemId): Item {
  const item = items.find((i) => i.id === id);
  if (!item) throw new Error(`Unknown item "${id}"`);
  return item;
}

export function itemsIn(group: GroupId): Item[] {
  return items.filter((i) => i.group === group);
}

export type Line = { id: ItemId; qty: number };
/** The estimate in progress: item id → quantity. */
export type Estimate = Partial<Record<ItemId, number>>;

export const MAX_QTY = 24;

/** The estimate with one item moved by `delta`, kept between 0 and MAX_QTY. */
export function stepEstimate(estimate: Estimate, id: ItemId, delta: number): Estimate {
  const qty = Math.min(MAX_QTY, Math.max(0, (estimate[id] ?? 0) + delta));
  return { ...estimate, [id]: qty };
}

/** The estimate as lines, in price-list order, leaving out zeros. */
export function toLines(estimate: Estimate): Line[] {
  return items.flatMap((i) => {
    const qty = estimate[i.id] ?? 0;
    return qty > 0 ? [{ id: i.id, qty }] : [];
  });
}

export function countOf(lines: Line[]): number {
  return lines.reduce((n, l) => n + l.qty, 0);
}

export function totalOf(lines: Line[]): number {
  return lines.reduce((sum, l) => sum + itemById(l.id).price * l.qty, 0);
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** Whole dollars when the amount is whole: 1200 → "$12". */
export function dollars(cents: number): string {
  const whole = cents % 100 === 0;
  return `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export const turnaroundPolicy = [
  "Five items or fewer: while you wait, usually 15 to 30 minutes.",
  "Six or more, mower blades and repairs: ready by the end of the stop.",
  "Not collected by the end of the stop: it rides in the van and waits for you at next week’s stop.",
];

/** One plain line for the current list. */
export function turnaround(lines: Line[]): string {
  const count = countOf(lines);
  if (count === 0) return "Add an item to see how long it takes.";
  const endOfStop = count > 5 || lines.some((l) => itemById(l.id).endOfStop);
  if (endOfStop) return "Ready by the end of the stop.";
  const minutes = lines.reduce((m, l) => m + itemById(l.id).minutes * l.qty, 0);
  const rounded = Math.max(10, Math.ceil(minutes / 5) * 5);
  return `While you wait, about ${rounded} minutes.`;
}

/* ------------------------------------------------------------ the route */

export type StopId = "green" | "tallow" | "bramble" | "larch" | "heron";

export type Stop = {
  id: StopId;
  /** 0 = Sunday … 6 = Saturday. */
  day: number;
  dayName: string;
  dayShort: string;
  place: string;
  where: string;
  /** Minutes after midnight, Port Wren time. */
  open: number;
  close: number;
  /** Position on the route drawing, in % of its width and height. */
  pin: { x: number; y: number };
};

export const stops: Stop[] = [
  { id: "green", day: 2, dayName: "Tuesday", dayShort: "Tue", place: "Market Green", where: "By the bandstand, Market Green, Port Wren", open: 600, close: 840, pin: { x: 47, y: 61 } },
  { id: "tallow", day: 3, dayName: "Wednesday", dayShort: "Wed", place: "Tallow Lane Hardware", where: "Back lot, 14 Tallow Lane, Port Wren", open: 540, close: 780, pin: { x: 64, y: 41 } },
  { id: "bramble", day: 4, dayName: "Thursday", dayShort: "Thu", place: "Bramble & Root Garden Center", where: "Front lot, Quarry Road, just north of Port Wren", open: 600, close: 900, pin: { x: 83, y: 16 } },
  { id: "larch", day: 5, dayName: "Friday", dayShort: "Fri", place: "Larch Street Co-op", where: "Side lot, 220 Larch Street, Port Wren", open: 660, close: 960, pin: { x: 31, y: 33 } },
  { id: "heron", day: 6, dayName: "Saturday", dayShort: "Sat", place: "Heron Mill farmers’ market", where: "Mill Road, just west of Port Wren", open: 480, close: 720, pin: { x: 14, y: 63 } },
];

export function stopById(id: StopId): Stop {
  const stop = stops.find((s) => s.id === id);
  if (!stop) throw new Error(`Unknown stop "${id}"`);
  return stop;
}

/** 540 → "9 am", 720 → "noon", 870 → "2:30 pm". */
export function clock(minutes: number): string {
  if (minutes === 720) return "noon";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}

export function hours(stop: Stop): string {
  return `${clock(stop.open)}–${clock(stop.close)}`;
}

/* ------------------------------------------------------ Port Wren's clock */

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Weekday and minutes after midnight in Connecticut (falls back to the device clock). */
export function portWrenTime(date: Date): { day: number; minutes: number } {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hourCycle: "h23",
    }).formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    const day = WEEKDAYS.indexOf(get("weekday"));
    const h = Number(get("hour"));
    const m = Number(get("minute"));
    if (day >= 0 && Number.isFinite(h) && Number.isFinite(m)) return { day, minutes: (h % 24) * 60 + m };
  } catch {
    // No time zone data: use the device's own clock.
  }
  return { day: date.getDay(), minutes: date.getHours() * 60 + date.getMinutes() };
}

/** "Wed 2:14 pm", for when a request arrived. Call in event handlers only. */
export function receivedLabel(date: Date): string {
  const { day, minutes } = portWrenTime(date);
  return `${WEEKDAYS[day]} ${clock(minutes)}`;
}

export function stopOnDay(day: number): Stop | undefined {
  return stops.find((s) => s.day === day);
}

/** The first stop after `day` (wrapping into next week). */
export function nextStopAfter(day: number): Stop {
  for (let i = 1; i <= 7; i++) {
    const stop = stopOnDay((day + i) % 7);
    if (stop) return stop;
  }
  return stops[0];
}

export type VanStatus =
  | { kind: "before"; stop: Stop }
  | { kind: "open"; stop: Stop }
  | { kind: "after"; stop: Stop; next: Stop }
  | { kind: "off"; stop: null; next: Stop };

export function vanStatus(date: Date): VanStatus {
  const { day, minutes } = portWrenTime(date);
  const stop = stopOnDay(day);
  if (stop && minutes < stop.open) return { kind: "before", stop };
  if (stop && minutes < stop.close) return { kind: "open", stop };
  const next = nextStopAfter(day);
  return stop ? { kind: "after", stop, next } : { kind: "off", stop: null, next };
}

/** A name as a web address: "Joe's Knives" → "joes-knives.example". */
export function domainFor(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  // Long names are cut at a word, not mid-word: "…-garden-tool.example".
  const cut = slug.length > 40 ? slug.slice(0, 41).replace(/-[^-]*$/, "") : slug;
  return `${cut || "your-business"}.example`;
}
