"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

/**
 * Live performance readout (concept-A §7.2, SPEC §3/§5).
 *
 * Honest by construction:
 * - measured in the visitor's own browser; no network request, no storage,
 *   no analytics;
 * - it never rounds in the site's favour: every number is rounded UP at the
 *   precision shown (1.231 s → "1.24 s", CLS 0.051 → "0.06"); CLS is the
 *   plain sum of every shift without recent input (≥ any session-window CLS);
 *   LCP ignores entries after the tab was first hidden; "nothing jumped
 *   around" is only said when that sum is below 0.01;
 * - "main content" is only claimed when the browser reported LCP; otherwise
 *   the line says "finished loading" and uses the load time;
 * - after a client-side navigation it says the numbers are from the first
 *   page opened, because the browser only measures full page loads;
 * - bfcache restores are ignored: the effect runs once per real load;
 * - it never shows Lighthouse-style scores.
 *
 * Timing: paint, LCP and layout-shift entries are observed with
 * `buffered: true`, so everything the browser recorded before hydration is
 * delivered. The first reading waits for the load event AND the first
 * contentful paint (or 5 s, for browsers or background tabs that never report
 * one); on a fast or cached load, `load` can fire before the first paint, and
 * reading then showed "n/a" for paints Chrome was about to report. Later LCP
 * and layout-shift entries update the reading (debounced).
 */

type Measure = {
  /** pathname of the page the browser actually loaded */
  path: string;
  lcp: number | null;
  load: number | null;
  fcp: number | null;
  ttfb: number | null;
  cls: number | null;
  bytes: number | null;
};

type LayoutShiftEntry = PerformanceEntry & { value: number; hadRecentInput: boolean };

/** How long to wait for a first contentful paint that may never be reported. */
const FCP_CAP_MS = 5000;
/** Debounce for re-reading after late LCP / layout-shift entries. */
const REFRESH_MS = 250;

function useMeasure(): Measure | null {
  const [m, setM] = useState<Measure | null>(null);

  useEffect(() => {
    if (typeof performance === "undefined" || typeof PerformanceObserver === "undefined") return;
    const types = PerformanceObserver.supportedEntryTypes ?? [];
    let firstHidden = document.visibilityState === "hidden" ? 0 : Number.POSITIVE_INFINITY;
    const onHide = () => {
      if (document.visibilityState === "hidden" && firstHidden === Number.POSITIVE_INFINITY) {
        firstHidden = performance.now();
      }
    };
    document.addEventListener("visibilitychange", onHide, true);

    const paintSupported = types.includes("paint");
    let fcp: number | null = null;
    let lcp: number | null = null;
    let cls: number | null = types.includes("layout-shift") ? 0 : null;
    let loaded = false;
    let capped = false;
    let started = false;
    let idle: number | undefined;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;

    const handlers: Array<[PerformanceObserver, (entries: PerformanceEntryList) => void]> = [];
    function observe(type: string, handle: (entries: PerformanceEntryList) => void) {
      if (!types.includes(type)) return;
      const o = new PerformanceObserver((list) => {
        handle(list.getEntries());
        if (started) refresh();
        else maybeStart();
      });
      o.observe({ type, buffered: true });
      handlers.push([o, handle]);
    }

    observe("paint", (entries) => {
      for (const e of entries) if (e.name === "first-contentful-paint") fcp = e.startTime;
    });
    observe("largest-contentful-paint", (entries) => {
      for (const e of entries) if (e.startTime < firstHidden) lcp = e.startTime;
    });
    observe("layout-shift", (entries) => {
      for (const e of entries as LayoutShiftEntry[]) if (!e.hadRecentInput) cls = (cls ?? 0) + e.value;
    });

    function read() {
      // Deliver anything still queued (takeRecords empties the queue, so hand
      // the records to their handler rather than dropping them).
      for (const [o, handle] of handlers) handle(o.takeRecords());
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const activation = (nav as (PerformanceNavigationTiming & { activationStart?: number }) | undefined)?.activationStart ?? 0;
      const since = (t: number | null | undefined) => (t == null || !Number.isFinite(t) || t <= 0 ? null : Math.max(0, t - activation));
      const fcpTime = fcp ?? performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null;
      let bytes: number | null = null;
      if (nav && typeof nav.transferSize === "number") {
        bytes = nav.transferSize;
        for (const r of performance.getEntriesByType("resource") as PerformanceResourceTiming[]) {
          bytes += r.transferSize || 0;
        }
      }
      let path = window.location.pathname;
      try {
        if (nav?.name) path = new URL(nav.name).pathname;
      } catch {
        /* keep location.pathname */
      }
      setM({
        path,
        lcp: since(lcp),
        load: since(nav?.loadEventEnd),
        fcp: since(fcpTime),
        ttfb: since(nav?.responseStart),
        cls,
        bytes,
      });
    }

    function later(fn: () => void, ms: number) {
      const t = setTimeout(() => {
        timers.delete(t);
        fn();
      }, ms);
      timers.add(t);
    }

    function maybeStart() {
      if (started || !loaded) return;
      const hasFcp = fcp !== null || performance.getEntriesByName("first-contentful-paint").length > 0;
      if (paintSupported && !hasFcp && !capped) return;
      started = true;
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(read, { timeout: 3000 });
      else later(read, 1500);
    }

    function refresh() {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(read, REFRESH_MS);
    }

    // loadEventEnd is only set after the load handlers finish; wait a tick.
    const onLoad = () =>
      later(() => {
        loaded = true;
        maybeStart();
        later(() => {
          capped = true;
          maybeStart();
        }, FCP_CAP_MS);
      }, 0);
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    return () => {
      document.removeEventListener("visibilitychange", onHide, true);
      window.removeEventListener("load", onLoad);
      if (idle !== undefined && "cancelIdleCallback" in window) window.cancelIdleCallback(idle);
      for (const t of timers) clearTimeout(t);
      if (refreshTimer) clearTimeout(refreshTimer);
      for (const [o] of handlers) o.disconnect();
    };
  }, []);

  return m;
}

/*
 * Display rounding: always UP at the precision shown, so a number is never
 * better than what was measured. The tiny epsilon absorbs float noise
 * (0.07 * 100 = 7.000000000000001 must still show 0.07, not 0.08).
 */
const EPS = 1e-9;
const up = (x: number) => Math.ceil(x - EPS);
const seconds = (ms: number) => `${(up(ms / 10) / 100).toFixed(2)} s`;
const millis = (ms: number) => `${up(ms)} ms`;
const kilobytes = (b: number) => `${b < 10_240 ? (up((b * 10) / 1024) / 10).toFixed(1) : up(b / 1024)} KB`;
const clsText = (v: number) => (v > 0 && v < 0.005 ? "< 0.01" : (up(v * 100) / 100).toFixed(2));

const NOTHING_SENT = "Measured in your browser just now; nothing was sent anywhere.";

/** The footer line. Server HTML says what will happen; the client fills in the numbers. */
function Line({ m, pathname }: { m: Measure | null; pathname: string }) {
  let sentence: ReactNode = "Load time is measured here, in your browser and on your connection, once this page has loaded. Nothing is sent anywhere.";
  if (m && (m.lcp !== null || m.load !== null)) {
    const soft = pathname !== m.path;
    const value = <strong>{seconds((m.lcp ?? m.load) as number)}</strong>;
    const calm = m.cls !== null && m.cls < 0.01;
    if (soft) {
      sentence = (
        <>
          The first page you opened on this site {m.lcp !== null ? "showed its main content" : "finished loading"} in{" "}
          {value} on your connection. Pages after that load in place, so the browser doesn&rsquo;t time them.{" "}
          {NOTHING_SENT}
        </>
      );
    } else if (m.lcp !== null) {
      sentence = (
        <>
          This page&rsquo;s main content appeared in {value} on your connection{calm ? ", and nothing on it jumped around" : ""}.{" "}
          {NOTHING_SENT}
        </>
      );
    } else {
      sentence = (
        <>
          This page finished loading in {value} on your connection. {NOTHING_SENT}
        </>
      );
    }
  }
  return (
    <p className="perf-line" data-nosnippet="">
      <span>{sentence}</span>{" "}
      <Link href="/colophon" className="link link-standalone whitespace-nowrap">
        How this site is built
      </Link>
    </p>
  );
}

type Row = { term: string; help: string; value: string };

/** The large /colophon panel: every number with a plain-English label, "n/a" when unsupported. */
function Panel({ m, pathname }: { m: Measure | null; pathname: string }) {
  const pending = m === null;
  const v = (x: number | null | undefined, f: (n: number) => string) => (pending ? "…" : x == null ? "n/a" : f(x));
  const rows: Row[] = [
    { term: "Server response", help: "How long the server took to start sending this page (time to first byte).", value: v(m?.ttfb, millis) },
    { term: "First content on screen", help: "When the first text or image appeared (first contentful paint).", value: v(m?.fcp, seconds) },
    { term: "Main content on screen", help: "When the largest piece of content finished drawing (largest contentful paint).", value: v(m?.lcp, seconds) },
    { term: "Layout shift", help: "How much things jumped around while loading. Under 0.1 is considered good; 0 means nothing moved.", value: v(m?.cls, clsText) },
    { term: "Transferred", help: "Bytes downloaded for this page: HTML, code, fonts and images. Files your browser already had count as zero.", value: v(m?.bytes, kilobytes) },
  ];
  const soft = m !== null && pathname !== m.path;
  return (
    <div className="perf-panel" data-nosnippet="">
      <dl className="grid gap-px overflow-hidden rounded-card border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-5">
        {rows.map((r) => (
          <div key={r.term} className="flex flex-col gap-2 bg-canvas p-5">
            <dt className="label text-fg-muted">{r.term}</dt>
            <dd className="order-first text-h3 font-semibold text-fg tabular-nums">{r.value}</dd>{" "}
            <dd className="text-small text-fg-subtle">{r.help}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>
          Measure again
        </button>
        <p className="text-small text-fg-muted">
          {soft
            ? `These numbers are from the first page you opened (${m?.path}). Measure again to time this page.`
            : NOTHING_SENT}
        </p>
      </div>
    </div>
  );
}

export function PerfReadout({ variant = "line" }: { variant?: "line" | "panel" }) {
  const m = useMeasure();
  const pathname = usePathname() ?? "/";
  return variant === "panel" ? <Panel m={m} pathname={pathname} /> : <Line m={m} pathname={pathname} />;
}
