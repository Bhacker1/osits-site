import type { Booking, Circuit, ClassId, Counts, PassType, Rate, Session, State, Waiver } from "../state";

/** Full path of the customer side, for server components (client ones use useSimInfo().base). */
export const BASE = "/demos/slack-tide";

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
/** Display order: the week starts on Monday at the gym. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0] as const;

/** Opening hours by weekday, minutes after midnight. */
export const HOURS: ReadonlyArray<{ open: number; close: number }> = [
  { open: 540, close: 1140 }, // Sun 9 am to 7 pm
  { open: 390, close: 1320 }, // Mon
  { open: 390, close: 1320 },
  { open: 390, close: 1320 },
  { open: 390, close: 1320 },
  { open: 390, close: 1320 }, // Fri
  { open: 480, close: 1200 }, // Sat 8 am to 8 pm
];

export const ADDRESS = { street: "9 Netloft Lane", town: "Port Wren, Connecticut" };
export const PHONE = { label: "(860) 555-0147", href: "tel:+18605550147" };
export const EMAIL = "desk@slack-tide.example";

export const CIRCUITS: ReadonlyArray<{ id: Circuit; label: string; grades: string }> = [
  { id: "yellow", label: "Yellow", grades: "VB–V0" },
  { id: "green", label: "Green", grades: "V1–V2" },
  { id: "blue", label: "Blue", grades: "V3–V4" },
  { id: "red", label: "Red", grades: "V5–V6" },
  { id: "black", label: "Black", grades: "V7 and up" },
];

export const CLASSES: Record<ClassId, { name: string; level: string; price: string; blurb: string }> = {
  intro: {
    name: "Intro to Bouldering",
    level: "New climbers",
    price: "$35, with a day pass and shoes",
    blurb: "How to fall, how to read a problem and which circuits to start on. Stay and climb afterward on the same pass.",
  },
  lab: {
    name: "Movement Lab",
    level: "Green to blue",
    price: "$18, members $10",
    blurb: "One idea a week, from flagging to heel hooks, drilled on problems set for it.",
  },
  youth: {
    name: "Youth Club",
    level: "Ages 8 to 13",
    price: "$25 a session",
    blurb: "Games, technique and a lot of climbing on Kids’ Reef and the Slab. A parent stays in the building.",
  },
  openset: {
    name: "Open Set Night",
    level: "All levels",
    price: "Free with entry",
    blurb: "The setters put up the week’s new problems and stay to watch. Tell them what felt wrong.",
  },
  strength: {
    name: "Strength and Mobility",
    level: "All levels",
    price: "$12, members free",
    blurb: "Shoulders, fingers and hips, on the floor and the hangboards. Forty-five minutes, no climbing.",
  },
};

export const PASSES: Record<PassType, { name: string; short: string; per?: string; terms: string; cents: Record<Rate, number> }> = {
  day: {
    name: "Day pass",
    short: "Day pass",
    terms: "One visit, as long as you like. Valid any day for a year.",
    cents: { adult: 2200, student: 1800, youth: 1600 },
  },
  ten: {
    name: "10-visit card",
    short: "10 visits",
    terms: "Ten visits for one person. Valid for a year from the first visit.",
    cents: { adult: 18000, student: 15000, youth: 13500 },
  },
  month: {
    name: "Monthly membership",
    short: "Monthly",
    per: "a month",
    terms: "Climb any time, member prices on classes. Month to month; stop with seven days’ notice.",
    cents: { adult: 7900, student: 6500, youth: 5500 },
  },
};
export const PASS_ORDER: PassType[] = ["day", "ten", "month"];

export const RATES: Record<Rate, { label: string; note: string }> = {
  adult: { label: "Adult", note: "16 and over" },
  student: { label: "Student", note: "With a current student ID" },
  youth: { label: "Youth", note: "15 and under" },
};

export const SHOES_CENTS = 500;

/* ------------------------------------------------------------ helpers */

/** 1110 → "6:30 pm"; 780 → "1 pm". */
export function clock(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = h < 12 ? "am" : "pm";
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** "6:30 to 8 pm" or "11:30 am to 1 pm". */
export function span(start: number, length: number): string {
  const end = start + length;
  const a = clock(start);
  const b = clock(end);
  const sameHalf = start < 720 === end < 720;
  return sameHalf ? `${a.replace(/ (am|pm)$/, "")}–${b}` : `${a}–${b}`;
}

export function hoursLine(day: number): string {
  const h = HOURS[day]!;
  return `${clock(h.open)}–${clock(h.close)}`;
}

export function total(counts: Counts): number {
  return CIRCUITS.reduce((sum, c) => sum + counts[c.id], 0);
}

export function seatsBooked(state: State, sessionId: string): number {
  return state.bookings.filter((b) => b.sessionId === sessionId).reduce((sum, b) => sum + b.seats, 0);
}

export function seatsLeft(state: State, s: Session): number {
  return Math.max(0, s.capacity - seatsBooked(state, s.id));
}

export function sessionsOn(state: State, day: number): Session[] {
  return state.sessions.filter((s) => s.day === day).sort((a, b) => a.start - b.start);
}

/** "today", "yesterday", "3 days ago" */
export function ago(days: number): string {
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

/** Weekday of a reset, once the clock is known. */
export function resetDay(days: number, today: Date): string {
  return DAYS[(((today.getDay() - days) % 7) + 7) % 7]!;
}

/** Newest reset first. */
export function byRecent<T extends { resetAgo: number; seq: number }>(a: T, b: T): number {
  return a.resetAgo - b.resetAgo || b.seq - a.seq;
}

function norm(name: string): string {
  return name.toLowerCase().replace(/[.,]/g, "").replace(/\s+/g, " ").trim();
}

/** "Jordan Smith" matches "Jordan Smith" and "Jordan S.". */
export function sameName(a: string, b: string): boolean {
  const x = norm(a);
  const y = norm(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const [xf, ...xr] = x.split(" ");
  const [yf, ...yr] = y.split(" ");
  const xl = xr.at(-1) ?? "";
  const yl = yr.at(-1) ?? "";
  if (xf !== yf || !xl || !yl) return false;
  return (xl.length === 1 || yl.length === 1) && xl[0] === yl[0];
}

export function waiverFor(waivers: Waiver[], name: string): Waiver | undefined {
  return waivers.find((w) => sameName(w.name, name));
}

/** Arrival order for things done online: one more than the newest so far. */
export function nextPlaced(state: State): number {
  const all = [...state.bookings, ...state.passes, ...state.waivers].map((x) => x.placed ?? 0);
  return Math.max(0, ...all) + 1;
}

export function seatsText(n: number): string {
  return `${n} seat${n === 1 ? "" : "s"}`;
}

export function bookingLine(state: State, b: Booking): string {
  const s = state.sessions.find((x) => x.id === b.sessionId);
  if (!s) return seatsText(b.seats);
  return `${CLASSES[s.classId].name}, ${DAYS_SHORT[s.day]} ${clock(s.start)}, ${seatsText(b.seats)}`;
}
