/**
 * Clock-driven bits of the demo: the "open now" line and the reservation
 * week. The demo renders on the client only (next/dynamic, ssr: false), so
 * reading the clock here never causes a hydration mismatch.
 */
import { SERVICE } from "./tokens";

const WEEKDAY = new Intl.DateTimeFormat("en-US", { weekday: "long" });
const WEEKDAY_SHORT = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const MONTH = new Intl.DateTimeFormat("en-US", { month: "long" });
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Weekday (0 = Sunday) and minutes past midnight in Old Saybrook right now. */
function nowInOldSaybrook(): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SERVICE.timeZone,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day: Math.max(0, day), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export type OpenStatus = { open: boolean; text: string };

/** "Open now until 10 pm" / "Open tonight from 5:30" / "Closed now · opens Wednesday at 5:30". */
export function openStatus(): OpenStatus {
  const { day, minutes } = nowInOldSaybrook();
  const servesToday = SERVICE.openDays.includes(day);
  if (servesToday && minutes >= SERVICE.opensAt && minutes < SERVICE.closesAt) {
    return { open: true, text: "Open now until 10 pm" };
  }
  if (servesToday && minutes < SERVICE.opensAt) {
    return { open: true, text: "Open tonight from 5:30" };
  }
  for (let i = 1; i <= 7; i += 1) {
    const next = (day + i) % 7;
    if (SERVICE.openDays.includes(next)) {
      const when = i === 1 ? "tomorrow" : DAY_NAMES[next];
      return { open: false, text: `Closed now · opens ${when} at 5:30` };
    }
  }
  return { open: false, text: "Closed now" };
}

export type DayOption = {
  key: string;
  weekdayShort: string;
  weekdayLong: string;
  month: string;
  date: number;
  status: "open" | "closed" | "full";
};

/**
 * The next seven days from today. Monday and Tuesday are closed (the hours
 * say so), and the first Saturday is shown as fully booked so the picker can
 * demonstrate that state.
 */
export function buildWeek(): DayOption[] {
  const today = new Date();
  const days: DayOption[] = [];
  let fullShown = false;
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const dow = d.getDay();
    let status: DayOption["status"] = SERVICE.openDays.includes(dow) ? "open" : "closed";
    if (status === "open" && dow === 6 && !fullShown) {
      status = "full";
      fullShown = true;
    }
    days.push({
      key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`,
      weekdayShort: WEEKDAY_SHORT.format(d),
      weekdayLong: WEEKDAY.format(d),
      month: MONTH.format(d),
      date: d.getDate(),
      status,
    });
  }
  return days;
}
