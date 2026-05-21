"use client";

import { motion } from "framer-motion";
import { Handshake, ShieldCheck, Undo2 } from "lucide-react";
import { SectionHeading } from "./ui";
import { RollingNumber } from "./motion-primitives";

const EASE = [0.32, 0.72, 0, 1] as const;
const ENTER = { once: true, margin: "-15% 0px" } as const;

const guarantees = [
  {
    icon: Handshake,
    title: "Free first call + mockup.",
    body: "Thirty-minute call and a real homepage mockup for your business — before you sign anything. If you don&apos;t love it, walk away.",
  },
  {
    icon: ShieldCheck,
    title: "Fixed price, fixed scope.",
    body: "A flat fee with line items, signed in advance. No surprise change orders. No retainer that quietly compounds.",
  },
  {
    icon: Undo2,
    title: "30-day satisfaction.",
    body: "If the launched site isn&apos;t materially better than what you had, we refund the final milestone.",
  },
];

export function RiskReversal() {
  return (
    <section
      id="risk-reversal"
      className="relative scroll-mt-24 overflow-hidden py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          n="05"
          eyebrow="Working with us"
          align="center"
          title={
            <>
              We&apos;ve removed the{" "}
              <RiskWithStrikethrough />{" "}
              of hiring us.
            </>
          }
          lede="Hiring a developer should feel like hiring a contractor — clear scope, fixed price, real accountability."
        />

        <CapacityStrip />

        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl bg-ink-150 hairline sm:grid-cols-3">
          {guarantees.map((g, i) => (
            <GuaranteeCard key={g.title} g={g} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   RiskWithStrikethrough — the centerpiece.
   The word "risk" gets a hand-drawn SVG strike
   line drawn through it. Visualizes "removed."
   ───────────────────────────────────────────── */

function RiskWithStrikethrough() {
  return (
    <span className="relative inline-block">
      <span className="font-editorial italic font-normal text-brand-accent tracking-[-0.015em]">
        risk
      </span>
      <motion.svg
        aria-hidden
        viewBox="0 0 110 18"
        preserveAspectRatio="none"
        className="pointer-events-none absolute left-[-4%] top-1/2 h-[0.5em] w-[108%] -translate-y-1/2"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={ENTER}
        transition={{ duration: 0.2, delay: 0.55 }}
      >
        <motion.path
          d="M 3 12 Q 32 4, 58 10 T 107 6"
          fill="none"
          stroke="#5a1518"
          strokeWidth="2.6"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={ENTER}
          transition={{
            duration: 1.0,
            delay: 0.7,
            ease: [0.6, 0.05, 0.3, 1],
          }}
        />
      </motion.svg>
    </span>
  );
}

/* ─────────────────────────────────────────────
   GuaranteeCard — staggered entry, icon
   spring-stamps in, "Guarantee 01" stamps
   into place at the bottom.
   ───────────────────────────────────────────── */

function GuaranteeCard({
  g,
  i,
}: {
  g: (typeof guarantees)[number];
  i: number;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={ENTER}
      transition={{ duration: 0.65, delay: 0.85 + i * 0.12, ease: EASE }}
      className="card-accent group relative flex flex-col bg-white p-7 transition-colors hover:bg-ink-25"
    >
      <motion.div
        initial={{ scale: 0, rotate: -45 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={ENTER}
        transition={{
          type: "spring",
          stiffness: 340,
          damping: 16,
          delay: 1.0 + i * 0.12,
        }}
        className="grid h-10 w-10 place-items-center rounded-lg bg-ink-950 text-white"
      >
        <g.icon className="h-4 w-4" />
      </motion.div>
      <motion.h3
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={ENTER}
        transition={{ duration: 0.5, delay: 1.15 + i * 0.12, ease: EASE }}
        className="mt-5 text-[17px] font-semibold tracking-tight text-ink-900"
      >
        {g.title}
      </motion.h3>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={ENTER}
        transition={{ duration: 0.55, delay: 1.25 + i * 0.12, ease: EASE }}
        className="mt-2 text-[14px] leading-[1.6] text-ink-600"
        dangerouslySetInnerHTML={{ __html: g.body }}
      />
      <motion.span
        initial={{ opacity: 0, scale: 1.4, rotate: -8 }}
        whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={ENTER}
        transition={{
          type: "spring",
          stiffness: 320,
          damping: 18,
          delay: 1.55 + i * 0.12,
        }}
        className="mt-5 inline-block self-start font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400"
      >
        Guarantee {String(i + 1).padStart(2, "0")}
      </motion.span>
    </motion.article>
  );
}

function CapacityStrip() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={ENTER}
      transition={{ duration: 0.7, delay: 0.4, ease: EASE }}
      className="mx-auto mt-12 flex max-w-3xl flex-col items-center gap-4 rounded-xl border border-ink-150 bg-gradient-to-b from-white to-ink-25/70 p-5 shadow-soft sm:flex-row sm:items-center"
    >
      <span className="relative inline-flex h-2 w-2 flex-none">
        <span
          className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70"
          style={{ animation: "var(--animate-pulse-dot)" }}
        />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>

      <div className="flex-1 leading-tight">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
          Studio capacity · live
        </div>
        <div className="mt-1 text-[14.5px] text-ink-800">
          <span className="font-medium">
            <RollingNumber to={3} startDelay={0.7} /> slots remaining
          </span>{" "}
          this quarter
          <span className="text-ink-400"> · </span>
          next available start:{" "}
          <span className="font-medium">June 12, 2026</span>
        </div>
      </div>

      <a
        href="#contact"
        className="inline-flex items-center gap-1.5 rounded-full bg-ink-950 px-3.5 py-2 text-[12.5px] font-medium text-white transition-transform hover:-translate-y-px"
      >
        Claim a slot
        <span aria-hidden>→</span>
      </a>
    </motion.div>
  );
}
