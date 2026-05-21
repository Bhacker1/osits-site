"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import {
  Anchor,
  Scale,
  Hammer,
  UtensilsCrossed,
  ArrowUpRight,
} from "lucide-react";
import { SectionHeading } from "./ui";
import { Tilt, WordRotator } from "./motion-primitives";

const EASE = [0.32, 0.72, 0, 1] as const;

type Industry = {
  id: string;
  num: string;
  year: string;
  category: string;
  business: string;
  tagline: string;
  features: string;
  icon: React.ElementType;
  surface: string;
  accent: string;
  monogram: string;
};

const industries: Industry[] = [
  {
    id: "restaurant",
    num: "01",
    year: "'24",
    category: "Hospitality",
    business: "The Tidemark",
    tagline: "Where the river meets the Sound.",
    features: "Reservations · Menu CMS · Press",
    icon: UtensilsCrossed,
    surface: "linear-gradient(135deg, #f4ecdd 0%, #e8dcbe 100%)",
    accent: "#143456",
    monogram: "S",
  },
  {
    id: "marina",
    num: "02",
    year: "'24",
    category: "Marine",
    business: "Lullaby Marine",
    tagline: "Charters and provisions, at the point.",
    features: "Booking · Slips · Provisions",
    icon: Anchor,
    surface: "linear-gradient(135deg, #e8efef 0%, #c4d4d7 100%)",
    accent: "#0e3a5f",
    monogram: "L",
  },
  {
    id: "legal",
    num: "03",
    year: "'24",
    category: "Professional",
    business: "Harrow & Lane",
    tagline: "Counsel for Connecticut businesses.",
    features: "Practice · Bios · Intake",
    icon: Scale,
    surface: "linear-gradient(135deg, #f3eee5 0%, #e2d5be 100%)",
    accent: "#5a1518",
    monogram: "H",
  },
  {
    id: "trades",
    num: "04",
    year: "'24",
    category: "Trades",
    business: "Shoreline Carpentry",
    tagline: "Built straight. On time.",
    features: "Portfolio · Estimates · Reviews",
    icon: Hammer,
    surface: "linear-gradient(135deg, #efe8da 0%, #cebe9b 100%)",
    accent: "#3b2a16",
    monogram: "S",
  },
];

export function Industries() {
  return (
    <section id="industries" className="relative scroll-mt-24 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            n="02"
            eyebrow="Selected concepts"
            title={
              <>
                Sites for{" "}
                <WordRotator
                  words={["restaurants", "marinas", "law firms", "trades", "studios"]}
                  className="text-brand-700"
                />
                <br className="hidden md:inline" />
                <span className="font-editorial italic font-normal text-brand-accent tracking-[-0.015em]">
                  built like Silicon Valley.
                </span>
              </>
            }
          />
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-ink-950 px-4 py-2 text-[13px] font-medium text-white transition-transform hover:-translate-y-px"
          >
            Discuss your industry
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <ul className="relative mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((it, i) => (
            <IndustryCard key={it.id} item={it} i={i} />
          ))}
        </ul>

        <p className="mt-8 text-center text-[12.5px] text-ink-600">
          Don&apos;t see your industry?{" "}
          <a href="#contact" className="font-medium text-brand-700 transition-colors hover:text-brand-800">
            Tell us about it →
          </a>
        </p>
      </div>
    </section>
  );
}

// Each industry card gets its own entry personality, keyed by index.
//   0 (Restaurant) — slides in from the left (hospitality, plate arriving)
//   1 (Marine)      — floats up (a boat rising on the tide)
//   2 (Professional)— scales in (architectural, considered)
//   3 (Trades)      — drops with weight (a hammer landing)
const CARD_ENTRIES: ReadonlyArray<{
  initial: Record<string, number | string>;
  spring?: boolean;
}> = [
  { initial: { opacity: 0, x: -36, y: 0 } }, // slide-left
  { initial: { opacity: 0, y: 38 } }, // float-up
  { initial: { opacity: 0, scale: 0.86, y: 0 }, spring: true }, // scale-in
  { initial: { opacity: 0, y: -28 } }, // drop-down
];

function IndustryCard({ item, i }: { item: Industry; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const cardScale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [0.97, 1.015, 0.97],
  );
  const cardBrightness = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [0.88, 1, 0.88],
  );
  const filter = useTransform(cardBrightness, (b) => `brightness(${b})`);

  const entry = CARD_ENTRIES[i] ?? CARD_ENTRIES[0];

  return (
    <motion.li
      ref={ref}
      initial={entry.initial}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={
        entry.spring
          ? {
              type: "spring",
              stiffness: 280,
              damping: 22,
              delay: i * 0.08,
            }
          : { duration: 0.75, delay: i * 0.08, ease: EASE }
      }
      style={{ scale: cardScale, filter }}
      className="relative"
    >
      <Tilt max={3} scale={1.008}>
        <a
          href="#contact"
          className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-ink-150 bg-white shadow-soft transition-shadow duration-500 hover:shadow-lift"
        >
          {/* Top label strip */}
          <div className="flex items-center justify-between px-4 pt-3 pb-2.5">
            <div className="flex items-baseline gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
              <span className="tabular-nums text-brand-700">{item.num}</span>
              <span aria-hidden className="h-px w-3 bg-ink-300" />
              <span className="text-ink-500">{item.year}</span>
              <span aria-hidden className="text-ink-300">·</span>
              <span className="text-ink-700">{item.category}</span>
            </div>
            <ArrowUpRight className="h-3 w-3 text-ink-400 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-700" />
          </div>

          {/* Compact faux preview */}
          <div className="relative mx-3 overflow-hidden rounded-lg" style={{ background: item.surface }}>
            <div className="absolute inset-0 bg-grid opacity-25" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(70% 60% at 75% 30%, rgba(255,255,255,0.55), transparent 70%)",
              }}
            />

            <div className="relative aspect-[4/3] p-3.5">
              <div className="flex items-center gap-1.5">
                <span
                  className="grid h-5 w-5 place-items-center rounded-full font-editorial text-[11px] italic leading-none transition-transform duration-500 group-hover:scale-110"
                  style={{ background: item.accent, color: "#fff" }}
                >
                  <span style={{ transform: "translateY(0.5px)" }}>{item.monogram}</span>
                </span>
                <SignatureName text={item.business} color={item.accent} />
              </div>

              <div
                className="absolute inset-x-3.5 bottom-3.5 font-editorial text-[clamp(0.95rem,1.4vw,1.05rem)] italic leading-[1.15] tracking-[-0.01em]"
                style={{ color: item.accent }}
              >
                <SignatureTagline text={item.tagline} color={item.accent} />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-2 px-4 pb-4 pt-3">
            <span className="grid h-6 w-6 flex-none place-items-center rounded-md bg-ink-950 text-white">
              <item.icon className="h-3 w-3" />
            </span>
            <span className="truncate text-[12px] text-ink-700">{item.features}</span>
          </div>
        </a>
      </Tilt>
    </motion.li>
  );
}

/* ─────────────────────────────────────────────
   Signatures — italic text reveals letter by
   letter when the card enters viewport. The
   slower stagger gives an editorial reveal.
   ───────────────────────────────────────────── */

function SignatureName({ text, color }: { text: string; color: string }) {
  return (
    <span
      className="font-editorial text-[12.5px] italic leading-none tracking-tight"
      style={{ color }}
      aria-label={text}
    >
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={`${ch}-${i}`}
          className="inline-block"
          aria-hidden
          initial={{ opacity: 0, y: 4, filter: "blur(4px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{
            duration: 0.4,
            delay: 0.25 + i * 0.025,
            ease: EASE,
          }}
        >
          {ch === " " ? " " : ch}
        </motion.span>
      ))}
    </span>
  );
}

function SignatureTagline({ text, color }: { text: string; color: string }) {
  const words = text.split(" ");
  return (
    <span style={{ color }} aria-label={text}>
      {words.map((word, wi) => (
        <span
          key={`${word}-${wi}`}
          className="inline-block whitespace-nowrap"
          aria-hidden
        >
          {Array.from(word).map((ch, ci) => (
            <motion.span
              key={`${ch}-${ci}`}
              className="inline-block"
              style={{ transformOrigin: "0% 100%" }}
              initial={{ opacity: 0, y: "0.3em", rotate: -4 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: 0.5,
                delay: 0.5 + (wi * 0.07) + ci * 0.018,
                ease: EASE,
              }}
            >
              {ch}
            </motion.span>
          ))}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </span>
  );
}
