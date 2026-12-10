"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Pill, Switch } from "../../_kit/owner";
import { useSim, useSimInfo, useToday } from "../../_kit/store";
import type { Counts, Sector, State } from "../state";
import { CircuitCounts } from "./Chips";
import { CIRCUITS, DAYS, WEEK, total } from "./data";
import { resetText } from "./Home";

const MAX_NOTICE = 160;

/** A fresh set: each circuit moves by up to two problems; empty circuits stay empty. */
function freshCounts(counts: Counts): Counts {
  const next = { ...counts };
  for (const c of CIRCUITS) {
    if (counts[c.id] === 0) continue;
    next[c.id] = Math.max(1, counts[c.id] + Math.floor(Math.random() * 5) - 2);
  }
  return next;
}

export function WallAdmin() {
  const [data] = useSim<State>();
  return (
    <div className="simk-stack">
      <NoticeEditor />
      <h2 className="st-o-dayname">Sectors</h2>
      <div className="st-o-sessions">
        {[...data.sectors]
          .sort((a, b) => a.no - b.no)
          .map((s) => (
            <SectorAdmin key={s.id} sector={s} />
          ))}
      </div>
    </div>
  );
}

function NoticeEditor() {
  const [data, update] = useSim<State>();
  const { base } = useSimInfo();
  const uid = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const text = draft ?? data.notice.text;
  const dirty = draft !== null && draft.trim() !== data.notice.text;

  function save() {
    if (draft === null) return;
    const next = draft.trim().slice(0, MAX_NOTICE);
    update((d) => ({ ...d, notice: { ...d.notice, text: next } }));
    setDraft(null);
    setSaved(true);
  }

  return (
    <section className="simk-card" aria-labelledby={`${uid}-h`}>
      <h2 id={`${uid}-h`}>
        <span>Home page notice</span>
        {data.notice.on && data.notice.text.trim() ? <Pill tone="ok">Showing</Pill> : <Pill tone="muted">Hidden</Pill>}
      </h2>
      <p>One line across the top of the home page: closures, holiday hours, a reset.</p>
      <form
        className="st-o-notice"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="simk-field">
          <label className="simk-label" htmlFor={`${uid}-t`}>
            Notice text
          </label>
          <textarea
            id={`${uid}-t`}
            className="simk-input st-o-textarea"
            rows={2}
            maxLength={MAX_NOTICE}
            value={text}
            aria-describedby={`${uid}-n`}
            onChange={(e) => {
              setDraft(e.target.value);
              setSaved(false);
            }}
          />
          <p id={`${uid}-n`} className="simk-muted">{`${text.length} of ${MAX_NOTICE} characters`}</p>
        </div>
        <div className="st-o-notice-row">
          <Switch
            checked={data.notice.on}
            onChange={(on) => update((d) => ({ ...d, notice: { ...d.notice, on } }))}
            label="Show on the home page"
          />
          <div className="st-o-notice-actions">
            <button type="submit" className="simk-btn" data-variant="primary" disabled={!dirty}>
              Save notice
            </button>
            <Link href={base} className="simk-btn">
              View the home page
            </Link>
          </div>
        </div>
        <p className="simk-muted" role="status">
          {saved ? "Saved. The home page shows the new text now." : dirty ? "Not saved yet." : ""}
        </p>
      </form>
    </section>
  );
}

function SectorAdmin({ sector: s }: { sector: Sector }) {
  const [data, update] = useSim<State>();
  const today = useToday();
  const uid = useId();

  function setSector(patch: Partial<Sector>) {
    update((d) => ({ ...d, sectors: d.sectors.map((x) => (x.id === s.id ? { ...x, ...patch } : x)) }));
  }

  function reset() {
    const seq = Math.max(...data.sectors.map((x) => x.seq)) + 1;
    setSector({ resetAgo: 0, seq, yours: true, counts: freshCounts(s.counts) });
  }

  return (
    <article className="simk-card st-o-sector" aria-labelledby={`${uid}-h`}>
      <h3 id={`${uid}-h`} className="st-o-session-h">
        <span>{`${s.no}. ${s.name}`}</span>
        <span className="simk-muted">{s.angle}</span>
      </h3>
      <p className="st-o-fill">
        <span>{`${resetText(s, today)} · ${total(s.counts)} problems`}</span>{" "}
        {s.resetAgo === 0 ? <Pill tone="new">{s.yours ? "Reset by you" : "Reset today"}</Pill> : null}
      </p>
      <CircuitCounts counts={s.counts} />
      <div className="st-o-controls">
        <button type="button" className="simk-btn" data-variant="primary" onClick={reset} aria-describedby={`${uid}-h`}>
          Reset today
        </button>
        <div className="simk-field st-o-next">
          <label className="simk-label" htmlFor={`${uid}-next`}>
            Next reset
          </label>
          <select
            id={`${uid}-next`}
            className="simk-input"
            value={s.next}
            onChange={(e) => setSector({ next: Number(e.target.value) })}
          >
            {WEEK.map((d) => (
              <option key={d} value={d}>
                {DAYS[d]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </article>
  );
}
