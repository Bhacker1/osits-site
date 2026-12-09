"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { DashedFrame } from "@/components/ui/Frames";
import { ArrowUp, Maximize2, Play, X, type LucideIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/LinkButton";
import { KindGlyph } from "@/components/ui/Tag";
import { useHydrated } from "@/components/ui/use-hydrated";
import { cx } from "@/components/ui/cx";
import type { LabDemoApi, LabDemoProps } from "./types";
import styles from "./stage.module.css";

export type LabThing = { id: string; title: string; body: string; Icon: LucideIcon };

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The live demo on a /lab/<concept> page: a heading row with "Full screen",
 * the framed viewport (poster until the demo mounts) and "Things to try"
 * jump buttons. Shared by every lab concept; each page passes its own lazy
 * `Demo` from a small client wrapper (see the-lanthorn/_lab/Stage.tsx).
 *
 * Loading: on a desktop (fine pointer, no Save-Data) the demo starts by
 * itself once the frame is on screen and the browser is idle; everywhere it
 * starts on Start, on a "Things to try" button, on Full screen, or when a
 * mouse enters the frame. Touch visitors are never dropped into a scrolling
 * frame they didn't ask for.
 *
 * Full screen keeps the SAME demo instance: the frame itself goes full
 * screen (Fullscreen API), or, where element full screen isn't supported
 * (iPhone Safari), becomes a fixed overlay with an Exit button, Esc and a
 * body scroll lock. Focus moves into the frame on open and back to the
 * trigger on close.
 */
export function LabStage({
  frameId,
  name,
  srKind,
  domain,
  hint,
  poster,
  Demo,
  prefetch,
  things,
  background,
}: {
  /** Element id of the frame ("Things to try" buttons control it). */
  frameId: string;
  /** The concept's name, e.g. "The Lanthorn". */
  name: string;
  /** Read after "The demo:", e.g. "a website for a fictional inn". */
  srKind: string;
  /** Shown in the frame's address bar, e.g. "the-lanthorn.example". */
  domain: string;
  /** One line beside the heading, e.g. "Scroll inside the frame. Everything in it responds." */
  hint: string;
  /** Server-rendered first screen, shown until the demo mounts. */
  poster: ReactNode;
  Demo: ComponentType<LabDemoProps>;
  /** Warms the demo's chunk (hover/focus). */
  prefetch: () => void;
  things: LabThing[];
  /** The demo's own page colour, so nothing flashes while it loads. */
  background: string;
}) {
  const hydrated = useHydrated();
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [overlay, setOverlay] = useState(false);
  const [status, setStatus] = useState("");
  const apiRef = useRef<LabDemoApi | null>(null);
  const pendingRef = useRef<string | null>(null);
  const userStartedRef = useRef(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const start = useCallback((byUser: boolean) => {
    if (byUser && !userStartedRef.current) {
      userStartedRef.current = true;
      setStatus("Loading the demo…");
    }
    setActive(true);
  }, []);

  const onReady = useCallback((api: LabDemoApi) => {
    apiRef.current = api;
    const posterHadFocus = posterRef.current?.contains(document.activeElement) ?? false;
    setReady(true);
    if (userStartedRef.current) setStatus("The demo is ready.");
    if (posterHadFocus) viewportRef.current?.focus({ preventScroll: true });
    const pending = pendingRef.current;
    if (pending) {
      pendingRef.current = null;
      requestAnimationFrame(() => api.goTo(pending));
    }
  }, []);

  function jump(id: string) {
    frameRef.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    if (apiRef.current) {
      apiRef.current.goTo(id);
    } else {
      pendingRef.current = id;
      start(true);
    }
  }

  /* ------------------------------------------------------ full screen */

  const exit = useCallback(() => {
    if (document.fullscreenElement === frameRef.current) {
      void document.exitFullscreen();
      return; // fullscreenchange does the rest
    }
    setOverlay(false);
    setExpanded(false);
  }, []);

  function enter() {
    start(true);
    const frame = frameRef.current;
    if (!frame) return;
    if (document.fullscreenEnabled && typeof frame.requestFullscreen === "function") {
      frame.requestFullscreen({ navigationUI: "hide" }).catch(() => {
        setOverlay(true);
        setExpanded(true);
      });
    } else {
      setOverlay(true);
      setExpanded(true);
    }
  }

  // Native full screen: follow the browser (Esc, the OS button, a tab switch).
  useEffect(() => {
    const onChange = () => {
      const isOurs = document.fullscreenElement === frameRef.current;
      setExpanded((was) => {
        if (was && !isOurs) requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
        return isOurs;
      });
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Overlay full screen: lock the page behind it, Esc closes, focus returns.
  useEffect(() => {
    if (!overlay) return;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        exit();
      }
    };
    document.addEventListener("keydown", onKey);
    const trigger = triggerRef.current;
    return () => {
      document.documentElement.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      requestAnimationFrame(() => trigger?.focus({ preventScroll: true }));
    };
  }, [overlay, exit]);

  // Either mode: focus goes into the demo when it opens.
  useEffect(() => {
    if (expanded) viewportRef.current?.focus({ preventScroll: true });
  }, [expanded]);

  /* --------------------------------------------- desktop auto-start */

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || active) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    const hasIdle = typeof window.requestIdleCallback === "function";
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const go = () => setActive(true);
        if (hasIdle) idleId = window.requestIdleCallback(go, { timeout: 2500 });
        else timeoutId = setTimeout(go, 800);
      },
      { threshold: 0.25 },
    );
    io.observe(frame);
    return () => {
      io.disconnect();
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [active]);

  return (
    <div onPointerEnter={prefetch} onFocusCapture={prefetch}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id="demo-title" className="label text-fg">
            The demo<span className="sr-only">: {name}, {srKind}</span>
          </h2>
          <p className="text-small text-fg-muted">{hint}</p>
        </div>
        {hydrated ? (
          <Button
            ref={triggerRef}
            variant="ghost"
            icon={<Maximize2 strokeWidth={1.75} />}
            onClick={enter}
            aria-controls={frameId}
            aria-expanded={expanded}
          >
            Full screen
          </Button>
        ) : (
          <a href={`#${frameId}`} className="link label inline-flex min-h-6 items-center">
            Go to the demo
          </a>
        )}
      </div>

      <div
        ref={frameRef}
        id={frameId}
        data-expanded={expanded ? "" : undefined}
        data-overlay={overlay ? "" : undefined}
        role={overlay ? "dialog" : undefined}
        aria-modal={overlay ? true : undefined}
        aria-label={overlay ? `${name}, full screen` : undefined}
        className={cx(styles.frame, "mt-4")}
        style={{ ["--lab-bg" as string]: background }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") start(false);
        }}
      >
        <DashedFrame radius="media" className={styles.dashed} innerClassName={cx("bg-surface-raised", styles.clip)}>
          <div className={cx("browser-bar", styles.bar)}>
            <span className="browser-bar-url">{domain}</span>
            <span className={styles.barEnd}>
              <span className={styles.barConcept}>
                <KindGlyph kind="concept" />
                Concept · fictional
              </span>
              {expanded ? (
                <button type="button" className={styles.exit} onClick={exit}>
                  <X aria-hidden="true" strokeWidth={1.75} />
                  Exit full screen
                </button>
              ) : null}
            </span>
          </div>
          <div
            ref={viewportRef}
            data-lab-viewport
            role="region"
            aria-label={`${name} demo, scrollable frame`}
            aria-busy={active && !ready ? true : undefined}
            tabIndex={0}
            className={styles.viewport}
          >
            {active ? <Demo onReady={onReady} expanded={expanded} /> : null}
            {!ready ? (
              <div ref={posterRef} className={styles.posterLayer} onClick={hydrated ? () => start(true) : undefined}>
                {poster}
                {hydrated ? (
                  <div className={styles.start}>
                    <Button
                      variant="lamp"
                      size="lg"
                      icon={active ? undefined : <Play strokeWidth={1.75} />}
                      onClick={() => start(true)}
                      aria-disabled={active || undefined}
                    >
                      {active ? "Loading the demo…" : "Start the demo"}
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </DashedFrame>
        <noscript>
          <p className="mt-3 text-small text-fg-muted">
            The interactive demo needs JavaScript. The picture above is its first screen.
          </p>
        </noscript>
      </div>

      <div className="mt-stack">
        <h2 id="try-title" className="text-h3 font-semibold text-fg">
          Things to try
        </h2>
        <ul className={cx("mt-6 grid gap-4 lg:gap-5", things.length === 4 ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-3")}>
          {things.map(({ id, title, body, Icon }) => (
            <li key={id} data-card="" className={cx("panel panel-flat", styles.thing)}>
              <span className="icon-tile">
                <Icon aria-hidden="true" strokeWidth={1.75} />
              </span>
              <div>
                {hydrated ? (
                  <button
                    type="button"
                    className={styles.thingButton}
                    aria-describedby={`try-${id}`}
                    aria-controls={frameId}
                    onClick={() => jump(id)}
                  >
                    {title}
                  </button>
                ) : (
                  <a href={`#${frameId}`} className={styles.thingButton} aria-describedby={`try-${id}`}>
                    {title}
                  </a>
                )}
                <p id={`try-${id}`} className="mt-1 text-small text-fg-muted">
                  {body}
                </p>
              </div>
              <ArrowUp aria-hidden="true" strokeWidth={1.75} className={styles.thingArrow} />
            </li>
          ))}
        </ul>
      </div>

      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  );
}
