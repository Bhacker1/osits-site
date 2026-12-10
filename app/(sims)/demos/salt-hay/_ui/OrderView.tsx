"use client";

import Link from "next/link";
import { useSim, useSimInfo, useSimReady } from "../../_kit/store";
import type { OrderStatus, State } from "../state";
import { DELIVERY_HOURS, PHONE, PHONE_HREF, STREET, TOWN, describeLine, lineCents, price } from "./catalog";
import { orderDay, orderWindow, useHarvestDays } from "./hooks";

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: "new", label: "On the harvest sheet" },
  { status: "packed", label: "Pulled and packed on ice" },
  { status: "handed", label: "Handed over" },
];

export function OrderView() {
  const ready = useSimReady();
  const { base } = useSimInfo();
  const [data] = useSim<State>();
  const days = useHarvestDays();

  if (!ready) return <div className="sh-wait" />;
  const order = data.orders.find((o) => o.code === data.lastOrder);

  if (!order) {
    return (
      <div className="sh-empty">
        <h2>No order yet in this visit.</h2>
        <p>
          When you check out, your order shows up here: its code, what you ordered, and when and where to collect it. Orders
          close at 8 pm for the next morning&rsquo;s low tide.
        </p>
        <div className="sh-actions">
          <Link href={`${base}/shop`} className="sh-btn" data-variant="primary">
            See tonight&rsquo;s harvest
          </Link>
          <Link href={`${base}/visit`} className="sh-btn">
            How pickup works
          </Link>
        </div>
      </div>
    );
  }

  const step = STEPS.findIndex((s) => s.status === order.status);
  const first = order.name.split(" ")[0];
  const dayLabel = order.dayLabel ?? orderDay(order, days);
  const windowLabel = order.windowLabel ?? orderWindow(order, days);

  return (
    <div className="sh-order">
      <div className="sh-order-head">
        <p className="sh-order-code">
          <span>Order</span> <strong>{order.code}</strong>
        </p>
        <p>
          Thank you, {first}. Your order is on the harvest sheet for {dayLabel}. Keep this code handy; it&rsquo;s how we find
          your box.
        </p>
        <ol className="sh-progress" aria-label="Order status">
          {STEPS.map((s, i) => (
            <li key={s.status} data-done={i <= step ? "" : undefined} aria-current={i === step ? "step" : undefined}>
              {s.label}
            </li>
          ))}
        </ol>
      </div>

      <div className="sh-order-grid">
        <section className="sh-panel" aria-labelledby="sh-o-when">
          <h2 id="sh-o-when">When and where</h2>
          {order.method === "pickup" ? (
            <dl className="sh-facts">
              <div>
                <dt>Day</dt>
                <dd>{dayLabel}</dd>
              </div>
              <div>
                <dt>Window</dt>
                <dd>{windowLabel}</dd>
              </div>
              <div>
                <dt>Place</dt>
                <dd>
                  The pickup table at the end of the dock, {STREET}, {TOWN}
                </dd>
              </div>
            </dl>
          ) : (
            <dl className="sh-facts">
              <div>
                <dt>Day</dt>
                <dd>{dayLabel}</dd>
              </div>
              <div>
                <dt>Between</dt>
                <dd>{DELIVERY_HOURS}</dd>
              </div>
              <div>
                <dt>To</dt>
                <dd>{order.address}</dd>
              </div>
            </dl>
          )}
          <p className="sh-hint">
            If the weather moves the harvest, we text {order.phone || "you"} the evening before. Questions:{" "}
            <a href={PHONE_HREF}>{PHONE}</a>.
          </p>
        </section>

        <section className="sh-panel" aria-labelledby="sh-o-bring">
          <h2 id="sh-o-bring">What to bring</h2>
          {order.method === "pickup" ? (
            <ul className="sh-ticks">
              <li>Your order code, {order.code}. Say it at the table, or show this page.</li>
              <li>A cooler or a sturdy bag. If you&rsquo;re driving more than half an hour, bring an ice pack too.</li>
              <li>Shoes you don&rsquo;t mind getting damp. The dock boards stay wet after the tide.</li>
            </ul>
          ) : (
            <ul className="sh-ticks">
              <li>Someone at home between 1 and 5, or a shaded spot by the door. The box comes on ice.</li>
              <li>Room in the fridge for a box about the size of a shoebox.</li>
            </ul>
          )}
        </section>

        <section className="sh-panel" aria-labelledby="sh-o-items">
          <h2 id="sh-o-items">What you ordered</h2>
          <ul className="sh-receipt">
            {order.lines.map((l) => (
              <li key={`${l.id}-${l.unit}`}>
                <span>{describeLine(l)}</span>
                <span>{price(lineCents(l))}</span>
              </li>
            ))}
            {order.feeCents ? (
              <li>
                <span>Shore delivery</span>
                <span>{price(order.feeCents)}</span>
              </li>
            ) : null}
            <li className="sh-total">
              <span>Paid</span>
              <span>{price(order.totalCents)}</span>
            </li>
          </ul>
        </section>

        <section className="sh-panel" aria-labelledby="sh-o-keep">
          <h2 id="sh-o-keep">Keeping them until you eat them</h2>
          <ol className="sh-numbered">
            <li>Into the fridge as soon as you&rsquo;re home, cup side down, so they hold their liquor.</li>
            <li>Cover them with a damp towel. Never put them in water or in a sealed bag or box: they need air.</li>
            <li>They keep for up to a week, but they&rsquo;re best in the first few days.</li>
            <li>Before you eat one, it should be shut tight or close when tapped. If it stays open, throw it out.</li>
          </ol>
          <Link href={`${base}/farm#shucking`} className="sh-textlink">
            How to shuck them
          </Link>
        </section>
      </div>
    </div>
  );
}
