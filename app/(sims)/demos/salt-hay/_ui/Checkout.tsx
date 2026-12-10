"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { X } from "@/components/ui/icons";
import { simCode, useAnnounce, useSimInfo, useSimReady } from "../../_kit/store";
import { SimPay } from "../../_kit/SimPay";
import type { Order } from "../state";
import {
  DELIVERY_FEE,
  DELIVERY_HOURS,
  STREET,
  VARIETIES,
  WINDOW_CAPACITY,
  describeLine,
  isVariety,
  lineCents,
  lineDozens,
  price,
  productName,
  unitOf,
} from "./catalog";
import { dozensBy, useHarvestDays, useShopState } from "./hooks";
import { ClosedNotice, leftLabel } from "./Live";
import { Stepper } from "./Shop";

type Method = "pickup" | "delivery";

export function Checkout() {
  const { base } = useSimInfo();
  const ready = useSimReady();
  const router = useRouter();
  const announce = useAnnounce();
  const days = useHarvestDays();
  const { data, update, left, soldOut, open } = useShopState();
  const uid = useId();

  const [method, setMethod] = useState<Method>("pickup");
  const [harvest, setHarvest] = useState(0);
  const [win, setWin] = useState<"a" | "b" | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [placing, setPlacing] = useState<string | null>(null);

  if (!ready) return <div className="sh-wait" />;
  if (placing) {
    return (
      <p className="sh-wait" role="status">
        Order {placing} is placed. Opening your order&hellip;
      </p>
    );
  }
  if (data.cart.length === 0) {
    const last = data.orders.find((o) => o.code === data.lastOrder);
    return (
      <div className="sh-empty">
        <h2>Your cart is empty.</h2>
        <p>Tonight&rsquo;s oysters, knives and mignonette are in the shop. Orders close at 8 pm.</p>
        <div className="sh-actions">
          <Link href={`${base}/shop`} className="sh-btn" data-variant="primary">
            Go to the shop
          </Link>
          {last ? (
            <Link href={`${base}/order`} className="sh-btn">
              See order {last.code}
            </Link>
          ) : null}
        </div>
      </div>
    );
  }

  const booked = (h: number, w: "a" | "b") =>
    data.orders.filter((o) => o.method === "pickup" && o.harvest === h && o.window === w).length;
  const placesLeft = (h: number, w: "a" | "b") => Math.max(0, WINDOW_CAPACITY - booked(h, w));

  const wanted = dozensBy(data.cart);
  const subtotal = data.cart.reduce((s, l) => s + lineCents(l), 0);
  const fee = method === "delivery" ? DELIVERY_FEE : 0;
  const total = subtotal + fee;
  const day = days[harvest] ?? days[0]!;
  const stockTrouble = VARIETIES.filter((v) => wanted[v.id] > 0 && (soldOut(v.id) || wanted[v.id] > left(v.id)));

  const missing: string[] = [];
  if (stockTrouble.length) missing.push("fewer oysters than tonight’s count");
  if (method === "pickup" && (!win || placesLeft(harvest, win) === 0)) missing.push("a pickup window");
  if (method === "delivery" && address.trim().length < 6) missing.push("a delivery address");
  if (!name.trim()) missing.push("your name");
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) missing.push("an email address");
  if (phone.replace(/\D/g, "").length < 10) missing.push("a phone number");
  const valid = open && missing.length === 0;

  const setQty = (i: number, qty: number) =>
    update((d) => ({ ...d, cart: d.cart.map((l, j) => (j === i ? { ...l, qty } : l)) }));
  const remove = (i: number) => update((d) => ({ ...d, cart: d.cart.filter((_, j) => j !== i) }));

  const when =
    method === "pickup"
      ? win
        ? `${day.name}${day.date ? `, ${day.date}` : ""}, ${day.windows[win === "b" ? 1 : 0]}, at the dock`
        : `${day.name}${day.date ? `, ${day.date}` : ""}: choose a window`
      : `${day.name}${day.date ? `, ${day.date}` : ""}, delivered ${DELIVERY_HOURS}`;

  function pay() {
    if (!valid) return;
    const code = `SH-${simCode()}`;
    const order: Order = {
      code,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      harvest,
      dayLabel: day.date ? `${day.name}, ${day.date}` : day.name,
      method,
      ...(method === "pickup" ? { window: win!, windowLabel: day.windows[win === "b" ? 1 : 0] } : { address: address.trim() }),
      lines: data.cart.map((l) => ({ ...l, cents: unitOf(l.id, l.unit).cents })),
      feeCents: fee,
      totalCents: total,
      status: "new",
      yours: true,
    };
    setPlacing(code);
    update((d) => {
      const stock = { ...d.stock };
      for (const l of d.cart) {
        if (isVariety(l.id)) stock[l.id] = { ...stock[l.id], dozens: Math.max(0, stock[l.id].dozens - lineDozens(l)) };
      }
      return { ...d, stock, cart: [], orders: [order, ...d.orders], lastOrder: code };
    });
    announce(`Order ${code} is on the harvest sheet.`);
    router.push(`${base}/order`);
  }

  return (
    <div className="sh-checkout">
      <div className="sh-checkout-main">
        <ClosedNotice />

        <section aria-labelledby={`${uid}-items`} className="sh-panel">
          <h2 id={`${uid}-items`}>In your cart</h2>
          <ul className="sh-lines">
            {data.cart.map((l, i) => {
              const u = unitOf(l.id, l.unit);
              const v = isVariety(l.id) ? l.id : null;
              const others = v ? wanted[v] - lineDozens(l) : 0;
              const max = v ? Math.max(1, Math.floor((left(v) - others) / u.dozens)) : 12;
              const trouble = v ? soldOut(v) || wanted[v] > left(v) : false;
              return (
                <li key={`${l.id}-${l.unit}`}>
                  <div className="sh-line-name">
                    <strong>{productName(l.id)}</strong>
                    <span>
                      {u.label}, {price(u.cents, true)}
                    </span>
                    {trouble && v ? (
                      <span className="sh-warn">
                        {soldOut(v)
                          ? "Sold out since you added it. Remove it to check out."
                          : `${leftLabel(v, left(v))}. Lower the amount to check out.`}
                      </span>
                    ) : null}
                  </div>
                  <Stepper value={l.qty} max={Math.max(max, 1)} onChange={(q) => setQty(i, q)} label={`How many, ${productName(l.id)}`} />
                  <span className="sh-line-total">{price(lineCents(l))}</span>
                  <button type="button" className="sh-iconbtn" onClick={() => remove(i)} aria-label={`Remove ${describeLine(l)}`}>
                    <X aria-hidden="true" strokeWidth={1.75} />
                  </button>
                </li>
              );
            })}
          </ul>
          <Link href={`${base}/shop`} className="sh-textlink">
            Keep shopping
          </Link>
        </section>

        <section aria-labelledby={`${uid}-when`} className="sh-panel">
          <h2 id={`${uid}-when`}>Collection</h2>
          <fieldset className="sh-choices" data-cols="2">
            <legend>How you get them</legend>
            <label className="sh-choice">
              <input type="radio" name={`${uid}-method`} checked={method === "pickup"} onChange={() => setMethod("pickup")} />
              <span>
                <strong>Pick up at the dock</strong>
                <small>Free. {STREET}, two windows a day.</small>
              </span>
            </label>
            <label className="sh-choice">
              <input type="radio" name={`${uid}-method`} checked={method === "delivery"} onChange={() => setMethod("delivery")} />
              <span>
                <strong>Shore delivery, {price(DELIVERY_FEE, true)}</strong>
                <small>Port Wren and within 10 miles of the dock.</small>
              </span>
            </label>
          </fieldset>

          <fieldset className="sh-choices" data-cols="4">
            <legend>Harvest day</legend>
            {days.map((d) => (
              <label className="sh-choice" key={d.index}>
                <input
                  type="radio"
                  name={`${uid}-day`}
                  checked={harvest === d.index}
                  onChange={() => {
                    setHarvest(d.index);
                    if (win && placesLeft(d.index, win) === 0) setWin(null);
                  }}
                />
                <span>
                  <strong>{d.name}</strong>
                  {d.date ? <small>{d.date}</small> : null}
                </span>
              </label>
            ))}
          </fieldset>

          {method === "pickup" ? (
            <fieldset className="sh-choices" data-cols="2">
              <legend>Pickup window on {day.name}</legend>
              {(["a", "b"] as const).map((w, i) => {
                const places = placesLeft(harvest, w);
                return (
                  <label className="sh-choice" key={w}>
                    <input
                      type="radio"
                      name={`${uid}-win`}
                      checked={win === w}
                      disabled={places === 0}
                      onChange={() => setWin(w)}
                    />
                    <span>
                      <strong>{day.windows[i]}</strong>
                      <small>{places === 0 ? "Full" : `${places} of ${WINDOW_CAPACITY} places left`}</small>
                    </span>
                  </label>
                );
              })}
            </fieldset>
          ) : (
            <div className="sh-field">
              <label htmlFor={`${uid}-addr`}>Delivery address</label>
              <input
                id={`${uid}-addr`}
                className="sh-input"
                autoComplete="street-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street and house number, Port Wren"
              />
              <p className="sh-hint">
                Delivered {DELIVERY_HOURS} on {day.name}, in Port Wren or within 10 miles of the dock. Oysters come on ice in a
                waxed box; tell us in your reply email if we should leave it in the shade.
              </p>
            </div>
          )}
        </section>

        <section aria-labelledby={`${uid}-you`} className="sh-panel">
          <h2 id={`${uid}-you`}>Your details</h2>
          <div className="sh-fields">
            <div className="sh-field">
              <label htmlFor={`${uid}-name`}>Name</label>
              <input id={`${uid}-name`} className="sh-input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="sh-field">
              <label htmlFor={`${uid}-email`}>Email</label>
              <input
                id={`${uid}-email`}
                className="sh-input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="sh-field">
              <label htmlFor={`${uid}-phone`}>Phone</label>
              <input
                id={`${uid}-phone`}
                className="sh-input"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
          <p className="sh-hint">We text you if the tide or the weather moves your pickup. Nothing else.</p>
        </section>
      </div>

      <aside className="sh-checkout-side" aria-labelledby={`${uid}-sum`}>
        <div className="sh-summary">
          <h2 id={`${uid}-sum`}>Order summary</h2>
          <ul>
            {data.cart.map((l) => (
              <li key={`${l.id}-${l.unit}`}>
                <span>{describeLine(l)}</span>
                <span>{price(lineCents(l))}</span>
              </li>
            ))}
          </ul>
          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd>{price(subtotal)}</dd>
            </div>
            <div>
              <dt>{method === "delivery" ? "Shore delivery" : "Dock pickup"}</dt>
              <dd>{fee ? price(fee) : "Free"}</dd>
            </div>
            <div className="sh-total">
              <dt>Total</dt>
              <dd>{price(total)}</dd>
            </div>
          </dl>
          <p className="sh-when">{when}</p>
        </div>
        <SimPay amount={price(total)} label="Pay" onPay={pay} disabled={!valid}>
          <p className="sh-missing" aria-live="polite">
            {!open
              ? "Online orders are paused for tonight."
              : missing.length
                ? `Still needed: ${missing.join(", ")}.`
                : "Ready when you are."}
          </p>
        </SimPay>
      </aside>
    </div>
  );
}
