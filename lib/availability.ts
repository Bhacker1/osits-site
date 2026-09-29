import { availability as config } from "../content/site";

/**
 * Honest, date-derived availability copy.
 *
 * The old site hard-coded "Booking Spring '26 · 3 slots open" and a
 * "next available start: June 12, 2026" that went stale. Nothing here can
 * express a slot count. The default mode ("open") makes no start-date
 * promise at all; "auto" computes the earliest realistic start month from
 * today plus the lead time. Pages that render the line export
 * `export const revalidate = 21600;` (6h; route-segment config must be a
 * literal, so there is no shared constant to import), and the root layout
 * revalidates every page daily, so the label can never go stale.
 */

export type Availability = {
  state: "open" | "paused";
  /** Short label for the hero / contact line, e.g. "Taking new projects". */
  label: string;
  /** Longer sentence for asides. */
  long: string;
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

/** Year/month/day in America/New_York, so the month flips when it does in Old Saybrook. */
function localParts(now: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return { y: Number(parts.year), m: Number(parts.month) - 1, d: Number(parts.day) };
}

export function earliestStart(now: Date = new Date(), leadTimeDays = config.leadTimeDays) {
  const { y, m, d } = localParts(now);
  const start = new Date(Date.UTC(y, m, d + leadTimeDays));
  // A start late in the month honestly means next month.
  if (start.getUTCDate() > 20) start.setUTCMonth(start.getUTCMonth() + 1, 1);
  return { month: MONTHS[start.getUTCMonth()]!, year: start.getUTCFullYear(), iso: start.toISOString().slice(0, 10) };
}

export function getAvailability(now: Date = new Date(), mode = config.mode): Availability {
  if (mode === "paused") {
    return {
      state: "paused",
      label: "Not taking new projects right now",
      long: "I’m not taking new projects right now. The website emergency line is still open.",
    };
  }
  if (mode === "auto") {
    const s = earliestStart(now);
    return {
      state: "open",
      label: `Now booking ${s.month} starts`,
      long: `Now booking projects that start in ${s.month} ${s.year} or later.`,
    };
  }
  return {
    state: "open",
    label: "Taking new projects",
    long: "Taking new projects. Ask about start dates on our call.",
  };
}
