"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus } from "@/components/ui/icons";
import { useSimInfo } from "../../_kit/store";
import { describeLine, EXTRAS, price, unitOf, variety, type ExtraId, type ProductId, type UnitId, type VarietyId } from "./catalog";
import { useShopState } from "./hooks";
import { leftLabel } from "./Live";

export function Stepper({
  value,
  min = 1,
  max,
  onChange,
  label,
  disabled,
}: {
  value: number;
  min?: number;
  max: number;
  onChange: (next: number) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div className="sh-stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={disabled || value <= min} aria-label="One fewer">
        <Minus aria-hidden="true" strokeWidth={2} />
      </button>
      <span className="sh-stepper-val" aria-live="polite" aria-atomic="true">
        {value}
      </span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={disabled || value >= max} aria-label="One more">
        <Plus aria-hidden="true" strokeWidth={2} />
      </button>
    </div>
  );
}

function useAdd(id: ProductId) {
  const { update } = useShopState();
  const [added, setAdded] = useState<string | null>(null);
  function add(unit: UnitId, qty: number) {
    update((d) => {
      const i = d.cart.findIndex((l) => l.id === id && l.unit === unit);
      const cart = i >= 0 ? d.cart.map((l, j) => (j === i ? { ...l, qty: l.qty + qty } : l)) : [...d.cart, { id, unit, qty }];
      return { ...d, cart };
    });
    setAdded(`Added ${describeLine({ id, unit, qty })} to your cart.`);
  }
  return { added, add };
}

function Added({ text }: { text: string | null }) {
  const { base } = useSimInfo();
  return (
    <p className="sh-buy-msg" role="status">
      {text ? (
        <>
          {text}{" "}
          <Link href={`${base}/cart`} className="sh-textlink">
            View cart
          </Link>
        </>
      ) : null}
    </p>
  );
}

/** Stock line, size chooser, quantity and the add button for one variety. */
export function ProductControls({ id }: { id: VarietyId }) {
  const { inCart, left, soldOut, open } = useShopState();
  const v = variety(id);
  const [unit, setUnit] = useState<UnitId>("dozen");
  const [qty, setQty] = useState(1);
  const { added, add } = useAdd(id);

  const u = unitOf(id, unit);
  const out = soldOut(id);
  const room = Math.max(0, left(id) - inCart[id]);
  const maxQty = Math.floor(room / u.dozens);
  const shown = Math.min(qty, Math.max(1, maxQty));
  const canAdd = open && !out && maxQty >= 1;

  return (
    <div className="sh-buy">
      <p className="sh-stockline" data-out={out ? "" : undefined}>
        <span className="sh-dot" aria-hidden="true" />
        {out ? "Sold out for tonight" : leftLabel(id, left(id))}
        {inCart[id] > 0 ? (
          <span className="sh-incart">
            ({inCart[id]} {id === "smoked" ? "jars" : "dozen"} in your cart)
          </span>
        ) : null}
      </p>
      <fieldset className="sh-seg" disabled={out}>
        <legend>Sold by the</legend>
        {v.units.map((un) => (
          <label key={un.id}>
            <input
              type="radio"
              name={`sh-unit-${id}`}
              checked={unit === un.id}
              onChange={() => {
                setUnit(un.id);
                setQty(1);
              }}
            />
            <span>
              {un.label}{" "}
              <small>{price(un.cents, true)}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="sh-buy-row">
        <Stepper value={shown} max={Math.max(1, maxQty)} onChange={setQty} label={`How many, ${v.name}`} disabled={!canAdd} />
        <button
          type="button"
          className="sh-btn"
          data-variant="primary"
          disabled={!canAdd}
          onClick={() => {
            add(unit, shown);
            setQty(1);
          }}
        >
          {out ? "Sold out" : `Add to cart, ${price(u.cents * shown, true)}`}
        </button>
      </div>
      {!out && open && maxQty < 1 ? (
        <p className="sh-buy-msg">
          {u.dozens > 1 ? "Not enough left tonight for a full one; try a smaller size." : "The rest of tonight’s count is in your cart."}
        </p>
      ) : (
        <Added text={added} />
      )}
    </div>
  );
}

export function ExtraControls({ id }: { id: ExtraId }) {
  const { open } = useShopState();
  const extra = EXTRAS.find((e) => e.id === id)!;
  const [qty, setQty] = useState(1);
  const { added, add } = useAdd(id);
  return (
    <div className="sh-buy">
      <div className="sh-buy-row">
        <Stepper value={qty} max={6} onChange={setQty} label={`How many, ${extra.name}`} disabled={!open} />
        <button
          type="button"
          className="sh-btn"
          data-variant="primary"
          disabled={!open}
          onClick={() => {
            add("each", qty);
            setQty(1);
          }}
        >
          Add to cart, {price(extra.unit.cents * qty, true)}
        </button>
      </div>
      <Added text={added} />
    </div>
  );
}
