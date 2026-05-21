"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  X,
  ArrowUpRight,
  Sparkles,
  Star,
  MousePointerClick,
} from "lucide-react";
import { DemoSite } from "./demo-site";
import shoreline from "../../public/img/old-saybrook-shoreline.jpg";

const EASE = [0.32, 0.72, 0, 1] as const;

// SSR-safe "are we on the client yet" flag. Doesn't violate
// react-hooks/set-state-in-effect — useSyncExternalStore is the
// canonical way to read a client-only value without cascading renders.
const subscribe = () => () => {};
const useHasMounted = () =>
  useSyncExternalStore(
    subscribe,
    () => true, // client snapshot
    () => false, // server snapshot
  );

export function DemoShowcase() {
  const [open, setOpen] = useState(false);
  const mounted = useHasMounted();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("demo-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.body.classList.remove("demo-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Portal the modal into document.body so it escapes any transformed
  // ancestor (Hero applies scroll-tied transforms, which would break
  // `position: fixed` and let underlying sections bleed through).
  const modal = (
    <AnimatePresence>
      {open && <DemoModal onClose={() => setOpen(false)} />}
    </AnimatePresence>
  );

  return (
    <div className="relative mx-auto mt-20 max-w-[1320px] px-4 sm:mt-24 sm:px-6">
      <ShowcaseHeader />
      <CompactPreview onOpen={() => setOpen(true)} />

      {mounted ? createPortal(modal, document.body) : null}
    </div>
  );
}

/* ────────────────────────────────────────────
   Header / eyebrow above the preview
   ──────────────────────────────────────────── */

function ShowcaseHeader() {
  return (
    <div className="mx-auto mb-7 max-w-2xl text-center">
      <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-500">
        <span aria-hidden className="h-px w-6 bg-ink-300" />
        <Sparkles className="h-3 w-3 text-brand-600" />
        Live demo · interactive
        <span aria-hidden className="h-px w-6 bg-ink-300" />
      </div>
      <h2 className="font-display mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.06] tracking-tight text-ink-900">
        A glimpse of what we ship.
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-[14.5px] leading-[1.6] text-ink-600">
        Below is a working demo of a website we&apos;d build for a shoreline
        restaurant. Click the preview to step inside — every interaction is
        real.
      </p>
    </div>
  );
}

/* ────────────────────────────────────────────
   Compact preview (clickable surface)
   ──────────────────────────────────────────── */

function CompactPreview({ onOpen }: { onOpen: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: EASE }}
      whileHover={{ y: -4 }}
      className="group relative block w-full overflow-hidden rounded-2xl bg-white p-1.5 text-left shadow-[0_40px_120px_-30px_rgba(13,16,25,0.30),0_8px_28px_-12px_rgba(13,16,25,0.10)] ring-1 ring-ink-150 transition-shadow duration-500 hover:shadow-[0_50px_140px_-30px_rgba(13,16,25,0.40),0_8px_28px_-12px_rgba(58,102,255,0.18)]"
    >
      {/* Window chrome */}
      <div className="flex items-center gap-2 px-2 pb-1.5 pt-1">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
        </div>
        <div className="ml-2 flex flex-1 items-center gap-2 rounded-md bg-ink-50 px-2.5 py-1 font-mono text-[11px] text-ink-500 ring-1 ring-inset ring-ink-150">
          <span aria-hidden className="h-1 w-1 rounded-full bg-ink-300" />
          <span className="text-ink-700">saybrookfishhouse.com</span>
          <span className="ml-auto inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-emerald-700 ring-1 ring-inset ring-emerald-200">
            <span className="h-1 w-1 rounded-full bg-emerald-500" />
            Demo · live
          </span>
        </div>
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400 sm:inline">
          Built by Old Saybrook IT · 2024
        </span>
      </div>

      {/* Inner hero scene */}
      <CompactHero />

      {/* Hover overlay (becomes visible on hover) */}
      <HoverOverlay />
    </motion.button>
  );
}

function CompactHero() {
  return (
    <div className="relative overflow-hidden rounded-xl">
      <div className="relative aspect-[16/8] w-full sm:aspect-[16/7] lg:aspect-[16/6.4]">
        <Image
          src={shoreline}
          alt="Live demo preview of Saybrook Fish House — a shoreline restaurant website built by Old Saybrook IT Solutions."
          fill
          priority
          placeholder="blur"
          sizes="(max-width: 1024px) 100vw, 80vw"
          className="object-cover object-[55%_45%] transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(165deg, rgba(15,12,10,0.65) 0%, rgba(15,12,10,0.25) 35%, transparent 65%), linear-gradient(180deg, transparent 60%, rgba(15,12,10,0.65) 100%)",
          }}
        />

        {/* Faux site nav inside preview */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-3.5 text-white sm:px-7">
          <div className="flex items-center gap-2">
            <span
              className="grid h-7 w-7 place-items-center rounded-full text-[14px] italic"
              style={{
                background: "rgba(255,255,255,0.10)",
                fontFamily: "var(--font-editorial)",
              }}
            >
              S
            </span>
            <span
              className="text-[14px] italic leading-none tracking-tight"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              Saybrook Fish House
            </span>
          </div>
          <ul className="hidden items-center gap-4 text-[11.5px] text-white/85 sm:flex">
            <li>Tonight</li>
            <li>Menu</li>
            <li>Reserve</li>
            <li>Press</li>
            <li>Visit</li>
          </ul>
          <span className="rounded-full bg-white px-2.5 py-1 text-[10.5px] font-medium text-ink-900">
            Reserve
          </span>
        </div>

        {/* Editorial caption */}
        <div className="absolute inset-x-0 bottom-0 px-5 pb-6 pt-12 sm:px-7 sm:pb-8">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/85">
            A fish house · by the lighthouse · since 1968
          </div>
          <div
            className="font-editorial mt-2 max-w-2xl text-[clamp(1.6rem,3.4vw,2.8rem)] italic leading-[1.02] tracking-[-0.012em] text-white"
          >
            Where the Connecticut River meets the Sound.
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <span
              className="rounded-full px-3 py-1 text-[11.5px] font-medium"
              style={{ background: "#f3ecdc", color: "#15110d" }}
            >
              Reserve a table
            </span>
            <span className="rounded-full px-3 py-1 text-[11.5px] font-medium text-white ring-1 ring-inset ring-white/30 backdrop-blur" style={{ background: "rgba(255,255,255,0.08)" }}>
              Tonight&apos;s menu
            </span>
            <span className="ml-1 inline-flex items-center gap-1.5 text-[11.5px] text-white/85">
              <Star className="h-3 w-3 fill-current" style={{ color: "#f0c560" }} />
              <span className="tabular-nums">4.9</span>
              <span className="text-white/55">·</span>
              <span>612 reviews</span>
            </span>
          </div>
        </div>

        {/* Coordinate chip top-right */}
        <div className="absolute right-3 top-3 z-10 hidden items-center gap-1.5 rounded-md bg-black/40 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/85 ring-1 ring-inset ring-white/15 backdrop-blur sm:inline-flex">
          41.27°N · Saybrook Point
        </div>
      </div>
    </div>
  );
}

function HoverOverlay() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-end justify-center pb-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
    >
      <div
        className="relative flex items-center gap-2.5 rounded-full px-4 py-2.5 text-[13px] font-medium text-white shadow-[0_20px_50px_-15px_rgba(58,102,255,0.6)] ring-1 ring-inset ring-white/15 backdrop-blur"
        style={{
          background:
            "linear-gradient(135deg, rgba(13,16,25,0.92), rgba(20,30,80,0.92))",
        }}
      >
        <MousePointerClick className="h-3.5 w-3.5 text-brand-300" />
        Click to open interactive demo
        <ArrowUpRight className="h-3.5 w-3.5" />
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   MODAL
   ──────────────────────────────────────────── */

function DemoModal({ onClose }: { onClose: () => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const progress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    mass: 0.4,
  });

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Saybrook Fish House — live demo"
      className="fixed inset-0 z-[100] grid place-items-center p-3 sm:p-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: EASE }}
      onClick={onClose}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 -z-10 bg-ink-950/80 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      {/* Modal */}
      <motion.div
        className="relative h-[92vh] w-full max-w-[1440px] overflow-hidden rounded-2xl bg-white shadow-[0_50px_140px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/10"
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.42, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
      >
        <ModalChrome onClose={onClose} />

        {/* Scroll progress */}
        <motion.div
          className="absolute left-0 right-0 top-[46px] z-30 h-[2px] origin-left bg-gradient-to-r from-brand-600 via-brand-500 to-brand-400"
          style={{ scaleX: progress }}
        />

        {/* Scrollable demo content */}
        <div
          ref={scrollRef}
          className="relative h-[calc(100%-46px)] overflow-y-auto"
        >
          <DemoSite />
        </div>
      </motion.div>

      {/* Keyboard hint chip bottom-center of viewport */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/75 backdrop-blur">
          <kbd className="rounded border border-white/20 bg-white/10 px-1 py-0.5 font-mono text-[9px] text-white/85">
            esc
          </kbd>
          to close
        </span>
      </motion.div>
    </motion.div>
  );
}

function ModalChrome({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center gap-2 border-b border-ink-150 bg-white px-3 py-2.5">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close demo"
          className="grid h-3 w-3 place-items-center rounded-full bg-[#ff5f56] transition-transform hover:scale-110"
        >
          <X className="h-2 w-2 text-[#7e2a23] opacity-0 hover:opacity-100" />
        </button>
        <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
        <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
      </div>

      <div className="ml-3 flex flex-1 items-center gap-2 rounded-md bg-ink-50 px-2.5 py-1 font-mono text-[11px] text-ink-500 ring-1 ring-inset ring-ink-150">
        <span aria-hidden className="h-1 w-1 rounded-full bg-emerald-500" />
        <span className="text-ink-700">saybrookfishhouse.com</span>
        <span className="ml-auto inline-flex items-center gap-1.5">
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400 sm:inline-block">
            Built by Old Saybrook IT Solutions
          </span>
          <kbd className="hidden rounded border border-ink-150 bg-white px-1 py-0.5 text-[9.5px] font-medium text-ink-500 md:inline-block">
            ⌘
          </kbd>
          <kbd className="hidden rounded border border-ink-150 bg-white px-1 py-0.5 text-[9.5px] font-medium text-ink-500 md:inline-block">
            R
          </kbd>
        </span>
      </div>

      <span className="hidden items-center gap-1.5 rounded-md bg-amber-50 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-amber-700 ring-1 ring-inset ring-amber-200 sm:inline-flex">
        <Sparkles className="h-3 w-3" />
        Interactive demo
      </span>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close demo"
        className="grid h-7 w-7 place-items-center rounded-md text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
