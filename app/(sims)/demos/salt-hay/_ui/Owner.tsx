"use client";

import { Fragment, useState } from "react";
import { ChevronDown } from "@/components/ui/icons";
import { OwnerPage, Pill, Stat, Switch } from "../../_kit/owner";
import { useSim, useToday } from "../../_kit/store";
import type { Order, OrderStatus, State } from "../state";
import { DELIVERY_HOURS, SHARE_PRICES, VARIETIES, describeLine, isVariety, lineDozens, price, unitOf } from "./catalog";
import { orderDay, orderWindow, useHarvestDays } from "./hooks";
import { leftLabel } from "./Live";
import { nextPickup, planLabel } from "./ShareForm";

const STATUS: Record<OrderStatus, { label: string; tone: "new" | "ok" | "muted" | "warn" }> = {
  new: { label: "New", tone: "new" },
  packed: { label: "Packed", tone: "muted" },
  handed: { label: "Handed over", tone: "ok" },
};
const NEXT: Record<OrderStatus, OrderStatus | null> = { new: "packed", packed: "handed", handed: null };

function useOrders() {
  const [data, update] = useSim<State>();
  const setStatus = (code: string, status: OrderStatus) =>
    update((d) => ({ ...d, orders: d.orders.map((o) => (o.code === code ? { ...o, status } : o)) }));
  return { data, update, setStatus };
}

function Yours({ order }: { order: Order }) {
  return order.yours ? (
    <>
      {" "}
      <Pill tone="new">From your visit</Pill>
    </>
  ) : null;
}

const itemsLine = (o: Order) => o.lines.map(describeLine).join(", ");

/* ---------------------------------------------------------------- Today */

export function OwnerToday() {
  const { data, setStatus } = useOrders();
  const days = useHarvestDays();
  const mine = data.orders.find((o) => o.code === data.lastOrder);
  const [picked, setPicked] = useState<number | null>(null);
  const h = picked ?? (mine && mine.harvest >= 0 ? mine.harvest : 0);
  const day = days[h] ?? days[0]!;

  const orders = data.orders.filter((o) => o.harvest === h);
  const open = orders.filter((o) => o.status !== "handed");
  const pickups = orders.filter((o) => o.method === "pickup");
  const deliveries = orders.filter((o) => o.method === "delivery");
  const takings = orders.reduce((s, o) => s + o.totalCents, 0);

  const sheet = VARIETIES.map((v) => {
    let dozens = 0;
    let bags = 0;
    let pieces = 0;
    for (const o of open)
      for (const l of o.lines)
        if (l.id === v.id) {
          if (l.unit === "bag") bags += l.qty;
          else dozens += l.qty;
          pieces += unitOf(l.id, l.unit).pieces * l.qty;
        }
    return { v, dozens, bags, pieces };
  });
  const fresh = sheet.filter((r) => r.v.id !== "smoked");
  const toPull = open.reduce(
    (s, o) => s + o.lines.reduce((t, l) => t + (isVariety(l.id) && l.id !== "smoked" ? lineDozens(l) : 0), 0),
    0,
  );
  const piecesToPull = fresh.reduce((s, r) => s + r.pieces, 0);

  const groups: { title: string; note: string; list: Order[] }[] = [
    { title: day.windows[0], note: "First pickup window", list: pickups.filter((o) => o.window !== "b") },
    { title: day.windows[1], note: "Second pickup window", list: pickups.filter((o) => o.window === "b") },
    { title: "Shore delivery", note: DELIVERY_HOURS, list: deliveries },
  ];

  return (
    <OwnerPage
      title="Today"
      lede={`The harvest sheet and the pickups for ${day.weekday === null ? "the next harvest" : `${day.name}, ${day.date}`}. Orders close at 8 pm the night before.`}
    >
      <div className="sh-o-days" role="group" aria-label="Harvest day">
        {days.map((d) => {
          const n = data.orders.filter((o) => o.harvest === d.index).length;
          return (
            <button key={d.index} type="button" className="simk-btn" aria-pressed={d.index === h} onClick={() => setPicked(d.index)}>
              {d.name}
              <span className="sh-o-count">
                {n} {n === 1 ? "order" : "orders"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="simk-grid">
        <Stat label="Orders on this harvest" value={orders.length} note={`${open.length} still to hand over`} />
        <Stat label="Dozens to pull" value={toPull} note={`${piecesToPull} oysters off the flats`} />
        <Stat label="Pickups and deliveries" value={`${pickups.length} + ${deliveries.length}`} note="At the dock, then on the road" />
        <Stat label="Takings" value={price(takings, true)} note="Paid online at checkout" />
      </div>

      <div className="simk-cols">
        <section className="simk-card" aria-labelledby="sh-o-pick">
          <h2 id="sh-o-pick">Pickups and deliveries</h2>
          {groups.map((g) => (
            <div key={g.title} className="sh-o-group">
              <h3>
                {g.title} <span className="simk-muted">{g.note}</span>
              </h3>
              {g.list.length === 0 ? (
                <p className="simk-empty">Nothing booked yet.</p>
              ) : (
                <ul className="simk-rows">
                  {g.list.map((o) => (
                    <li key={o.code} data-yours={o.yours ? "" : undefined}>
                      <span className="sh-o-who">
                        <strong>{o.name}</strong> <span className="simk-muted">{o.code}</span>
                        <Yours order={o} />{" "}
                        <small>
                          {itemsLine(o)}
                          {o.address ? `. To ${o.address}` : ""}
                        </small>
                      </span>
                      {o.status === "handed" ? (
                        <Pill tone="ok">Handed over</Pill>
                      ) : (
                        <span className="sh-o-act">
                          {o.status === "packed" ? <Pill>Packed</Pill> : null}
                          <button type="button" className="simk-btn" data-size="sm" onClick={() => setStatus(o.code, "handed")}>
                            Handed over
                            <span className="sh-sr"> {o.code}</span>
                          </button>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>

        <section className="simk-card" aria-labelledby="sh-o-sheet">
          <h2 id="sh-o-sheet">Harvest sheet</h2>
          <p>Summed from open orders on this harvest. Handed-over orders drop off.</p>
          <div className="simk-table-wrap">
            <table className="simk-table">
              <thead>
                <tr>
                  <th scope="col">Variety</th>
                  <th scope="col" data-num="">
                    Dozens
                  </th>
                  <th scope="col" data-num="">
                    Bags
                  </th>
                  <th scope="col" data-num="">
                    Oysters
                  </th>
                </tr>
              </thead>
              <tbody>
                {sheet.map((r) => (
                  <tr key={r.v.id}>
                    <th scope="row">
                      {r.v.name}{" "}
                      {r.v.id === "smoked" ? <small className="sh-o-sub">Jars and cases, from the cold room</small> : null}
                    </th>
                    <td data-num="">{r.dozens}</td>
                    <td data-num="">{r.bags}</td>
                    <td data-num="">{r.pieces}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </OwnerPage>
  );
}

/* --------------------------------------------------------------- Orders */

type Filter = "all" | OrderStatus;

export function OwnerOrders() {
  const { data, setStatus } = useOrders();
  const days = useHarvestDays();
  const [filter, setFilter] = useState<Filter>("all");
  const [openRows, setOpenRows] = useState<string[]>([]);

  const rank = (o: Order) => (o.harvest < 0 ? 100 : o.harvest * 10) + (o.method === "delivery" ? 3 : o.window === "b" ? 2 : 1);
  const sorted = [...data.orders].sort((a, b) => Number(!!b.yours) - Number(!!a.yours) || rank(a) - rank(b));
  const list = filter === "all" ? sorted : sorted.filter((o) => o.status === filter);
  const count = (f: Filter) => (f === "all" ? data.orders.length : data.orders.filter((o) => o.status === f).length);
  const toggle = (code: string) => setOpenRows((r) => (r.includes(code) ? r.filter((c) => c !== code) : [...r, code]));

  return (
    <OwnerPage title="Orders" lede="Every order, newest harvest first. Move each one along as it is packed and handed over.">
      <div className="sh-o-days" role="group" aria-label="Show orders by status">
        {(["all", "new", "packed", "handed"] as const).map((f) => (
          <button key={f} type="button" className="simk-btn" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : STATUS[f].label}
            <span className="sh-o-count">{count(f)}</span>
          </button>
        ))}
      </div>

      <section className="simk-card" aria-label="Orders">
        {list.length === 0 ? (
          <p className="simk-empty">No orders with this status.</p>
        ) : (
          <div className="simk-table-wrap">
            <table className="simk-table sh-o-orders">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">When</th>
                  <th scope="col">Items</th>
                  <th scope="col" data-num="">
                    Total
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="sh-sr">Next step</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((o) => {
                  const expanded = openRows.includes(o.code);
                  const next = NEXT[o.status];
                  const items = o.lines.reduce((s, l) => s + l.qty, 0);
                  return (
                    <Fragment key={o.code}>
                      <tr data-yours={o.yours ? "" : undefined}>
                        <th scope="row">
                          {o.name}
                          <Yours order={o} />{" "}
                          <small className="sh-o-sub">{o.code}</small>
                        </th>
                        <td>
                          {orderDay(o, days)}{" "}
                          <small className="sh-o-sub">{orderWindow(o, days)}</small>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="sh-o-expand"
                            aria-expanded={expanded}
                            aria-controls={`sh-items-${o.code}`}
                            onClick={() => toggle(o.code)}
                          >
                            {items} {items === 1 ? "item" : "items"}
                            <ChevronDown aria-hidden="true" strokeWidth={2} />
                          </button>
                        </td>
                        <td data-num="">{price(o.totalCents)}</td>
                        <td>
                          <Pill tone={STATUS[o.status].tone}>{STATUS[o.status].label}</Pill>
                        </td>
                        <td>
                          {next ? (
                            <button type="button" className="simk-btn" data-size="sm" onClick={() => setStatus(o.code, next)}>
                              {next === "packed" ? "Mark packed" : "Mark handed over"}
                              <span className="sh-sr"> {o.code}</span>
                            </button>
                          ) : (
                            <span className="simk-muted">Done</span>
                          )}
                        </td>
                      </tr>
                      <tr id={`sh-items-${o.code}`} className="sh-o-detail" hidden={!expanded}>
                        <td colSpan={6}>
                          <ul>
                            {o.lines.map((l) => (
                              <li key={`${l.id}-${l.unit}`}>
                                {describeLine(l)}, {price(l.cents * l.qty)}
                              </li>
                            ))}
                            {o.feeCents ? <li>Shore delivery, {price(o.feeCents)}</li> : null}
                          </ul>
                          <p className="simk-muted">
                            {[o.address, o.email, o.phone].filter(Boolean).join(" · ") || "Contact details on file"}
                          </p>
                        </td>
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </OwnerPage>
  );
}

/* ---------------------------------------------------------------- Stock */

export function OwnerStock() {
  const [data, update] = useSim<State>();
  const ordered = (id: string) =>
    data.orders
      .filter((o) => o.harvest === 0 && o.status !== "handed")
      .reduce((s, o) => s + o.lines.reduce((t, l) => t + (l.id === id ? lineDozens(l) : 0), 0), 0);

  const setDozens = (id: keyof State["stock"], raw: string) => {
    const n = raw === "" ? 0 : Math.max(0, Math.min(999, Math.floor(Number(raw)) || 0));
    update((d) => ({ ...d, stock: { ...d.stock, [id]: { ...d.stock[id], dozens: n } } }));
  };
  const setSoldOut = (id: keyof State["stock"], soldOut: boolean) =>
    update((d) => ({ ...d, stock: { ...d.stock, [id]: { ...d.stock[id], soldOut } } }));

  return (
    <OwnerPage title="Stock" lede="What the shop can sell tonight. Changes show on the customer side straight away.">
      <section className="simk-card sh-o-switchcard" aria-labelledby="sh-o-online">
        <h2 id="sh-o-online">Online orders</h2>
        <Switch
          checked={data.takingOrders}
          onChange={(takingOrders) => update((d) => ({ ...d, takingOrders }))}
          label="Taking online orders"
        />
        <p className="simk-muted">
          {data.takingOrders
            ? "The shop is open until 8 pm. Turn this off to stop orders for tonight, for weather or a short harvest."
            : "Off: the shop shows a notice that online orders are paused, and checkout is turned off."}
        </p>
      </section>

      <div className="sh-o-stock">
        {VARIETIES.map((v) => {
          const s = data.stock[v.id];
          const out = s.soldOut || s.dozens <= 0;
          const inputId = `sh-stock-${v.id}`;
          return (
            <section key={v.id} className="simk-card" aria-labelledby={`${inputId}-h`}>
              <h2 id={`${inputId}-h`}>
                {v.name}
                {out ? <Pill tone="warn">Sold out</Pill> : <Pill tone="ok">On sale</Pill>}
              </h2>
              <div className="simk-field">
                <label className="simk-label" htmlFor={inputId}>
                  {v.id === "smoked" ? "Jars available tonight" : "Dozens available tonight"}
                </label>
                <input
                  id={inputId}
                  className="simk-input"
                  data-size="num"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={999}
                  value={s.dozens}
                  onChange={(e) => setDozens(v.id, e.target.value)}
                />
              </div>
              <Switch checked={s.soldOut} onChange={(next) => setSoldOut(v.id, next)} label={`${v.name} sold out`} />
              <p className="simk-muted sh-o-preview">
                The shop shows: &ldquo;{out ? "Sold out" : leftLabel(v.id, s.dozens)}&rdquo;. On the next harvest&rsquo;s sheet:{" "}
                {ordered(v.id)} {v.id === "smoked" ? "jars" : "dozen"}.
              </p>
            </section>
          );
        })}
      </div>
    </OwnerPage>
  );
}

/* --------------------------------------------------------------- Shares */

export function OwnerShares() {
  const [data, update] = useSim<State>();
  const today = useToday();
  const active = data.shares.filter((s) => !s.paused);
  const perWeek = active.reduce((n, s) => n + (s.freq === "weekly" ? s.dozens : s.dozens / 2), 0);
  const setPaused = (id: string, paused: boolean) =>
    update((d) => ({ ...d, shares: d.shares.map((s) => (s.id === id ? { ...s, paused } : s)) }));
  const sorted = [...data.shares].sort((a, b) => Number(!!b.yours) - Number(!!a.yours));
  const weekday = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];

  return (
    <OwnerPage title="Shares" lede="Standing orders, set aside before each night’s count goes up in the shop.">
      <div className="simk-grid">
        <Stat label="Active shares" value={active.length} note={`${data.shares.length - active.length} paused`} />
        <Stat label="Dozens a week" value={perWeek} note="Every-other-week shares count half" />
        <Stat label="Weekly takings" value={price(active.reduce((n, s) => n + SHARE_PRICES[s.dozens] / (s.freq === "weekly" ? 1 : 2), 0), true)} note="Paid at the dock table" />
      </div>
      <section className="simk-card" aria-label="Subscribers">
        <div className="simk-table-wrap">
          <table className="simk-table">
            <thead>
              <tr>
                <th scope="col">Subscriber</th>
                <th scope="col">Plan</th>
                <th scope="col">Pickup</th>
                <th scope="col">Next pickup</th>
                <th scope="col">Pause</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s) => (
                <tr key={s.id} data-yours={s.yours ? "" : undefined}>
                  <th scope="row">
                    {s.name}
                    {s.yours ? (
                      <>
                        {" "}
                        <Pill tone="new">From your visit</Pill>
                      </>
                    ) : null}
                    {s.email ? (
                      <>
                        {" "}
                        <small className="sh-o-sub">{s.email}</small>
                      </>
                    ) : null}
                  </th>
                  <td>{planLabel(s)}</td>
                  <td>{weekday[s.day]}</td>
                  <td>{s.paused ? <Pill>Paused</Pill> : nextPickup(today, s.day, s.freq === "biweekly" ? s.offset : 0)}</td>
                  <td>
                    <Switch checked={s.paused} onChange={(p) => setPaused(s.id, p)} label={`Pause ${s.name}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </OwnerPage>
  );
}
