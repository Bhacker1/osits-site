"use client";

import { useId, useState } from "react";
import { Pill, Switch } from "../../_kit/owner";
import { useSim, useToday } from "../../_kit/store";
import type { Session, State } from "../state";
import { CLASSES, DAYS, WEEK, seatsBooked, seatsText, sessionsOn, span, waiverFor } from "./data";

export function ClassesAdmin() {
  const [data] = useSim<State>();
  const today = useToday();
  const t = today ? today.getDay() : -1;
  // Today first once the clock is known; Monday first before that.
  const days = today ? [0, 1, 2, 3, 4, 5, 6].map((i) => (t + i) % 7) : [...WEEK];

  return (
    <div className="st-o-days">
      {days.map((day) => (
        <section key={day} className="st-o-day" aria-label={DAYS[day]}>
          <h2 className="st-o-dayname">
            {DAYS[day]}
            {day === t ? (
              <>
                {" "}
                <Pill tone="new">Today</Pill>
              </>
            ) : null}
          </h2>
          <div className="st-o-sessions">
            {sessionsOn(data, day).map((s) => (
              <SessionAdmin key={s.id} session={s} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function SessionAdmin({ session: s }: { session: Session }) {
  const [data, update] = useSim<State>();
  const uid = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const booked = seatsBooked(data, s.id);
  const roster = data.bookings.filter((b) => b.sessionId === s.id);
  const c = CLASSES[s.classId];

  function setSession(patch: Partial<Session>) {
    update((d) => ({ ...d, sessions: d.sessions.map((x) => (x.id === s.id ? { ...x, ...patch } : x)) }));
  }

  function onCapacity(value: string) {
    setDraft(value);
    const n = Number(value);
    if (Number.isInteger(n) && n >= 1 && n <= 40) setSession({ capacity: n });
  }

  return (
    <article className="simk-card st-o-session" data-cancelled={s.cancelled || undefined} aria-labelledby={`${uid}-h`}>
      <h3 id={`${uid}-h`} className="st-o-session-h">
        <span>{c.name}</span>
        <span className="simk-muted">{`${span(s.start, s.length)} · ${s.coach}`}</span>
      </h3>
      <div className="st-o-controls">
        <div className="st-o-cap">
          <label className="simk-label" htmlFor={`${uid}-cap`}>
            Capacity
          </label>
          <input
            id={`${uid}-cap`}
            className="simk-input"
            data-size="num"
            type="number"
            inputMode="numeric"
            min={1}
            max={40}
            value={draft ?? String(s.capacity)}
            onChange={(e) => onCapacity(e.target.value)}
            onBlur={() => setDraft(null)}
          />
        </div>
        <Switch
          checked={s.cancelled}
          onChange={(v) => setSession({ cancelled: v })}
          label="Cancel this week"
          describedBy={`${uid}-h`}
        />
      </div>
      <p className="st-o-fill">
        {s.cancelled ? (
          <Pill tone="warn">Cancelled: the timetable says so</Pill>
        ) : (
          <>
            <span>{`${booked} of ${s.capacity} seats booked`}</span>{" "}
            {booked > s.capacity ? <Pill tone="warn">Over capacity</Pill> : booked === s.capacity ? <Pill tone="muted">Full</Pill> : null}
          </>
        )}
      </p>
      {roster.length ? (
        <ul className="simk-rows st-o-roster">
          {roster.map((b) => (
            <li key={b.id} data-yours={b.yours || undefined}>
              <span>
                <strong>{b.name}</strong>
                {b.yours ? (
                  <>
                    {" "}
                    <Pill tone="new">From your visit</Pill>
                  </>
                ) : null}
                <br />
                <small>{`${seatsText(b.seats)} · ${b.ref}`}</small>
              </span>
              {waiverFor(data.waivers, b.name) ? <Pill tone="ok">Waiver on file</Pill> : <Pill tone="warn">No waiver</Pill>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="simk-muted">Nobody booked yet.</p>
      )}
    </article>
  );
}
