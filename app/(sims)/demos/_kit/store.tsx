"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { SimInfo } from "./types";

/**
 * One store per simulation, kept in sessionStorage: what a visitor does on
 * the customer side (an order, a booking, a name they typed) shows up on the
 * owner side, survives a reload, and is gone when the tab closes. Nothing is
 * sent anywhere.
 *
 * The first client render always uses the same `initial` data the server
 * rendered with; the saved copy is read in an effect, after hydration, so
 * the two can never disagree.
 */

const VERSION = 1;

export type SimBrand = {
  /** The visitor's own business name, or null for the made-up one. */
  name: string | null;
  /** Index into sim.accents, or null for the sim's own colour. */
  accent: number | null;
};

type Notice = { id: number; text: string };

type Snapshot<T> = {
  data: T;
  brand: SimBrand;
  /** Things that happened on the customer side and have not been looked at on the owner side. */
  unseen: number;
  notice: Notice | null;
  /** False on the server and for the first client render; true once sessionStorage has been read. */
  ready: boolean;
};

type Store<T> = {
  get: () => Snapshot<T>;
  getServer: () => Snapshot<T>;
  subscribe: (fn: () => void) => () => void;
  update: (fn: (data: T) => T) => void;
  setBrand: (brand: Partial<SimBrand>) => void;
  announce: (text: string) => void;
  dismissNotice: () => void;
  markSeen: () => void;
  reset: () => void;
  hydrate: () => void;
};

const NO_BRAND: SimBrand = { name: null, accent: null };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function createStore<T>(slug: string, initial: T): Store<T> {
  const key = `osits-sim:${slug}:v${VERSION}`;
  const server: Snapshot<T> = { data: initial, brand: NO_BRAND, unseen: 0, notice: null, ready: false };
  let snap = server;
  const listeners = new Set<() => void>();

  const persist = () => {
    try {
      sessionStorage.setItem(key, JSON.stringify({ data: snap.data, brand: snap.brand, unseen: snap.unseen }));
    } catch {
      // Private mode or a full quota: the demo still works for this page view.
    }
  };
  const commit = (next: Snapshot<T>, save = true) => {
    snap = next;
    if (save) persist();
    for (const listener of listeners) listener();
  };

  return {
    get: () => snap,
    getServer: () => server,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    update(fn) {
      commit({ ...snap, data: fn(snap.data) });
    },
    setBrand(brand) {
      commit({ ...snap, brand: { ...snap.brand, ...brand } });
    },
    announce(text) {
      commit({ ...snap, unseen: snap.unseen + 1, notice: { id: Date.now(), text } });
    },
    dismissNotice() {
      if (snap.notice) commit({ ...snap, notice: null }, false);
    },
    markSeen() {
      if (snap.unseen > 0 || snap.notice) commit({ ...snap, unseen: 0, notice: null });
    },
    reset() {
      try {
        sessionStorage.removeItem(key);
      } catch {
        // Nothing saved, nothing to remove.
      }
      commit({ ...server, ready: true }, false);
    },
    hydrate() {
      let saved: unknown = null;
      try {
        saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
      } catch {
        saved = null;
      }
      const s = isRecord(saved) ? saved : {};
      // Keys added to `initial` after a visitor's copy was saved fall back to their defaults.
      const data = isRecord(s.data) && isRecord(initial) ? ({ ...initial, ...s.data } as T) : initial;
      const b = isRecord(s.brand) ? s.brand : {};
      commit(
        {
          data,
          brand: {
            name: typeof b.name === "string" && b.name.trim() ? b.name : null,
            accent: typeof b.accent === "number" ? b.accent : null,
          },
          unseen: typeof s.unseen === "number" ? s.unseen : 0,
          notice: null,
          ready: true,
        },
        false,
      );
    },
  };
}

type Ctx = { sim: SimInfo; store: Store<unknown> };
const SimContext = createContext<Ctx | null>(null);

function useCtx(): Ctx {
  const ctx = useContext(SimContext);
  if (!ctx) throw new Error("Simulation hooks must be used inside <SimProvider>.");
  return ctx;
}

function useSnapshot(): Snapshot<unknown> {
  const { store } = useCtx();
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

/**
 * Wraps a whole simulation (both sides). Renders the `.sim` root element, so
 * the visitor's chosen accent can be applied to it as CSS variables.
 */
export function SimProvider<T>({
  sim,
  initial,
  className,
  children,
}: {
  sim: SimInfo;
  initial: T;
  className?: string;
  children: ReactNode;
}) {
  const [store] = useState(() => createStore<T>(sim.slug, initial));
  useEffect(() => {
    store.hydrate();
  }, [store]);
  const ctx = useMemo<Ctx>(() => ({ sim, store: store as unknown as Store<unknown> }), [sim, store]);
  return (
    <SimContext.Provider value={ctx}>
      <SimRoot className={className}>{children}</SimRoot>
    </SimContext.Provider>
  );
}

function SimRoot({ className, children }: { className?: string; children: ReactNode }) {
  const { sim } = useCtx();
  const { brand } = useSnapshot();
  const accent = brand.accent === null ? undefined : sim.accents[brand.accent];
  const style = accent
    ? ({ "--sim-accent": accent.value, "--sim-accent-ink": accent.ink } as CSSProperties)
    : undefined;
  return (
    <div className={className ? `sim ${className}` : "sim"} data-sim={sim.slug} style={style}>
      {children}
    </div>
  );
}

/** The simulation's facts: slug, base path, made-up name, package, accents. */
export function useSimInfo(): SimInfo {
  return useCtx().sim;
}

/**
 * The simulation's state and an updater. `update` takes a function of the
 * current data and must return a new object (never mutate).
 *
 *   const [data, update] = useSim<State>();
 *   update((d) => ({ ...d, orders: [...d.orders, order] }));
 */
export function useSim<T>(): readonly [T, (fn: (data: T) => T) => void] {
  const { store } = useCtx();
  const snap = useSnapshot();
  const update = useCallback((fn: (data: T) => T) => store.update(fn as (data: unknown) => unknown), [store]);
  return [snap.data as T, update] as const;
}

/** True once the saved copy has been read. Gate anything that depends on the clock or on saved data arriving. */
export function useSimReady(): boolean {
  return useSnapshot().ready;
}

/** The name on the door: the visitor's own if they typed one, else the made-up business. */
export function useBrand(): {
  name: string;
  defaultName: string;
  renamed: boolean;
  accent: number | null;
  setName: (name: string | null) => void;
  setAccent: (accent: number | null) => void;
} {
  const { sim, store } = useCtx();
  const { brand } = useSnapshot();
  const setName = useCallback(
    (name: string | null) => store.setBrand({ name: name && name.trim() ? name.trim().slice(0, 40) : null }),
    [store],
  );
  const setAccent = useCallback((accent: number | null) => store.setBrand({ accent }), [store]);
  return {
    name: brand.name ?? sim.name,
    defaultName: sim.name,
    renamed: brand.name !== null,
    accent: brand.accent,
    setName,
    setAccent,
  };
}

/** The business name as text. Use it wherever the name is printed so a rename reaches it. */
export function BrandName() {
  return <>{useBrand().name}</>;
}

/**
 * Tell the visitor that what they just did has reached the owner's side.
 * Shows a short notice above the dock with a link across, and a dot on the
 * dock's Owner tab until they look.
 *
 *   const announce = useAnnounce();
 *   announce("Order SH-1042 is on the harvest sheet.");
 */
export function useAnnounce(): (text: string) => void {
  const { store } = useCtx();
  return useCallback((text: string) => store.announce(text), [store]);
}

/** Dock internals. */
export function useDockState() {
  const { sim, store } = useCtx();
  const snap = useSnapshot();
  return {
    sim,
    unseen: snap.unseen,
    notice: snap.notice,
    ready: snap.ready,
    dismissNotice: store.dismissNotice,
    markSeen: store.markSeen,
    reset: store.reset,
  };
}

const noopSubscribe = () => () => {};

/**
 * Today's date, or null on the server and during hydration. Anything that
 * depends on the clock (weekday tabs, "today" badges, open-now lines) must
 * render a sensible clock-free default when this is null.
 */
export function useToday(): Date | null {
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  return useMemo(() => (mounted ? new Date() : null), [mounted]);
}

/** Short random id for orders, bookings and the like: "K7Q2". Call it in an event handler, never during render. */
export function simCode(length = 4): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let out = "";
  for (let i = 0; i < length; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

/** 4800 → "$48.00"; 4800 with { trim: true } → "$48". Amounts are whole cents. */
export function money(cents: number, opts: { trim?: boolean } = {}): string {
  const dollars = cents / 100;
  const whole = Number.isInteger(dollars);
  return `$${dollars.toLocaleString("en-US", {
    minimumFractionDigits: opts.trim && whole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
