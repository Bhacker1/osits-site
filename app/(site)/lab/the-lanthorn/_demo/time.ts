/**
 * The hours the scrubber can preview, and the clock the 3D scene reads.
 * Every preset is a real moment today in Old Saybrook (from solar.ts), so
 * "Golden hour" is the sun's actual position 38 minutes before today's
 * sunset, not a canned picture.
 */
import { formatClock, sunPosition, sunToday } from "./solar";

export type TimeMode = "dawn" | "morning" | "noon" | "golden" | "dusk" | "night" | "now";

export const TIME_PRESETS: { id: TimeMode; label: string; short: string }[] = [
  { id: "dawn", label: "Dawn", short: "Dawn" },
  { id: "morning", label: "Morning", short: "Morning" },
  { id: "noon", label: "Noon", short: "Noon" },
  { id: "golden", label: "Golden hour", short: "Golden" },
  { id: "dusk", label: "Dusk", short: "Dusk" },
  { id: "night", label: "Night", short: "Night" },
  { id: "now", label: "Now", short: "Now" },
];

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export function presetInstant(mode: TimeMode, now: Date): Date {
  const day = sunToday(now);
  switch (mode) {
    case "dawn":
      return new Date(day.sunrise.getTime() - 14 * MIN);
    case "morning":
      return new Date(day.sunrise.getTime() + 150 * MIN);
    case "noon":
      return day.solarNoon;
    case "golden":
      return new Date(day.sunset.getTime() - 38 * MIN);
    case "dusk":
      return new Date(day.sunset.getTime() + 20 * MIN);
    case "night":
      return new Date(day.sunset.getTime() + 190 * MIN);
    case "now":
      return now;
  }
}

/** The light at a given sun altitude, as a phrase for the live summary ("in daylight", "at dusk"). */
export function lightWords(altitude: number, afternoon: boolean): string {
  if (altitude >= 12) return afternoon ? "in the afternoon light" : "in daylight";
  if (altitude >= 0) return afternoon ? "at golden hour" : "in the early morning light";
  if (altitude >= -7) return afternoon ? "at dusk" : "at dawn";
  return "at night";
}

const PRESET_PHRASE: Record<Exclude<TimeMode, "now">, string> = {
  dawn: "at dawn",
  morning: "in the morning",
  noon: "at noon",
  golden: "at golden hour",
  dusk: "at dusk",
  night: "at night",
};

export function modeWords(mode: TimeMode, now: Date): string {
  if (mode !== "now") return PRESET_PHRASE[mode];
  const pos = sunPosition(now);
  const { solarNoon } = sunToday(now);
  return `${lightWords(pos.altitude, now > solarNoon)}, right now`;
}

export function presetClock(mode: TimeMode, now: Date): string {
  return formatClock(presetInstant(mode, now));
}

/**
 * The scene's clock: the instant whose sun is on screen. A change of preset
 * travels there (the sun moves across the sky) instead of cutting, unless
 * motion is reduced.
 */
export type SceneClock = {
  fromMs: number;
  toMs: number;
  startPerf: number;
  durationMs: number;
};

export function createClock(ms: number): SceneClock {
  return { fromMs: ms, toMs: ms, startPerf: 0, durationMs: 0 };
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function clockValue(c: SceneClock, perfNow: number): number {
  if (c.durationMs <= 0) return c.toMs;
  const t = Math.min(1, Math.max(0, (perfNow - c.startPerf) / c.durationMs));
  return c.fromMs + (c.toMs - c.fromMs) * easeInOut(t);
}

export function clockSettled(c: SceneClock, perfNow: number): boolean {
  return c.durationMs <= 0 || perfNow - c.startPerf >= c.durationMs;
}

/**
 * Travel to `targetMs`: directly when it is within six hours, otherwise
 * forward through the night (a time-lapse that never runs backwards across
 * a whole day).
 */
export function travel(c: SceneClock, targetMs: number, perfNow: number, instant: boolean): void {
  const current = clockValue(c, perfNow);
  if (instant) {
    c.fromMs = targetMs;
    c.toMs = targetMs;
    c.durationMs = 0;
    return;
  }
  let to = targetMs;
  if (Math.abs(to - current) > 6 * HOUR) {
    while (to < current) to += DAY;
    while (to - current > DAY) to -= DAY;
  }
  const hours = Math.abs(to - current) / HOUR;
  c.fromMs = current;
  c.toMs = to;
  c.startPerf = perfNow;
  c.durationMs = Math.min(2600, 700 + hours * 130);
}
