"use client";

/**
 * ScrollProvider — initializes Lenis smooth scroll once at the root and
 * exposes a globally-smoothed scroll progress motion value via context.
 *
 * Why: native browser scroll has snap-stops and jitter that make
 * scroll-tied animations feel choppy. Lenis adds momentum + easing so
 * everything reacts continuously. The MotionValue we expose is *already
 * smoothed* by a spring — children can subscribe via useGlobalScroll()
 * without re-springing.
 */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import {
  motionValue,
  useMotionValue,
  useSpring,
  useVelocity,
  type MotionValue,
} from "framer-motion";

type ScrollCtx = {
  /** 0..1 progress through the document. Smoothed. */
  progress: MotionValue<number>;
  /** Raw progress without spring smoothing — for non-easing math. */
  rawProgress: MotionValue<number>;
  /** Scroll velocity in px/s (negative = up). Smoothed. */
  velocity: MotionValue<number>;
  /** Programmatic scroll via Lenis (respects easing). */
  scrollTo: (target: number | string | HTMLElement, opts?: { offset?: number; immediate?: boolean }) => void;
};

const fallbackProgress = motionValue(0);
const fallbackVelocity = motionValue(0);

const ScrollContext = createContext<ScrollCtx>({
  progress: fallbackProgress,
  rawProgress: fallbackProgress,
  velocity: fallbackVelocity,
  scrollTo: () => {},
});

export function useGlobalScroll() {
  return useContext(ScrollContext);
}

export function ScrollProvider({ children }: { children: ReactNode }) {
  const rawProgress = useMotionValue(0);
  // Light spring so the morph backdrop tracks scroll without jitter.
  // Native scroll handles the actual movement — no scroll hijacking.
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 500,
    damping: 42,
    mass: 0.18,
  });
  const velocity = useVelocity(smoothProgress);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      rawProgress.set(Math.min(1, Math.max(0, p)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    // Intercept in-page anchor clicks and run a custom RAF scroll so
    // clicked navigation FEELS deliberate instead of snapping. Native
    // wheel / touchpad scrolling is untouched — only click-driven jumps
    // get the longer easing.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (e.button !== 0) return;
      const a = (e.target as HTMLElement | null)?.closest("a");
      if (!a) return;
      // Skip anchors inside the demo modal — they should scroll the
      // modal's own scroll container (or do nothing), not the page.
      if (a.closest('[role="dialog"]')) return;
      const href = a.getAttribute("href");
      if (!href || !href.startsWith("#") || href === "#") return;
      const id = href.slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      const offset = 80; // clear the sticky nav
      const targetY = window.scrollY + el.getBoundingClientRect().top - offset;
      smoothScrollTo(targetY, 1100);
      history.replaceState(null, "", `#${id}`);
    };
    document.addEventListener("click", onClick);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("click", onClick);
    };
  }, [rawProgress]);

  const value = useMemo<ScrollCtx>(
    () => ({
      progress: smoothProgress,
      rawProgress,
      velocity,
      scrollTo: (target, opts) => {
        let y: number | null = null;
        if (typeof target === "number") y = target;
        else {
          const el =
            typeof target === "string"
              ? document.getElementById(target.replace(/^#/, ""))
              : target;
          if (el) y = window.scrollY + el.getBoundingClientRect().top + (opts?.offset ?? -80);
        }
        if (y == null) return;
        if (opts?.immediate) window.scrollTo({ top: y });
        else smoothScrollTo(y, 1100);
      },
    }),
    [smoothProgress, rawProgress, velocity],
  );

  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}

/* ─────────────────────────────────────────────
   smoothScrollTo — RAF-driven page scroll with
   custom duration + ease-in-out cubic. Used for
   in-page anchor links so clicked navigation
   feels deliberate instead of snapping.
   Wheel/touchpad scrolling is unaffected.
   ───────────────────────────────────────────── */

let activeScrollRaf = 0;

function smoothScrollTo(targetY: number, duration = 1100) {
  if (typeof window === "undefined") return;
  if (activeScrollRaf) cancelAnimationFrame(activeScrollRaf);
  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 2) return;
  const start = performance.now();
  // ease-in-out cubic
  const ease = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  // If user starts wheel/touch scrolling, abort the animation so we
  // don't fight them.
  let aborted = false;
  const abort = () => {
    aborted = true;
  };
  window.addEventListener("wheel", abort, { passive: true, once: true });
  window.addEventListener("touchstart", abort, { passive: true, once: true });
  const step = (now: number) => {
    if (aborted) return;
    const t = Math.min(1, (now - start) / duration);
    window.scrollTo(0, startY + distance * ease(t));
    if (t < 1) activeScrollRaf = requestAnimationFrame(step);
    else {
      activeScrollRaf = 0;
      window.removeEventListener("wheel", abort);
      window.removeEventListener("touchstart", abort);
    }
  };
  activeScrollRaf = requestAnimationFrame(step);
}
