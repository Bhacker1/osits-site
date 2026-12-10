"use client";

import { MAX_QTY } from "./data";

/**
 * − qty + for one item. The buttons stay focusable at the limits
 * (aria-disabled), so a keyboard user pressing − down to zero keeps focus.
 */
export function Stepper({
  label,
  qty,
  onStep,
  labelledBy,
}: {
  /** The item, lower case: "chef’s knife". */
  label: string;
  qty: number;
  /** Called with +1 or -1; the caller applies it to the latest state. */
  onStep: (delta: 1 | -1) => void;
  /** Id of the element naming the item. */
  labelledBy: string;
}) {
  const atMin = qty <= 0;
  const atMax = qty >= MAX_QTY;
  return (
    <div className="bb-step" role="group" aria-labelledby={labelledBy}>
      <button
        type="button"
        className="bb-step-btn"
        aria-label={`Remove one ${label}`}
        aria-disabled={atMin || undefined}
        onClick={() => {
          if (!atMin) onStep(-1);
        }}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 8h10" />
        </svg>
      </button>
      <span className="bb-step-qty" data-zero={atMin ? "" : undefined}>
        {qty}
      </span>
      <button
        type="button"
        className="bb-step-btn"
        aria-label={`Add one ${label}`}
        aria-disabled={atMax || undefined}
        onClick={() => {
          if (!atMax) onStep(1);
        }}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 8h10M8 3v10" />
        </svg>
      </button>
    </div>
  );
}
