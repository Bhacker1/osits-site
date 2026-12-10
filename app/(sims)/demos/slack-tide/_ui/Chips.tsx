import type { Counts } from "../state";
import { CIRCUITS } from "./data";

/**
 * Grade chips: the only place (with the wall plan) where the circuit
 * colours appear. Each one carries its name as text, never colour alone.
 */
export function CircuitCounts({ counts }: { counts: Counts }) {
  return (
    <ul className="st-chips">
      {CIRCUITS.map((c) => (
        <li key={c.id} className="st-chip" data-circuit={c.id} data-empty={counts[c.id] === 0 || undefined}>
          <span className="st-chip-swatch" aria-hidden="true" />{" "}
          <span className="st-chip-name">{c.label}</span>{" "}
          <span className="st-chip-count">{`${counts[c.id]}`}</span>
          <span className="st-vh">{` problems, ${c.grades}`}</span>
        </li>
      ))}
    </ul>
  );
}

export function CircuitLegend() {
  return (
    <ul className="st-legend">
      {CIRCUITS.map((c) => (
        <li key={c.id} className="st-chip" data-circuit={c.id}>
          <span className="st-chip-swatch" aria-hidden="true" />{" "}
          <span className="st-chip-name">{c.label}</span>{" "}
          <span className="st-chip-grade">{c.grades}</span>
        </li>
      ))}
    </ul>
  );
}
