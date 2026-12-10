"use client";

import { useMemo } from "react";
import { useSim, useToday } from "../../_kit/store";
import type { Order, State } from "../state";
import { WEEKDAYS, harvestDates, isVariety, lineDozens, windowsFor, type Line, type VarietyId } from "./catalog";

export type HarvestDay = {
  index: number;
  weekday: number | null;
  /** "Tuesday", or "Next harvest" before the clock is known. */
  name: string;
  /** "Dec 15", or null before the clock is known. */
  date: string | null;
  windows: [string, string];
};

/** The next four harvest days. Clock-free labels on the server and during hydration. */
export function useHarvestDays(): HarvestDay[] {
  const today = useToday();
  return useMemo(() => {
    if (!today) {
      return [0, 1, 2, 3].map((index) => ({
        index,
        weekday: null,
        name: index === 0 ? "Next harvest" : `Harvest ${index + 1}`,
        date: null,
        windows: windowsFor(null),
      }));
    }
    return harvestDates(today).map((d, index) => ({
      index,
      weekday: d.getDay(),
      name: WEEKDAYS[d.getDay()]!,
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      windows: windowsFor(d.getDay()),
    }));
  }, [today]);
}

/** "Tuesday" for an order, from the visitor's own label or the harvest calendar. */
export function orderDay(order: Order, days: HarvestDay[]): string {
  if (order.harvest < 0) return "Last harvest";
  return days[order.harvest]?.weekday != null ? days[order.harvest]!.name : (order.dayLabel ?? days[order.harvest]?.name ?? "Later");
}

/** "11:00 am – 1:00 pm" or "Delivery, 1:00 – 5:00 pm". */
export function orderWindow(order: Order, days: HarvestDay[]): string {
  if (order.method === "delivery") return "Shore delivery";
  const w = days[order.harvest]?.windows ?? windowsFor(null);
  return order.window === "b" ? w[1] : w[0];
}

/** Dozens of each variety in a set of lines. */
export function dozensBy(lines: Line[]): Record<VarietyId, number> {
  const out: Record<VarietyId, number> = { petites: 0, selects: 0, deep: 0, smoked: 0 };
  for (const l of lines) if (isVariety(l.id)) out[l.id] += lineDozens(l);
  return out;
}

/** Stock and cart together: what the shop can still sell of each variety. */
export function useShopState() {
  const [data, update] = useSim<State>();
  const inCart = dozensBy(data.cart);
  const left = (id: VarietyId) => {
    const s = data.stock[id];
    return s.soldOut ? 0 : Math.max(0, s.dozens);
  };
  const soldOut = (id: VarietyId) => data.stock[id].soldOut || data.stock[id].dozens <= 0;
  return { data, update, inCart, left, soldOut, open: data.takingOrders };
}
