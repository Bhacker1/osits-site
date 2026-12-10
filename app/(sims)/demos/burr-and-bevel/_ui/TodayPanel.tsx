"use client";

import Link from "next/link";
import { useSimInfo, useToday } from "../../_kit/store";
import { clock, hours, stops, vanStatus, type VanStatus } from "./data";

/**
 * "Where the van is today", worked out after mount in Port Wren's time. The
 * server render (and a visitor without the clock) gets the week's route.
 */
export function TodayPanel() {
  const today = useToday();
  const { base } = useSimInfo();
  const status = today ? vanStatus(today) : null;
  const todayId = status && (status.kind === "before" || status.kind === "open") ? status.stop.id : null;

  return (
    <section className="bb-today" aria-labelledby="bb-today-h">
      <h2 id="bb-today-h" className="bb-today-h">
        Where the van is
      </h2>
      <div className="bb-now" data-live={status ? status.kind : "week"}>
        <Now status={status} />
      </div>
      <ol className="bb-week">
        {stops.map((s) => (
          <li key={s.id} className="bb-week-row" data-today={todayId === s.id ? "" : undefined}>
            <span className="bb-week-day">{s.dayShort}</span>{" "}
            <span className="bb-week-place">{s.place}</span>{" "}
            <span className="bb-week-hours">{hours(s)}</span>
          </li>
        ))}
      </ol>
      <p className="bb-today-more">
        <Link href={`${base}/route`}>Addresses, the route drawing and the drop box</Link>
      </p>
    </section>
  );
}

function Now({ status }: { status: VanStatus | null }) {
  if (!status) {
    return (
      <>
        <p className="bb-now-label">Every week</p>
        <p className="bb-now-place">Five stops, Tuesday to Saturday</p>
        <p className="bb-now-when">Same places, same hours. Bring your things to any of them.</p>
      </>
    );
  }
  if (status.kind === "open") {
    return (
      <>
        <p className="bb-now-label">Here now</p>
        <p className="bb-now-place">{status.stop.place}</p>
        <p className="bb-now-when">
          Today until {clock(status.stop.close)}. {status.stop.where}.
        </p>
      </>
    );
  }
  if (status.kind === "before") {
    return (
      <>
        <p className="bb-now-label">Today, {status.stop.dayName}</p>
        <p className="bb-now-place">{status.stop.place}</p>
        <p className="bb-now-when">
          Opens at {clock(status.stop.open)}, until {clock(status.stop.close)}. {status.stop.where}.
        </p>
      </>
    );
  }
  return (
    <>
      <p className="bb-now-label">{status.kind === "after" ? "Done for today" : "No stop today"}</p>
      <p className="bb-now-place">
        Next: {status.next.dayName}, {status.next.place}
      </p>
      <p className="bb-now-when">
        {hours(status.next)}. {status.next.where}.
      </p>
    </>
  );
}
