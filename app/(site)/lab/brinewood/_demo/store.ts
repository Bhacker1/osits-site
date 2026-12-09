/**
 * Cart and order state for the demo store (in memory only: nothing is sent
 * anywhere, and a reload starts fresh).
 */
import { useSyncExternalStore } from "react";
import { price, type Build } from "./catalog";

export type CartItem = {
  id: string;
  build: Build;
  qty: number;
  /** A JPEG data URL rendered from the 3D view, or null (no WebGL). */
  thumb: string | null;
};

export type CartAction =
  | { type: "add"; item: CartItem }
  | { type: "replace"; id: string; build: Build; thumb: string | null }
  | { type: "qty"; id: string; qty: number }
  | { type: "remove"; id: string }
  | { type: "clear" };

export const MAX_QTY = 4;

export function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "add":
      return [...state, action.item];
    case "replace":
      return state.map((it) => (it.id === action.id ? { ...it, build: action.build, thumb: action.thumb ?? it.thumb } : it));
    case "qty":
      return state.map((it) => (it.id === action.id ? { ...it, qty: Math.max(1, Math.min(MAX_QTY, action.qty)) } : it));
    case "remove":
      return state.filter((it) => it.id !== action.id);
    case "clear":
      return [];
  }
}

export const lineTotal = (it: CartItem) => price(it.build) * it.qty;
export const cartTotal = (items: CartItem[]) => items.reduce((s, it) => s + lineTotal(it), 0);
export const cartCount = (items: CartItem[]) => items.reduce((s, it) => s + it.qty, 0);

let seq = 0;
export const newId = () => `bw${Date.now().toString(36)}${(seq++).toString(36)}`;

export type Contact = { name: string; email: string; phone: string };
export type Delivery = {
  method: "ship" | "pickup";
  street: string;
  town: string;
  state: string;
  zip: string;
};

export type Order = {
  number: string;
  items: CartItem[];
  contact: Contact;
  delivery: Delivery;
  subtotal: number;
  shipping: number;
  total: number;
};

/* ------------------------------------------------------------ hooks */

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** The demo's scrolling frame (the stage's [data-lab-viewport]). */
export function scroller(el: Element | null): HTMLElement | null {
  return el?.closest<HTMLElement>("[data-lab-viewport]") ?? null;
}
