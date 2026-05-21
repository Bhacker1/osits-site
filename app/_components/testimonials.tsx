"use client";

import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { SectionHeading } from "./ui";
import { RollingNumber, Tilt } from "./motion-primitives";

const EASE = [0.32, 0.72, 0, 1] as const;
const ENTER = { once: true, margin: "-15% 0px" } as const;

type Testimonial = {
  quote: string;
  name: string;
  initials: string;
  business: string;
  avatarBg: string;
};

const items: Testimonial[] = [
  {
    quote:
      "Beni rebuilt our reservations site in three weeks. We hit a six-month booking high the week we launched.",
    name: "Mira Harrow",
    initials: "MH",
    business: "Saybrook Fish House",
    avatarBg: "linear-gradient(135deg, #1d38d6, #5b85ff)",
  },
  {
    quote:
      "Quoted $24k by a Boston agency for the same scope. Old Saybrook IT delivered a better site for a third of that — and I own the code.",
    name: "Jack Whitcomb",
    initials: "JW",
    business: "Lullaby Marine",
    avatarBg: "linear-gradient(135deg, #b5793d, #d6a96a)",
  },
  {
    quote:
      "Rewrote our site in two weeks and press inquiries doubled. Precise, on time, no theatre.",
    name: "Eleanor Lane, Esq.",
    initials: "EL",
    business: "Harrow & Lane LLC",
    avatarBg: "linear-gradient(135deg, #6a1b1b, #b13a3a)",
  },
];

export function Testimonials() {
  return (
    <section
      id="testimonials"
      className="relative scroll-mt-24 overflow-hidden border-y border-ink-150 bg-gradient-to-b from-white via-ink-25/40 to-white py-16 sm:py-20"
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-dots opacity-30 mask-radial-fade" />

      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            n="03"
            eyebrow="What clients say"
            title={
              <>
                Real owners.{" "}
                <span className="font-editorial italic font-normal text-brand-accent tracking-[-0.015em]">
                  Real results.
                </span>
              </>
            }
          />
          <div className="flex items-center gap-5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-500">
            <Stat n={47} label="Sites" delay={0.05} />
            <span aria-hidden className="h-6 w-px bg-ink-200" />
            <Stat n={98} suffix="%" label="On-time" delay={0.25} />
            <span aria-hidden className="h-6 w-px bg-ink-200" />
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-display-3 text-ink-900">
                <RollingNumber
                  to={50}
                  format={(n) => `${Math.floor(n / 10)}.${n % 10}`}
                  startDelay={0.45}
                  duration={1.5}
                />
              </span>
              <span className="lowercase tracking-normal text-ink-500">avg</span>
            </div>
          </div>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {items.map((t, i) => (
            <TestimonialCard key={t.business} t={t} i={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Stat({
  n,
  suffix,
  label,
  delay = 0,
}: {
  n: number;
  suffix?: string;
  label: string;
  delay?: number;
}) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="font-display text-display-3 text-ink-900">
        <RollingNumber
          to={n}
          format={(v) => `${v}${suffix ?? ""}`}
          startDelay={delay}
          duration={1.3}
        />
      </span>
      <span className="lowercase tracking-normal text-ink-500">{label}</span>
    </div>
  );
}

function TestimonialCard({ t, i }: { t: Testimonial; i: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={ENTER}
      transition={{ duration: 0.55, delay: i * 0.08, ease: EASE }}
      className="relative"
    >
      <Tilt max={3} scale={1.006}>
        <article className="relative flex h-full flex-col rounded-2xl border border-ink-150 bg-white p-6 shadow-soft transition-shadow duration-500 hover:shadow-lift">
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={ENTER}
              transition={{
                duration: 0.5,
                delay: 0.15 + i * 0.08,
                ease: EASE,
              }}
            >
              <Quote className="h-4 w-4 text-brand-600" />
            </motion.div>
            <StarRow cardIndex={i} />
          </div>

          <motion.blockquote
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={ENTER}
            transition={{ duration: 0.55, delay: 0.25 + i * 0.08, ease: EASE }}
            className="mt-4 flex-1 text-[15px] leading-[1.55] text-ink-800"
          >
            {t.quote}
          </motion.blockquote>

          <motion.figcaption
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={ENTER}
            transition={{ duration: 0.5, delay: 0.45 + i * 0.08, ease: EASE }}
            className="mt-5 flex items-center gap-3 border-t border-ink-150 pt-4"
          >
            <span
              className="grid h-9 w-9 flex-none place-items-center rounded-full text-[11px] font-medium text-white"
              style={{ background: t.avatarBg }}
            >
              {t.initials}
            </span>
            <div className="leading-tight">
              <div className="text-[13px] font-medium text-ink-900">{t.name}</div>
              <div className="mt-0.5 text-[11.5px] text-ink-500">{t.business}</div>
            </div>
          </motion.figcaption>
        </article>
      </Tilt>
    </motion.li>
  );
}

/* ─────────────────────────────────────────────
   StarRow — stars draw in one by one with a
   scale + rotate burst, then settle.
   ───────────────────────────────────────────── */

function StarRow({ cardIndex }: { cardIndex: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, idx) => (
        <motion.span
          key={idx}
          initial={{ opacity: 0, scale: 0, rotate: -90 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={ENTER}
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 18,
            delay: 0.35 + cardIndex * 0.08 + idx * 0.07,
          }}
          className="inline-block"
        >
          <Star className="h-3 w-3 fill-amber-400 stroke-amber-400" />
        </motion.span>
      ))}
    </div>
  );
}
