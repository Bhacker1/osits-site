"use client";

import { useId, useState } from "react";
import { Pill, Stat } from "../../_kit/owner";
import { money, useSim, useSimReady, useToday } from "../../_kit/store";
import type { State } from "../state";
import { CLASSES, DAYS, PASSES, RATES, bookingLine, clock, seatsBooked, seatsText, sessionsOn, waiverFor } from "./data";

type Row = {
  key: string;
  kind: "booking" | "pass";
  id: string;
  name: string;
  detail: string;
  ref: string;
  email: string;
  checkedIn: boolean;
  waiver: boolean;
  yours: boolean;
};

function matches(r: Row, q: string): boolean {
  if (!q) return true;
  const hay = `${r.name} ${r.ref} ${r.email}`.toLowerCase();
  return hay.includes(q);
}

export function FrontDesk() {
  const [data, update] = useSim<State>();
  const ready = useSimReady();
  const today = useToday();
  const uid = useId();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  if (!today || !ready) {
    return (
      <div className="simk-card">
        <p className="simk-muted">Opening today&rsquo;s list&hellip;</p>
      </div>
    );
  }

  const day = today.getDay();
  const sessions = sessionsOn(data, day);
  const groups = sessions.map((s) => {
    const rows: Row[] = data.bookings
      .filter((b) => b.sessionId === s.id)
      .map((b) => ({
        key: `b-${b.id}`,
        kind: "booking",
        id: b.id,
        name: b.name,
        detail: `${seatsText(b.seats)} · ${b.ref}`,
        ref: b.ref,
        email: b.email,
        checkedIn: b.checkedIn,
        waiver: Boolean(waiverFor(data.waivers, b.name)),
        yours: Boolean(b.yours),
      }));
    return { session: s, rows };
  });
  const passRows: Row[] = data.passes.map((p) => ({
    key: `p-${p.id}`,
    kind: "pass",
    id: p.id,
    name: p.name,
    detail: `${PASSES[p.type].name}, ${RATES[p.rate].label.toLowerCase()}${p.shoes ? ", shoes" : ""} · ${p.code}`,
    ref: p.code,
    email: p.email,
    checkedIn: p.checkedIn,
    waiver: Boolean(waiverFor(data.waivers, p.name)),
    yours: Boolean(p.yours),
  }));

  const running = groups.filter((g) => !g.session.cancelled);
  const all = [...running.flatMap((g) => g.rows), ...passRows];
  const people = running.reduce((n, g) => n + seatsBooked(data, g.session.id), 0) + passRows.length;
  const checked = all.filter((r) => r.checkedIn).length;
  const missing = all.filter((r) => !r.waiver).length;
  const open = sessions.filter((s) => !s.cancelled);
  const booked = open.reduce((n, s) => n + seatsBooked(data, s.id), 0);
  const capacity = open.reduce((n, s) => n + s.capacity, 0);

  function toggle(r: Row) {
    if (r.kind === "booking") {
      update((d) => ({ ...d, bookings: d.bookings.map((b) => (b.id === r.id ? { ...b, checkedIn: !b.checkedIn } : b)) }));
    } else {
      update((d) => ({ ...d, passes: d.passes.map((p) => (p.id === r.id ? { ...p, checkedIn: !p.checkedIn } : p)) }));
    }
  }

  const lookup =
    q.length >= 2 ? data.waivers.filter((w) => w.name.toLowerCase().includes(q)).slice(0, 6) : [];

  const activity = [
    ...data.bookings
      .filter((b) => b.placed)
      .map((b) => ({ key: b.id, at: b.placed!, what: "Class booked", name: b.name, line: bookingLine(data, b), yours: b.yours })),
    ...data.passes
      .filter((p) => p.placed)
      .map((p) => ({
        key: p.id,
        at: p.placed!,
        what: "Pass bought",
        name: p.name,
        line: `${PASSES[p.type].name}, ${money(p.cents)} · ${p.code}`,
        yours: p.yours,
      })),
    ...data.waivers
      .filter((w) => w.placed)
      .map((w) => ({
        key: w.id,
        at: w.placed!,
        what: "Waiver signed",
        name: w.name,
        line: w.guardian ? `Signed online by ${w.guardian}` : "Signed online",
        yours: w.yours,
      })),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 7);

  const renderRow = (r: Row) => (
    <li key={r.key} data-yours={r.yours || undefined} className="st-o-row">
      <div className="st-o-who">
        <p>
          <strong>{r.name}</strong>
          {r.yours ? (
            <>
              {" "}
              <Pill tone="new">From your visit</Pill>
            </>
          ) : null}
        </p>
        <small>{r.detail}</small>
      </div>
      <div className="st-o-row-end">
        <span className="st-o-waiver">
          <span className="simk-muted">Waiver</span>{" "}
          {r.waiver ? <Pill tone="ok">On file</Pill> : <Pill tone="warn">Missing</Pill>}
        </span>
        {r.checkedIn ? (
          <>
            <Pill tone="muted">Checked in</Pill>
            <button type="button" className="simk-btn" data-size="sm" onClick={() => toggle(r)} aria-label={`Undo check-in for ${r.name}`}>
              Undo
            </button>
          </>
        ) : (
          <button
            type="button"
            className="simk-btn"
            data-size="sm"
            data-variant="primary"
            onClick={() => toggle(r)}
            aria-label={`Check in ${r.name}`}
          >
            Check in
          </button>
        )}
      </div>
    </li>
  );

  const shownGroups = groups.map((g) => ({ ...g, rows: g.rows.filter((r) => matches(r, q)) }));
  const shownPasses = passRows.filter((r) => matches(r, q));
  const nothing = q && shownGroups.every((g) => g.rows.length === 0) && shownPasses.length === 0;

  return (
    <>
      <div className="simk-grid">
        <Stat label="Expected today" value={`${people}`} note={`${DAYS[day]}: classes and passes`} />
        <Stat label="Checked in" value={`${checked} of ${all.length}`} note="Bookings and passes" />
        <Stat label="Waivers missing" value={`${missing}`} note={missing ? "Ask before they climb" : "Everyone is covered"} />
        <Stat label="Class seats today" value={capacity ? `${booked} of ${capacity}` : "No classes"} note={`${open.length} ${open.length === 1 ? "session" : "sessions"} running`} />
      </div>

      <div className="simk-cols">
        <section className="simk-card" aria-labelledby={`${uid}-list`}>
          <h2 id={`${uid}-list`}>
            <span>{`Expected today, ${DAYS[day]}`}</span>
          </h2>
          <div className="simk-field st-o-search">
            <label className="simk-label" htmlFor={`${uid}-q`}>
              Search by name, code or email
            </label>
            <input
              id={`${uid}-q`}
              className="simk-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
          </div>

          {shownGroups.map((g) =>
            g.rows.length || !q ? (
              <div key={g.session.id} className="st-o-group">
                <h3 className="st-o-sub">
                  {`${CLASSES[g.session.classId].name}, ${clock(g.session.start)}`}
                  {g.session.cancelled ? (
                    <>
                      {" "}
                      <Pill tone="warn">Cancelled this week</Pill>
                    </>
                  ) : (
                    <span className="simk-muted">{` ${seatsBooked(data, g.session.id)} of ${g.session.capacity} seats`}</span>
                  )}
                </h3>
                {g.rows.length ? <ul className="simk-rows">{g.rows.map(renderRow)}</ul> : <p className="simk-muted">No bookings yet.</p>}
              </div>
            ) : null,
          )}
          {shownPasses.length || !q ? (
            <div className="st-o-group">
              <h3 className="st-o-sub">Passes bought online</h3>
              {shownPasses.length ? <ul className="simk-rows">{shownPasses.map(renderRow)}</ul> : <p className="simk-muted">None today.</p>}
            </div>
          ) : null}
          {nothing ? <p className="simk-empty">{`Nobody on today’s list matches “${query.trim()}”.`}</p> : null}
        </section>

        <div className="simk-stack">
          {q.length >= 2 ? (
            <section className="simk-card" aria-labelledby={`${uid}-wl`}>
              <h2 id={`${uid}-wl`}>Waivers on file</h2>
              <p>For walk-ins who are not on today&rsquo;s list.</p>
              {lookup.length ? (
                <ul className="simk-rows">
                  {lookup.map((w) => (
                    <li key={w.id} data-yours={w.yours || undefined}>
                      <span>
                        <strong>{w.name}</strong>
                        <br />
                        <small>{w.dob ? "Signed online" : "Paper waiver"}</small>
                      </span>
                      <Pill tone="ok">On file</Pill>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="simk-muted">{`No waiver matches “${query.trim()}”. They sign at the desk.`}</p>
              )}
            </section>
          ) : null}
          <section className="simk-card" aria-labelledby={`${uid}-act`}>
            <h2 id={`${uid}-act`}>Latest from the website</h2>
            <p>Bookings, passes and waivers as they arrive online.</p>
            <ul className="simk-rows">
              {activity.map((a) => (
                <li key={a.key} data-yours={a.yours || undefined}>
                  <span>
                    <small>{a.what}</small>
                    <br />
                    <strong>{a.name}</strong>
                    {a.yours ? (
                      <>
                        {" "}
                        <Pill tone="new">From your visit</Pill>
                      </>
                    ) : null}
                    <br />
                    <small>{a.line}</small>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
