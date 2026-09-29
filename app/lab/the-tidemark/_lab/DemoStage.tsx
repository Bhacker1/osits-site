"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { DashedFrame } from "@/components/ui/Frames";
import { ArrowUp, CalendarDays, MapPin, Play, UtensilsCrossed, type LucideIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/LinkButton";
import { KindGlyph } from "@/components/ui/Tag";
import { useHydrated } from "@/components/ui/use-hydrated";
import { cx } from "@/components/ui/cx";
// Types only: nothing from the demo chunk is bundled with this island.
import type { DemoApi } from "../_demo/TidemarkDemo";
import type { SectionId } from "../_demo/tokens";
import { DemoFullscreen } from "./DemoFullscreen";
import { LazyTidemarkDemo, prefetchDemo } from "./lazy-demo";
import styles from "./stage.module.css";

const FRAME_ID = "tidemark-frame";

const THINGS: { id: SectionId; title: string; body: string; Icon: LucideIcon }[] = [
  {
    id: "reserve",
    title: "Book a table",
    body: "Pick a night and a time. The reservation flow works right up to a sample confirmation.",
    Icon: CalendarDays,
  },
  {
    id: "menu",
    title: "Read the menu",
    // The demo itself loads in the browser (ssr: false), so this menu isn't in
    // the page's HTML: the claim is about a real restaurant's site.
    body: "Real text, not a PDF. On a real restaurant’s site it’s in the page itself, so search engines and screen readers can read it.",
    Icon: UtensilsCrossed,
  },
  {
    id: "visit",
    title: "Find the hours and map",
    body: "Everything a first-time guest needs, one tap away on a phone.",
    Icon: MapPin,
  },
];

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The inline demo: "Things to try" jump buttons, the framed viewport and the
 * Full screen dialog. Until the demo chunk is loaded the frame shows the
 * server-rendered poster, so the HTML is meaningful without JS.
 *
 * Loading: on a desktop (fine pointer, no Save-Data) it starts by itself once
 * the frame is on screen and the browser is idle; everywhere it starts when
 * the visitor presses Start, uses a "Things to try" button, or points at the
 * frame with a mouse. Touch visitors are never dropped into a scrolling frame
 * they didn't ask for.
 */
export function DemoStage({ poster }: { poster: ReactNode }) {
  const hydrated = useHydrated();
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");
  const apiRef = useRef<DemoApi | null>(null);
  const pendingRef = useRef<SectionId | null>(null);
  const userStartedRef = useRef(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);

  const start = useCallback((byUser: boolean) => {
    if (byUser && !userStartedRef.current) {
      userStartedRef.current = true;
      setStatus("Loading the demo…");
    }
    setActive(true);
  }, []);

  const onReady = useCallback((api: DemoApi) => {
    apiRef.current = api;
    const posterHadFocus = posterRef.current?.contains(document.activeElement) ?? false;
    setReady(true);
    if (userStartedRef.current) setStatus("The demo is ready. Scroll inside the frame to explore it.");
    if (posterHadFocus) viewportRef.current?.focus({ preventScroll: true });
    const pending = pendingRef.current;
    if (pending) {
      pendingRef.current = null;
      requestAnimationFrame(() => api.goTo(pending));
    }
  }, []);

  function jump(id: SectionId) {
    frameRef.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    if (apiRef.current) {
      apiRef.current.goTo(id);
    } else {
      pendingRef.current = id;
      start(true);
    }
  }

  // Desktop: start once the frame is on screen and the main thread is idle.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || active) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    // Safari has no requestIdleCallback; fall back to a short timeout there.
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
    <div onPointerEnter={prefetchDemo} onFocusCapture={prefetchDemo}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id="demo-title" className="label text-fg">
            The demo<span className="sr-only">: The Tidemark, a website for a fictional restaurant</span>
          </h2>
          <p className="text-small text-fg-muted">Scroll inside the frame. Everything in it responds.</p>
        </div>
        <DemoFullscreen poster={poster} inlineViewport={viewportRef} />
      </div>

      <div
        ref={frameRef}
        id={FRAME_ID}
        className={cx(styles.frame, "mt-4")}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") start(false);
        }}
      >
        <DashedFrame radius="media" innerClassName="bg-surface-raised">
          <div className={cx("browser-bar", styles.bar)}>
            <span className="browser-bar-url">the-tidemark.example</span>
            <span className={styles.barConcept}>
              <KindGlyph kind="concept" />
              Concept · fictional
            </span>
          </div>
          <div
            ref={viewportRef}
            data-tm-viewport
            role="region"
            // Its own name: the section around it is already "The demo: The Tidemark, …".
            aria-label="The Tidemark demo, scrollable frame"
            aria-busy={active && !ready ? true : undefined}
            tabIndex={0}
            className={styles.viewport}
          >
            {active ? <LazyTidemarkDemo onReady={onReady} /> : null}
            {!ready ? (
              // A click anywhere on the poster starts the demo (its buttons are
              // only pictures of buttons); keyboard users have the Start button.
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
        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {THINGS.map(({ id, title, body, Icon }) => (
            <li key={id} className={styles.thing}>
              <span className={styles.thingIcon}>
                <Icon aria-hidden="true" strokeWidth={1.75} />
              </span>
              <div>
                {hydrated ? (
                  <button
                    type="button"
                    className={styles.thingButton}
                    aria-describedby={`try-${id}`}
                    aria-controls={FRAME_ID}
                    onClick={() => jump(id)}
                  >
                    {title}
                  </button>
                ) : (
                  <a href={`#${FRAME_ID}`} className={styles.thingButton} aria-describedby={`try-${id}`}>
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
