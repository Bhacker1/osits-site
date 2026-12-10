"use client";

import { useState } from "react";
import { Pill, Stat } from "../../_kit/owner";
import { useSim } from "../../_kit/store";
import type { RequestStatus, SharpenRequest, State } from "../state";
import { EMAIL, countOf, dollars, hours, itemById, plural, stopById, stops } from "./data";

const STATUS: Record<RequestStatus, { label: string; tone: "new" | "ok" | "muted"; next?: RequestStatus; action?: string }> = {
  new: { label: "New", tone: "new", next: "replied", action: "Mark replied" },
  replied: { label: "Replied", tone: "muted", next: "done", action: "Mark done" },
  done: { label: "Done", tone: "ok" },
};

/** How a request's email subject reads. */
export function subjectOf(r: SharpenRequest): string {
  const s = stopById(r.stop);
  const n = countOf(r.lines);
  const what = n > 0 ? `${plural(n, "item")}, ${dollars(r.total)}` : "a question";
  return `Request ${r.code}: ${what}, ${s.dayName} at ${s.place}`;
}

export function Inbox() {
  const [data, update] = useSim<State>();
  const requests = data.requests;

  const advance = (code: string) =>
    update((d) => ({
      ...d,
      requests: d.requests.map((r) => {
        const next = STATUS[r.status].next;
        return r.code === code && next ? { ...r, status: next } : r;
      }),
    }));

  const fresh = requests.filter((r) => r.status === "new").length;
  const listed = requests.reduce((sum, r) => sum + r.total, 0);
  const perStop = stops.map((s) => ({ stop: s, n: requests.filter((r) => r.stop === s.id).length }));
  const most = Math.max(1, ...perStop.map((p) => p.n));

  return (
    <>
      <div className="simk-grid">
        <Stat label="New" value={fresh} note={fresh === 1 ? "waiting for a reply" : "waiting for replies"} />
        <Stat label="This week" value={requests.length} note="requests across five stops" />
        <Stat label="Listed" value={dollars(listed)} note="paid at the van, not online" />
      </div>
      <div className="simk-cols">
        <section aria-labelledby="bb-inbox-h" className="simk-stack">
          <h2 id="bb-inbox-h" className="bb-o-h">
            Inbox, newest first
          </h2>
          {requests.length === 0 ? (
            <p className="simk-empty">No requests yet.</p>
          ) : (
            <ol className="bb-inbox">
              {requests.map((r) => (
                <li key={r.code}>
                  <Mail r={r} onAdvance={() => advance(r.code)} />
                </li>
              ))}
            </ol>
          )}
        </section>
        <div className="simk-stack">
          <section className="simk-card" aria-labelledby="bb-perstop-h">
            <h2 id="bb-perstop-h">Requests per stop this week</h2>
            <div className="simk-table-wrap">
              <table className="simk-table">
                <thead>
                  <tr>
                    <th scope="col">Stop</th>
                    <th scope="col" data-num>
                      Requests
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {perStop.map(({ stop, n }) => (
                    <tr key={stop.id}>
                      <th scope="row">
                        <span className="bb-o-day">{stop.dayShort}</span>{" "}
                        <span className="bb-o-place">{stop.place}</span>
                      </th>
                      <td data-num>
                        <span className="bb-o-bar" aria-hidden="true">
                          <span style={{ inlineSize: `${(n / most) * 100}%` }} />
                        </span>{" "}
                        {n}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="simk-card" aria-labelledby="bb-where-h">
            <h2 id="bb-where-h">Where these come from</h2>
            <p className="bb-o-p">
              The request form on your site sends each one to <strong>{EMAIL}</strong> as a plain email, with the
              list, the total and the stop already written out. Reply from your phone like any other email.
            </p>
            <p className="bb-o-p simk-muted">
              Here, the buttons stand in for your inbox: New, then Replied once you’ve answered, then Done once
              everything has gone home sharp. Older emails fold to their subject line.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}

function Mail({ r, onAdvance }: { r: SharpenRequest; onAdvance: () => void }) {
  const s = stopById(r.stop);
  const st = STATUS[r.status];
  const n = countOf(r.lines);
  const subjectId = `bb-mail-${r.code}`;
  const bodyId = `bb-mail-body-${r.code}`;
  // New requests and the visitor's own open as full emails; older ones fold to their subject line.
  const [open, setOpen] = useState(r.status === "new" || Boolean(r.yours));
  return (
    <article className="simk-card bb-mail" data-yours={r.yours ? "" : undefined} aria-labelledby={subjectId}>
      <div className="bb-mail-top">
        <p className="bb-mail-tags">
          {r.yours ? <span className="bb-yours">From your visit</span> : null}
          {r.yours ? " " : null}
          <Pill tone={st.tone}>{st.label}</Pill>
        </p>
        <p className="bb-mail-time">{r.received}</p>
      </div>
      <h3 id={subjectId} className="bb-mail-subject">
        {subjectOf(r)}
      </h3>
      <p className="bb-mail-from">
        From {r.name}, {r.contact}
      </p>
      {open ? (
        <div id={bodyId} className="bb-mail-body">
          <dl className="bb-mail-meta">
            <div>
              <dt>Stop</dt>
              <dd>
                {s.dayName}, {s.place}, {hours(s)}
              </dd>
            </div>
            <div>
              <dt>Where</dt>
              <dd>{s.where}</dd>
            </div>
          </dl>
          {n > 0 ? (
            <table className="bb-mail-items">
              <caption className="bb-sr">Items in {r.code}</caption>
              <thead className="bb-sr">
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Price</th>
                </tr>
              </thead>
              <tbody>
                {r.lines.map((l) => {
                  const item = itemById(l.id);
                  return (
                    <tr key={l.id}>
                      <td>
                        <span className="bb-mail-qty">{l.qty} ×</span> {item.name}
                      </td>
                      <td data-num>{dollars(item.price * l.qty)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Total, {plural(n, "item")}</th>
                  <td data-num>{dollars(r.total)}</td>
                </tr>
              </tfoot>
            </table>
          ) : null}
          {r.note ? (
            <blockquote className="bb-mail-note">
              <p>{r.note}</p>
            </blockquote>
          ) : null}
        </div>
      ) : null}
      <div className="bb-mail-actions">
        {st.next ? (
          <button
            type="button"
            className="simk-btn bb-o-btn"
            data-variant={r.status === "new" ? "primary" : undefined}
            onClick={onAdvance}
            aria-label={`${st.action} for ${r.code}`}
          >
            {st.action}
          </button>
        ) : null}
        <button
          type="button"
          className="simk-btn bb-o-btn"
          aria-expanded={open}
          aria-controls={open ? bodyId : undefined}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Hide the email" : "Open the email"}
          <span className="bb-sr"> {r.code}</span>
        </button>
      </div>
    </article>
  );
}
