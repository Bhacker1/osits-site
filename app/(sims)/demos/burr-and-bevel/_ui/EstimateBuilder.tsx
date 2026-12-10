"use client";

import { useRouter } from "next/navigation";
import { useSim, useSimInfo } from "../../_kit/store";
import type { State } from "../state";
import {
  countOf,
  dollars,
  groups,
  itemById,
  itemsIn,
  plural,
  stepEstimate,
  toLines,
  totalOf,
  turnaround,
  turnaroundPolicy,
  type ItemId,
} from "./data";
import { Stepper } from "./Stepper";

/**
 * The estimate builder on Prices: a stepper per item, a running total, the
 * turnaround for this list, and "Send this as a request", which carries the
 * list (kept in the demo's state) to the request page.
 */
export function EstimateBuilder() {
  const [data, update] = useSim<State>();
  const { base } = useSimInfo();
  const router = useRouter();
  const lines = toLines(data.estimate);
  const count = countOf(lines);
  const total = totalOf(lines);

  const step = (id: ItemId, delta: number) => update((d) => ({ ...d, estimate: stepEstimate(d.estimate, id, delta) }));
  const clear = () => update((d) => ({ ...d, estimate: {} }));

  return (
    <div className="bb-est-grid">
      <div className="bb-est-list">
        {groups.map((g) => (
          <section key={g.id} className="bb-est-group" aria-labelledby={`bb-est-${g.id}`}>
            <h3 id={`bb-est-${g.id}`} className="bb-est-gh">
              {g.name}
            </h3>
            <ul>
              {itemsIn(g.id).map((item) => {
                const qty = data.estimate[item.id] ?? 0;
                const nameId = `bb-est-item-${item.id}`;
                return (
                  <li key={item.id} className="bb-est-row" data-on={qty > 0 ? "" : undefined}>
                    <span id={nameId} className="bb-est-name">
                      {item.short}
                    </span>{" "}
                    <span className="bb-est-price">{dollars(item.price)}</span>
                    <Stepper
                      label={item.short.toLowerCase()}
                      qty={qty}
                      labelledBy={nameId}
                      onStep={(delta) => step(item.id, delta)}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <aside className="bb-est-sum" aria-labelledby="bb-sum-h">
        <h3 id="bb-sum-h" className="bb-sum-h">
          Your list
        </h3>
        <div className="bb-sum-figures" aria-live="polite" aria-atomic="true">
          <p className="bb-sum-count">{plural(count, "item")}</p>
          <p className="bb-sum-total">
            <span className="bb-sr">Total </span>
            {dollars(total)}
          </p>
          <p className="bb-sum-turn">{turnaround(lines)}</p>
        </div>
        {lines.length > 0 ? (
          <ul className="bb-sum-lines">
            {lines.map((l) => {
              const item = itemById(l.id);
              return (
                <li key={l.id}>
                  <span>
                    {l.qty} × {item.short}
                  </span>{" "}
                  <span className="bb-sum-amt">{dollars(item.price * l.qty)}</span>
                </li>
              );
            })}
          </ul>
        ) : null}
        <div className="bb-sum-actions">
          <button
            type="button"
            className="bb-btn"
            data-variant="primary"
            aria-disabled={count === 0 || undefined}
            aria-describedby={count === 0 ? "bb-sum-empty" : undefined}
            onClick={() => {
              if (count > 0) router.push(`${base}/request`);
            }}
          >
            Send this as a request
          </button>
          {count === 0 ? (
            <p id="bb-sum-empty" className="bb-sum-empty">
              Add at least one item to send it.
            </p>
          ) : (
            <button type="button" className="bb-btn" data-variant="quiet" onClick={clear}>
              Clear the list
            </button>
          )}
        </div>
        <div className="bb-sum-policy">
          <h4 className="bb-sum-ph">Turnaround</h4>
          <ul>
            {turnaroundPolicy.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
