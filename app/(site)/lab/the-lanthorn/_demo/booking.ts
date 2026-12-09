/**
 * Availability, rates and stay rules for the fictional inn. Pure functions,
 * no clock reads except where a caller passes "today".
 *
 * Dates are calendar days as integers (days since 1970-01-01, UTC midnight),
 * so there is no time-zone arithmetic anywhere: "today" is read once, as
 * the calendar date in Old Saybrook (solar.ts → localDateParts).
 */
import { roomById, type RoomId, INN } from "./tokens";

export type Day = number;

const DAY_MS = 86_400_000;
export const MAX_NIGHTS = 14;
/** How far ahead the calendar goes (months after the current one). */
export const MONTHS_AHEAD = 11;

export const dayOf = (y: number, m: number, d: number): Day => Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
export const partsOf = (day: Day) => {
  const dt = new Date(day * DAY_MS);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), dow: dt.getUTCDay() };
};
export const weekday = (day: Day) => partsOf(day).dow;
/** Friday and Saturday nights are weekend nights. */
export const isWeekendNight = (day: Day) => {
  const dow = weekday(day);
  return dow === 5 || dow === 6;
};
export const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
export const addMonths = (y: number, m: number, n: number) => {
  const idx = y * 12 + (m - 1) + n;
  return { y: Math.floor(idx / 12), m: (idx % 12) + 1 };
};
export const isoOf = (day: Day) => {
  const { y, m, d } = partsOf(day);
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
};

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...opts });
const F_LONG = fmt({ weekday: "long", month: "long", day: "numeric", year: "numeric" });
const F_MED = fmt({ weekday: "short", month: "short", day: "numeric" });
const F_MONTH = fmt({ month: "long", year: "numeric" });
const F_DAYNAME = fmt({ weekday: "long" });
export const longDate = (day: Day) => F_LONG.format(new Date(day * DAY_MS));
export const mediumDate = (day: Day) => F_MED.format(new Date(day * DAY_MS));
export const monthTitle = (y: number, m: number) => F_MONTH.format(new Date(Date.UTC(y, m - 1, 1)));
export const dayName = (day: Day) => F_DAYNAME.format(new Date(day * DAY_MS));

/* ------------------------------------------------------- availability */

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bookings are generated from a fixed epoch, so a given room and date always come out the same. */
const EPOCH = dayOf(2026, 1, 1);
const booked = new Map<RoomId, { until: Day; nights: Set<Day> }>();

function bookedNights(room: RoomId, through: Day): Set<Day> {
  let entry = booked.get(room);
  if (entry && entry.until >= through) return entry.nights;
  const nights = new Set<Day>();
  const rng = mulberry32(hashString(`lanthorn:${room}`));
  const until = Math.max(through, EPOCH + 800);
  let d = EPOCH;
  while (d <= until) {
    const weekend = isWeekendNight(d);
    const p = weekend ? 0.5 : 0.2;
    if (rng() < p) {
      const len = weekend ? 2 + Math.floor(rng() * 2) : 1 + Math.floor(rng() * 4);
      for (let i = 0; i < len; i++) nights.add(d + i);
      d += len + Math.floor(rng() * 2);
    } else {
      d += 1;
    }
  }
  entry = { until, nights };
  booked.set(room, entry);
  return nights;
}

/** Is the NIGHT of this date free in this room? */
export function isNightFree(room: RoomId, day: Day): boolean {
  return !bookedNights(room, day + 60).has(day);
}

export function nightlyRate(room: RoomId, day: Day): number {
  const r = roomById(room).rate;
  return isWeekendNight(day) ? r.weekend : r.weekday;
}

/* ------------------------------------------------------------ stays */

export type StayCheck =
  | { ok: true; nights: number }
  | { ok: false; reason: "order" | "booked" | "minimum" | "maximum"; message: string; nights: number };

export function checkStay(room: RoomId, checkIn: Day, checkOut: Day): StayCheck {
  const nights = checkOut - checkIn;
  if (nights <= 0) return { ok: false, reason: "order", message: "Check-out has to be after check-in.", nights };
  for (let d = checkIn; d < checkOut; d++) {
    if (!isNightFree(room, d)) {
      return {
        ok: false,
        reason: "booked",
        message: `The night of ${mediumDate(d)} is already taken in ${roomById(room).name}.`,
        nights,
      };
    }
  }
  if (nights > MAX_NIGHTS) {
    return { ok: false, reason: "maximum", message: `Stays online are up to ${MAX_NIGHTS} nights. Call us for longer.`, nights };
  }
  let weekend = false;
  for (let d = checkIn; d < checkOut; d++) if (isWeekendNight(d)) weekend = true;
  if (weekend && nights < 2) {
    return {
      ok: false,
      reason: "minimum",
      message: "Stays that include a Friday or Saturday night are two nights minimum.",
      nights,
    };
  }
  return { ok: true, nights };
}

export type PriceLine = { label: string; nights: number; rate: number; amount: number };

export function priceStay(room: RoomId, checkIn: Day, checkOut: Day): { lines: PriceLine[]; total: number } {
  let weekday = 0;
  let weekend = 0;
  for (let d = checkIn; d < checkOut; d++) {
    if (isWeekendNight(d)) weekend++;
    else weekday++;
  }
  const r = roomById(room).rate;
  const lines: PriceLine[] = [];
  if (weekday) lines.push({ label: weekday === 1 ? "weeknight" : "weeknights", nights: weekday, rate: r.weekday, amount: weekday * r.weekday });
  if (weekend) lines.push({ label: weekend === 1 ? "weekend night" : "weekend nights", nights: weekend, rate: r.weekend, amount: weekend * r.weekend });
  return { lines, total: lines.reduce((s, l) => s + l.amount, 0) };
}

/** The first night after `from` that is taken (the latest possible check-out), within the maximum stay. */
export function latestCheckOut(room: RoomId, from: Day): Day {
  let d = from;
  while (d < from + MAX_NIGHTS && isNightFree(room, d)) d++;
  return d;
}

/* ------------------------------------------------------- confirmation */

export function referenceFor(room: RoomId, checkIn: Day, checkOut: Day, name: string): string {
  return `LTN-${hashString(`${room}|${checkIn}|${checkOut}|${name.trim().toLowerCase()}`).toString(36).toUpperCase().slice(0, 6)}`;
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Lines longer than 75 octets are folded (RFC 5545 §3.1). */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out: string[] = [];
  let current = "";
  let size = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (size + n > (out.length ? 74 : 75)) {
      out.push(current);
      current = "";
      size = 0;
    }
    current += ch;
    size += n;
  }
  out.push(current);
  return out.join("\r\n ");
}

const ics = (day: Day) => isoOf(day).replace(/-/g, "");

export function buildIcs(input: {
  room: RoomId;
  checkIn: Day;
  checkOut: Day;
  guests: number;
  name: string;
  reference: string;
  total: number;
  now: Date;
}): string {
  const room = roomById(input.room);
  const stamp = input.now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const description = [
    "DEMO: nothing was booked. The Lanthorn is a fictional inn, made up to show what an inn's website can do.",
    `${room.name}, ${input.checkOut - input.checkIn} nights, ${input.guests} ${input.guests === 1 ? "guest" : "guests"}.`,
    `Reference ${input.reference} (demo). Room total $${input.total.toLocaleString("en-US")} (demo prices).`,
    `Check-in from ${INN.checkIn}, check-out by ${INN.checkOut}.`,
  ].join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Lanthorn (fictional)//Concept demo//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${input.reference.toLowerCase()}-${ics(input.checkIn)}@${INN.domain}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ics(input.checkIn)}`,
    `DTEND;VALUE=DATE:${ics(input.checkOut)}`,
    `SUMMARY:${icsEscape(`Demo stay: ${room.name}, The Lanthorn (nothing was booked)`)}`,
    `LOCATION:${icsEscape(INN.address)}`,
    `DESCRIPTION:${icsEscape(description)}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
