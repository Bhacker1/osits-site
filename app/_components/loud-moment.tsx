"use client";

import { motion } from "framer-motion";

const EASE = [0.32, 0.72, 0, 1] as const;
// One shared viewport config so every animation triggers together.
const ENTER = { once: true, margin: "-15% 0px" } as const;

/**
 * LoudMoment — viewport-triggered choreography (no scroll lock).
 *
 * Composition:
 *   1. Background: soft breathing radial gradient + three pulsing dots.
 *   2. Eyebrow rule line draws in.
 *   3. Headline reveals word-by-word.
 *   4. "three" morphs in: digit "3" punches in, dissolves into the italic
 *      word "three", then a hand-drawn SVG underline sweeps under it.
 *   5. "three" continues to breathe subtly forever (scale ~1.025).
 *   6. "our full attention." italic words slide + rotate in with stagger.
 *   7. Aside slides in from the right.
 *
 * No `sticky` or 180vh height — section is normal height so scrolling
 * stays fluid. The wow factor comes from the choreography, not from
 * trapping the user.
 */
export function LoudMoment() {
  return (
    <section className="relative overflow-hidden border-y border-ink-150 bg-white py-20 sm:py-28">
      <BreathingBackdrop />
      <FloatingDots />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1">
            <Eyebrow />
            <Headline />
          </div>
          <Aside />
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   Eyebrow rule
   ───────────────────────────────────────────── */

function Eyebrow() {
  return (
    <div className="flex items-baseline gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.22em]">
      <motion.span
        className="tabular-nums text-brand-700"
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={ENTER}
        transition={{ duration: 0.5, ease: EASE }}
      >
        A note
      </motion.span>
      <motion.span
        aria-hidden
        className="h-px w-6 origin-left bg-ink-300"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={ENTER}
        transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
      />
      <motion.span
        className="text-ink-500"
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={ENTER}
        transition={{ duration: 0.5, delay: 0.4, ease: EASE }}
      >
        On how we work
      </motion.span>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Headline — words assemble, "three" morphs in
   ───────────────────────────────────────────── */

function Headline() {
  return (
    <h2 className="mt-6 max-w-5xl text-[clamp(2.5rem,5.6vw,4.75rem)] leading-[1.04] tracking-[-0.025em] text-ink-950">
      <Word text="We take" delay={0.55} />{" "}
      <MorphingThree />{" "}
      <Word text="projects" delay={1.45} />{" "}
      <Word text="a quarter —" delay={1.55} />{" "}
      <Word text="and they" delay={1.75} />{" "}
      <Word text="get" delay={1.95} />{" "}
      <ItalicSweep
        text="our full attention."
        startDelay={2.15}
        wordStagger={0.09}
      />
    </h2>
  );
}

function Word({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <motion.span
      className="inline-block"
      initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={ENTER}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {text}
    </motion.span>
  );
}

/* ─────────────────────────────────────────────
   MorphingThree — the centerpiece.
   A digit "3" lands first, then crossfades into
   the italic word "three", which gains a
   hand-drawn underline and breathes forever.
   ───────────────────────────────────────────── */

function MorphingThree() {
  return (
    <span className="relative inline-block align-baseline whitespace-nowrap">
      {/* The digit "3" — punches in, then fades + scales up + lifts away */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute -top-[0.05em] left-1/2 -translate-x-1/2 font-display font-semibold text-brand-700"
        style={{ fontSize: "1.05em", lineHeight: 1 }}
        initial={{ opacity: 0, y: 30, scale: 0.6, filter: "blur(10px)" }}
        whileInView={{
          opacity: [0, 1, 1, 0],
          y: [30, 0, 0, -24],
          scale: [0.6, 1, 1, 1.45],
          filter: ["blur(10px)", "blur(0px)", "blur(0px)", "blur(6px)"],
        }}
        viewport={ENTER}
        transition={{
          duration: 1.4,
          delay: 0.85,
          times: [0, 0.25, 0.7, 1],
          ease: EASE,
        }}
      >
        3
      </motion.span>

      {/* The word "three" — emerges as the digit lifts away */}
      <motion.span
        className="inline-block font-editorial italic font-normal text-brand-700"
        initial={{ opacity: 0, scale: 0.7, filter: "blur(12px)", rotate: -3 }}
        whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)", rotate: 0 }}
        viewport={ENTER}
        transition={{
          duration: 0.9,
          delay: 1.85,
          ease: EASE,
        }}
      >
        {/* Inner span carries the eternal breathing */}
        <motion.span
          className="inline-block"
          animate={{ scale: [1, 1.025, 1] }}
          transition={{
            duration: 5.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 3,
          }}
        >
          three
        </motion.span>
      </motion.span>

      <UnderlineSweep />
    </span>
  );
}

function UnderlineSweep() {
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 220 14"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-2 left-0 h-[0.22em] w-full"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={ENTER}
      transition={{ duration: 0.3, delay: 2.5, ease: EASE }}
    >
      <motion.path
        d="M 4 9 Q 55 2, 110 7 T 216 6"
        fill="none"
        stroke="#1f3d57"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={ENTER}
        transition={{ duration: 1.0, delay: 2.6, ease: [0.6, 0.05, 0.3, 1] }}
      />
    </motion.svg>
  );
}

/* ─────────────────────────────────────────────
   ItalicSweep — handwriting-style reveal where
   each italic word slides up + un-rotates from a
   slight tilt. Feels like a calligrapher landing
   the final words of a sentence.
   ───────────────────────────────────────────── */

function ItalicSweep({
  text,
  startDelay = 0,
  wordStagger = 0.08,
}: {
  text: string;
  startDelay?: number;
  wordStagger?: number;
}) {
  const words = text.split(" ");
  return (
    <span className="font-editorial italic font-normal tracking-tight">
      {words.map((w, i) => (
        <motion.span
          key={`${w}-${i}`}
          className="inline-block"
          style={{ transformOrigin: "0% 100%" }}
          initial={{
            opacity: 0,
            y: "0.4em",
            rotate: -6,
            filter: "blur(8px)",
          }}
          whileInView={{
            opacity: 1,
            y: 0,
            rotate: 0,
            filter: "blur(0px)",
          }}
          viewport={ENTER}
          transition={{
            duration: 0.85,
            delay: startDelay + i * wordStagger,
            ease: EASE,
          }}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </span>
  );
}

/* ─────────────────────────────────────────────
   Right-column aside
   ───────────────────────────────────────────── */

function Aside() {
  return (
    <motion.aside
      initial={{ opacity: 0, x: 40, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      viewport={ENTER}
      transition={{ duration: 0.85, delay: 2.4, ease: EASE }}
      className="max-w-sm lg:pb-2"
    >
      <p className="text-[16px] leading-[1.65] text-ink-700">
        Direct line to the engineer. Fixed timeline. No account managers,
        no offshore contractors, no theatre. When you hire us, you get the
        person writing the code.
      </p>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={ENTER}
        transition={{ duration: 0.5, delay: 2.95, ease: EASE }}
        className="mt-4 flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-500"
      >
        <span className="relative inline-flex h-1.5 w-1.5">
          <span
            className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70"
            style={{ animation: "var(--animate-pulse-dot)" }}
          />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </span>
        <span>3 slots open · Spring &apos;26</span>
      </motion.div>
    </motion.aside>
  );
}

/* ─────────────────────────────────────────────
   Background: breathing radial gradient
   ───────────────────────────────────────────── */

function BreathingBackdrop() {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      animate={{
        background: [
          "radial-gradient(50% 60% at 22% 40%, rgba(31,61,87,0.06), transparent 70%), radial-gradient(40% 50% at 80% 70%, rgba(245,158,11,0.04), transparent 70%)",
          "radial-gradient(50% 60% at 80% 60%, rgba(31,61,87,0.06), transparent 70%), radial-gradient(40% 50% at 20% 30%, rgba(245,158,11,0.04), transparent 70%)",
          "radial-gradient(50% 60% at 22% 40%, rgba(31,61,87,0.06), transparent 70%), radial-gradient(40% 50% at 80% 70%, rgba(245,158,11,0.04), transparent 70%)",
        ],
      }}
      transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

/* ─────────────────────────────────────────────
   Floating dots — three small pulsing markers
   in the negative space. References "three".
   ───────────────────────────────────────────── */

function FloatingDots() {
  const dots = [
    { top: "22%", left: "8%", delay: 0 },
    { top: "65%", left: "92%", delay: 0.8 },
    { top: "82%", left: "16%", delay: 1.6 },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {dots.map((d, i) => (
        <motion.span
          key={i}
          className="absolute h-1.5 w-1.5 rounded-full bg-brand-600/30"
          style={{ top: d.top, left: d.left }}
          animate={{
            scale: [1, 1.6, 1],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: 4.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: d.delay,
          }}
        />
      ))}
    </div>
  );
}
