"use client";

import Link from "next/link";
import { useSim, useSimInfo, useToday } from "../../_kit/store";
import type { Sector, State } from "../state";
import { CircuitCounts } from "./Chips";
import { CLASSES, DAYS, HOURS, ago, byRecent, clock, hoursLine, resetDay, total } from "./data";

/** The owner's notice, edited on the owner's Wall page. */
export function NoticeBanner() {
  const [data] = useSim<State>();
  if (!data.notice.on || !data.notice.text.trim()) return null;
  return (
    <section className="st-notice" aria-label="Notice">
      <div className="st-wrap st-notice-in">
        <span className="st-notice-tag">Notice</span>
        <p>{data.notice.text}</p>
      </div>
    </section>
  );
}

/** Today's hours and whether the doors are open, worked out after mount. */
export function TodayHours() {
  const today = useToday();
  if (!today) {
    return (
      <div className="st-fact">
        <p className="st-label">Hours</p>
        <p className="st-fact-big">Weekdays {hoursLine(1)}</p>
        <p className="st-fact-sub">
          Saturday {hoursLine(6)}, Sunday {hoursLine(0)}
        </p>
      </div>
    );
  }
  const day = today.getDay();
  const now = today.getHours() * 60 + today.getMinutes();
  const h = HOURS[day]!;
  const tomorrow = HOURS[(day + 1) % 7]!;
  const open = now >= h.open && now < h.close;
  const status = open
    ? `Open now, until ${clock(h.close)}`
    : now < h.open
      ? `Closed now, opens at ${clock(h.open)}`
      : `Closed now, opens tomorrow at ${clock(tomorrow.open)}`;
  return (
    <div className="st-fact">
      <p className="st-label">Today, {DAYS[day]}</p>
      <p className="st-fact-big">{hoursLine(day)}</p>
      <p className="st-fact-sub st-status" data-open={open || undefined}>
        <span className="st-status-dot" aria-hidden="true" />
        {status}
      </p>
    </div>
  );
}

export function ProblemCount() {
  const [data] = useSim<State>();
  const sum = data.sectors.reduce((n, s) => n + total(s.counts), 0);
  const fresh = data.sectors.filter((s) => s.resetAgo < 7).length;
  return (
    <div className="st-fact">
      <p className="st-label">On the wall now</p>
      <p className="st-fact-big">{`${sum} problems`}</p>
      <p className="st-fact-sub">{`Six sectors, ${fresh} reset in the last week`}</p>
    </div>
  );
}

export function resetText(s: Sector, today: Date | null): string {
  if (!today || s.resetAgo < 2) return `Reset ${ago(s.resetAgo)}`;
  return `Reset ${resetDay(s.resetAgo, today)}, ${ago(s.resetAgo)}`;
}

/** The three most recent resets. */
export function NewOnWall() {
  const [data] = useSim<State>();
  const { base } = useSimInfo();
  const today = useToday();
  const recent = [...data.sectors].sort(byRecent).slice(0, 3);
  return (
    <ol className="st-new">
      {recent.map((s) => (
        <li key={s.id} className="st-new-item">
          <p className="st-new-meta">
            <span className="st-sector-no" aria-hidden="true">
              {String(s.no).padStart(2, "0")}
            </span>
            <span>{resetText(s, today)}</span>
            {s.yours ? <span className="st-tag">Just reset</span> : null}
          </p>
          <h3 className="st-new-name">
            <Link href={`${base}/wall#sector-${s.id}`}>{s.name}</Link>
          </h3>
          <p className="st-new-angle">{`${s.angle} · ${total(s.counts)} problems`}</p>
          <CircuitCounts counts={s.counts} />
        </li>
      ))}
    </ol>
  );
}

/** "Next up today" on the home page: the next class, once the clock is known. */
export function NextClass() {
  const [data] = useSim<State>();
  const today = useToday();
  if (!today) {
    return (
      <div className="st-fact">
        <p className="st-label">Classes</p>
        <p className="st-fact-big">{`${data.sessions.length} a week`}</p>
        <p className="st-fact-sub">Intro sessions four times a week</p>
      </div>
    );
  }
  const day = today.getDay();
  const now = today.getHours() * 60 + today.getMinutes();
  const next = data.sessions
    .filter((s) => s.day === day && s.start > now && !s.cancelled)
    .sort((a, b) => a.start - b.start)[0];
  return (
    <div className="st-fact">
      <p className="st-label">Next class today</p>
      {next ? (
        <>
          <p className="st-fact-big">{clock(next.start)}</p>
          <p className="st-fact-sub">{CLASSES[next.classId].name}</p>
        </>
      ) : (
        <>
          <p className="st-fact-big">None left today</p>
          <p className="st-fact-sub">The full week is on the classes page</p>
        </>
      )}
    </div>
  );
}
