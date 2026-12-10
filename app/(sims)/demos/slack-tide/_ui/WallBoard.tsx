"use client";

import { useSim, useToday } from "../../_kit/store";
import type { State } from "../state";
import { CircuitCounts, CircuitLegend } from "./Chips";
import { DAYS, total } from "./data";
import { FloorPlan } from "./FloorPlan";
import { resetText } from "./Home";

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function WallBoard() {
  const [data] = useSim<State>();
  const today = useToday();
  const sectors = [...data.sectors].sort((a, b) => a.no - b.no);

  return (
    <>
      <div className="st-plan-grid">
        <figure className="st-plan-figure">
          <FloorPlan sectors={sectors} orientation="wide" />
          <FloorPlan sectors={sectors} orientation="tall" />
          <figcaption className="st-vh">Floor plan of the six wall sectors. Details for each are listed below.</figcaption>
        </figure>
        <div className="st-plan-key">
          <h2 className="st-h3">Circuits</h2>
          <p className="st-muted">
            Every problem is tagged with a circuit colour. Start a circuit or two below where you climb elsewhere.
          </p>
          <CircuitLegend />
          <p className="st-plan-fresh">
            <span className="st-plan-fresh-badge" aria-hidden="true">
              1
            </span>
            A filled number means the sector was reset in the last week.
          </p>
          <ol className="st-plan-index">
            {sectors.map((s) => (
              <li key={s.id}>
                <a href={`#sector-${s.id}`}>
                  <span className="st-sector-no" aria-hidden="true">
                    {String(s.no).padStart(2, "0")}
                  </span>{" "}
                  {s.name}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <ul className="st-sectors">
        {sectors.map((s) => (
          <li key={s.id} id={`sector-${s.id}`} className="st-sector" data-fresh={s.resetAgo < 7 || undefined}>
            <div className="st-sector-head">
              <span className="st-sector-no" aria-hidden="true">
                {String(s.no).padStart(2, "0")}
              </span>
              <h2 className="st-sector-name">{s.name}</h2>
              {s.resetAgo === 0 ? <span className="st-tag">New today</span> : null}
            </div>
            <dl className="st-sector-facts">
              <div>
                <dt>Angle</dt>
                <dd>{s.angle}</dd>
              </div>
              <div>
                <dt>Height</dt>
                <dd>{s.height}</dd>
              </div>
              <div>
                <dt>Last reset</dt>
                <dd>{capital(resetText(s, today).replace(/^Reset /, ""))}</dd>
              </div>
              <div>
                <dt>Next reset</dt>
                <dd>{DAYS[s.next]}</dd>
              </div>
            </dl>
            <p className="st-sector-total">{`${total(s.counts)} problems`}</p>
            <CircuitCounts counts={s.counts} />
          </li>
        ))}
      </ul>
    </>
  );
}
