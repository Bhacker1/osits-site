"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { cx } from "@/components/ui/cx";
import { ArrowLeft, ArrowRight } from "@/components/ui/icons";
import {
  addMonths,
  dayOf,
  daysInMonth,
  isNightFree,
  latestCheckOut,
  longDate,
  monthTitle,
  nightlyRate,
  partsOf,
  weekday,
  type Day,
} from "../booking";
import { roomById, usd, type RoomId } from "../tokens";
import { useDemo } from "../state";
import s from "../lanthorn.module.css";

const WEEKDAYS = [
  ["Su", "Sunday"],
  ["Mo", "Monday"],
  ["Tu", "Tuesday"],
  ["We", "Wednesday"],
  ["Th", "Thursday"],
  ["Fr", "Friday"],
  ["Sa", "Saturday"],
] as const;

export type CalendarProps = {
  room: RoomId;
  today: Day;
  maxDay: Day;
  view: { y: number; m: number };
  setView: (v: { y: number; m: number }) => void;
  minView: { y: number; m: number };
  maxView: { y: number; m: number };
  checkIn: Day | null;
  checkOut: Day | null;
  focusDay: Day;
  setFocusDay: (d: Day) => void;
  onPick: (d: Day) => void;
};

type DayState = { enabled: boolean; note: string; rate: number | null };

function dayState(p: CalendarProps, d: Day): DayState {
  if (d < p.today) return { enabled: false, note: "past", rate: null };
  if (d > p.maxDay) return { enabled: false, note: "not open for booking yet", rate: null };
  const free = isNightFree(p.room, d);
  const rate = free ? nightlyRate(p.room, d) : null;
  if (p.checkIn !== null && p.checkOut === null) {
    if (d > p.checkIn) {
      const latest = latestCheckOut(p.room, p.checkIn);
      return d <= latest
        ? { enabled: true, note: "available to check out", rate }
        : { enabled: false, note: "unavailable for this stay", rate };
    }
    if (d === p.checkIn) return { enabled: true, note: "check-in", rate };
  }
  return free ? { enabled: true, note: "available", rate } : { enabled: false, note: "booked", rate: null };
}

const monthIndex = (v: { y: number; m: number }) => v.y * 12 + v.m - 1;

/**
 * Two months of availability as ARIA date grids. One date is in the tab
 * order (roving tabindex); arrows move by day and week, Home/End to the
 * week's start and end, PageUp/PageDown by month (Shift for a year).
 * Taken nights stay focusable but can't be chosen (aria-disabled).
 */
export function Calendar(p: CalendarProps) {
  const { idFor } = useDemo();
  const gridRef = useRef<HTMLDivElement>(null);
  const keyboardMove = useRef(false);
  const months = [p.view, addMonths(p.view.y, p.view.m, 1)];

  useEffect(() => {
    if (!keyboardMove.current) return;
    keyboardMove.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`button[data-day="${p.focusDay}"]`)?.focus();
  }, [p.focusDay, p.view]);

  function moveTo(target: Day) {
    const minDay = dayOf(p.minView.y, p.minView.m, 1);
    const maxDayShown = dayOf(p.maxView.y, p.maxView.m, daysInMonth(p.maxView.y, p.maxView.m));
    const clamped = Math.min(maxDayShown, Math.max(minDay, target));
    const cp = partsOf(clamped);
    const ci = monthIndex(cp);
    const v0 = monthIndex(p.view);
    if (ci < v0) p.setView({ y: cp.y, m: cp.m });
    else if (ci > v0 + 1) p.setView(addMonths(cp.y, cp.m, -1));
    keyboardMove.current = true;
    p.setFocusDay(clamped);
  }

  function onKey(e: KeyboardEvent<HTMLButtonElement>, d: Day) {
    const { y, m, d: dd } = partsOf(d);
    const shiftMonths = (n: number) => {
      const t = addMonths(y, m, n);
      return dayOf(t.y, t.m, Math.min(dd, daysInMonth(t.y, t.m)));
    };
    let next: Day | null = null;
    switch (e.key) {
      case "ArrowLeft":
        next = d - 1;
        break;
      case "ArrowRight":
        next = d + 1;
        break;
      case "ArrowUp":
        next = d - 7;
        break;
      case "ArrowDown":
        next = d + 7;
        break;
      case "Home":
        next = d - weekday(d);
        break;
      case "End":
        next = d + (6 - weekday(d));
        break;
      case "PageUp":
        next = shiftMonths(e.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        next = shiftMonths(e.shiftKey ? 12 : 1);
        break;
      default:
        return;
    }
    e.preventDefault();
    moveTo(next);
  }

  const atStart = monthIndex(p.view) <= monthIndex(p.minView);
  const atEnd = monthIndex(p.view) + 1 >= monthIndex(p.maxView);
  const roomName = roomById(p.room).name;

  return (
    <div className={s.calendar} ref={gridRef}>
      <div className={s.calNav}>
        <button
          type="button"
          className={s.calArrow}
          aria-disabled={atStart || undefined}
          onClick={() => !atStart && p.setView(addMonths(p.view.y, p.view.m, -1))}
          aria-label="Previous month"
        >
          <ArrowLeft strokeWidth={1.5} />
        </button>
        <button
          type="button"
          className={s.calArrow}
          aria-disabled={atEnd || undefined}
          onClick={() => !atEnd && p.setView(addMonths(p.view.y, p.view.m, 1))}
          aria-label="Next month"
        >
          <ArrowRight strokeWidth={1.5} />
        </button>
      </div>
      <div className={s.calMonths}>
        {months.map((mv) => {
          const titleId = idFor(`month-${mv.y}-${mv.m}`);
          const first = dayOf(mv.y, mv.m, 1);
          const lead = weekday(first);
          const count = daysInMonth(mv.y, mv.m);
          const cells: (Day | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => first + i)];
          while (cells.length % 7) cells.push(null);
          const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
          return (
            <div key={`${mv.y}-${mv.m}`} className={s.month}>
              <h4 id={titleId} className={s.monthTitle}>
                {monthTitle(mv.y, mv.m)}
              </h4>
              <table role="grid" aria-labelledby={titleId} aria-describedby={idFor("cal-help")} className={s.grid}>
                <thead>
                  <tr>
                    {WEEKDAYS.map(([short, long]) => (
                      <th key={long} scope="col" abbr={long} className={s.weekday}>
                        {short}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {weeks.map((week, w) => (
                    <tr key={w}>
                      {week.map((d, i) => {
                        if (d === null) return <td key={`e${i}`} className={s.dayEmpty} />;
                        const st = dayState(p, d);
                        const isIn = p.checkIn === d;
                        const isOut = p.checkOut === d;
                        const inRange = p.checkIn !== null && p.checkOut !== null && d > p.checkIn && d < p.checkOut;
                        const selected = isIn || isOut || inRange;
                        const parts = [longDate(d)];
                        if (isIn) parts.push("your check-in");
                        if (isOut) parts.push("your check-out");
                        if (inRange) parts.push("in your stay");
                        if (!isIn && !isOut) parts.push(st.note);
                        if (st.rate !== null && st.enabled) parts.push(`${usd(st.rate)} a night`);
                        if (d === p.today) parts.push("today");
                        return (
                          <td key={d} aria-selected={selected} className={s.dayCell}>
                            <button
                              type="button"
                              data-day={d}
                              tabIndex={d === p.focusDay ? 0 : -1}
                              aria-disabled={!st.enabled || undefined}
                              aria-label={parts.join(", ")}
                              onKeyDown={(e) => onKey(e, d)}
                              onFocus={() => p.focusDay !== d && p.setFocusDay(d)}
                              onClick={() => {
                                p.setFocusDay(d);
                                if (st.enabled) p.onPick(d);
                              }}
                              className={cx(
                                s.day,
                                !st.enabled && s.dayOff,
                                st.note === "booked" && s.dayBooked,
                                (isIn || isOut) && s.dayEnd,
                                isIn && s.dayIn,
                                isOut && s.dayOut,
                                inRange && s.dayRange,
                                d === p.today && s.dayToday,
                              )}
                            >
                              <span className={s.dayNum} aria-hidden="true">
                                {partsOf(d).d}
                              </span>
                              <span className={s.dayRate} aria-hidden="true">
                                {st.rate !== null && st.enabled && d >= p.today ? `$${st.rate}` : " "}
                              </span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
      <p id={idFor("cal-help")} className={s.calHelp}>
        Arrow keys move by day and week, Page Up and Page Down by month. Struck-through nights are taken in{" "}
        {roomName}.
      </p>
    </div>
  );
}
