"use client";

import Link from "next/link";
import { useSimInfo, useToday } from "../../_kit/store";
import { DOCK_HOURS, PHONE, PHONE_HREF, VARIETIES, WEEKDAYS, type VarietyId } from "./catalog";
import { useShopState } from "./hooks";

export function leftLabel(id: VarietyId, n: number): string {
  if (id === "smoked") return `${n} ${n === 1 ? "jar" : "jars"} left tonight`;
  return `${n} dozen left tonight`;
}

/** The notice the shop, cart and home show when the owner stops online orders. */
export function ClosedNotice() {
  const { open } = useShopState();
  if (open) return null;
  return (
    <div className="sh-closed" role="status">
      <p>
        <strong>Online orders are paused for tonight.</strong> The dock keeps its usual hours, and you can still call{" "}
        <a href={PHONE_HREF}>{PHONE}</a> to ask what&rsquo;s on the table.
      </p>
    </div>
  );
}

/** Home: tonight's stock, read live from the store. */
export function HarvestStrip() {
  const { base } = useSimInfo();
  const { left, soldOut } = useShopState();
  return (
    <section className="sh-harvest" aria-labelledby="sh-harvest-h">
      <div className="sh-wrap">
        <div className="sh-harvest-head">
          <h2 id="sh-harvest-h">This morning&rsquo;s harvest</h2>
          <p>What&rsquo;s still open for tonight&rsquo;s orders. The counts move as orders come in.</p>
        </div>
        <ClosedNotice />
        <ul className="sh-harvest-list">
          {VARIETIES.map((v) => {
            const out = soldOut(v.id);
            return (
              <li key={v.id}>
                <Link href={`${base}/shop#${v.id}`}>
                  <span className="sh-harvest-name">{v.name}</span>
                  <span className="sh-harvest-size">{v.size}</span>
                  <span className="sh-stockline" data-out={out ? "" : undefined}>
                    <span className="sh-dot" aria-hidden="true" />
                    {out ? "Sold out" : leftLabel(v.id, left(v.id))}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Dock hours by weekday; today's row is marked once the clock is known. */
export function DockHours() {
  const today = useToday();
  const day = today ? today.getDay() : null;
  return (
    <div className="sh-table-wrap">
      <table className="sh-hours">
        <caption className="sh-sr">Dock hours by weekday</caption>
        <tbody>
          {DOCK_HOURS.map((row) => (
            <tr key={row.day} data-today={row.day === day ? "" : undefined}>
              <th scope="row">
                {WEEKDAYS[row.day]}
                {row.day === day ? (
                  <>
                    {" "}
                    <span className="sh-today">Today</span>
                  </>
                ) : null}
              </th>
              <td>
                {row.hours ?? "Closed"}{" "}
                <span className="sh-hours-note">{row.note}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
