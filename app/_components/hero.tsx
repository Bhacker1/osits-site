"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, Sparkles, Compass } from "lucide-react";
import { DemoShowcase } from "./demo-showcase";
import { Magnetic, MorphLetters, RollingNumber } from "./motion-primitives";
import shoreline from "../../public/img/old-saybrook-shoreline.jpg";

const EASE = [0.32, 0.72, 0, 1] as const;
const fadeUp = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: i * 0.06, ease: EASE },
});

export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-[#0a0a0c]">
      <LinearHero />
      <PhotoMetaStrip />
      <DemoShowcase />
    </section>
  );
}

/* ─────────────────────────────────────────────
   LINEAR-GRADE HERO
   Dark base · aurora mesh · centered editorial type · floating photo
   ───────────────────────────────────────────── */

function LinearHero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const photoY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);
  const photoRotate = useTransform(scrollYProgress, [0, 1], [0, -2.5]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  // Headline exit choreography — fades + scales down as you scroll out
  const textOpacity = useTransform(scrollYProgress, [0, 0.55, 0.95], [1, 1, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const textScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const textFilter = useTransform(
    scrollYProgress,
    [0, 0.7, 1],
    ["blur(0px)", "blur(0px)", "blur(6px)"],
  );

  return (
    <div
      ref={ref}
      className="relative isolate overflow-hidden pt-32 pb-24 sm:pt-36 sm:pb-32"
    >
      {/* Background mesh */}
      <Background bgY={bgY} />

      <motion.div
        className="relative mx-auto max-w-7xl px-6"
        style={{
          opacity: textOpacity,
          y: textY,
          scale: textScale,
          filter: textFilter,
        }}
      >
        {/* Status pill */}
        <motion.div {...fadeUp(0)} className="flex justify-center">
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] text-white/90 transition-colors hover:text-white"
            style={{
              background: "rgba(255,255,255,0.05)",
              boxShadow:
                "inset 0 0 0 1px rgba(255,255,255,0.10), 0 8px 24px -10px rgba(99,102,241,0.4)",
            }}
          >
            <span className="relative inline-flex h-1.5 w-1.5">
              <span
                className="absolute inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400 opacity-70"
                style={{ animation: "var(--animate-pulse-dot)" }}
              />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            <span className="font-mono uppercase tracking-[0.18em] text-[10.5px]">
              Booking Spring &apos;26 ·{" "}
              <RollingNumber to={3} startDelay={1.0} duration={1.0} /> slots open
            </span>
            <span className="font-mono text-[10.5px] text-white/55">→</span>
          </a>
        </motion.div>

        {/* Headline — letter-by-letter morph entry */}
        <h1 className="mx-auto mt-8 max-w-5xl text-center text-[clamp(2.75rem,7.5vw,6.5rem)] font-semibold leading-[0.96] tracking-[-0.034em] text-white">
          <MorphLetters text="Enterprise-grade websites," delay={0.18} />
          <br className="hidden sm:inline" />
          <span
            className="font-editorial italic font-normal tracking-[-0.014em]"
            style={{ color: "#a5b4fc" }}
          >
            <MorphLetters text="engineered locally." delay={0.55} italic />
          </span>
        </h1>

        {/* Subtitle */}
        <motion.p
          {...fadeUp(2)}
          className="mx-auto mt-8 max-w-2xl text-center text-[17px] leading-[1.6] text-white/75 sm:text-[18px]"
        >
          A one-person studio shipping the same caliber of website you&apos;d
          expect from Vercel or Stripe — AI-native, built with the same modern
          toolchain, from the mouth of the Connecticut River.
        </motion.p>

        {/* CTAs */}
        <motion.div
          {...fadeUp(3)}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Magnetic strength={0.18}>
            <a
              href="#contact"
              className="glow-cta group inline-flex items-center gap-2 rounded-full px-6 py-3 text-[14px] font-medium text-white transition-transform hover:-translate-y-px"
              style={{
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0.04)), linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.25), 0 1px 2px rgba(0,0,0,0.4), 0 12px 28px -10px rgba(99,102,241,0.55)",
              }}
            >
              Start a project
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </a>
          </Magnetic>
          <a
            href="#industries"
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-[14px] font-medium text-white/90 transition-all hover:bg-white/8 hover:text-white"
            style={{
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#a5b4fc]" />
            See selected work
          </a>
        </motion.div>
      </motion.div>

      {/* Floating photo card */}
      <FloatingPhoto y={photoY} scale={photoScale} rotate={photoRotate} />
    </div>
  );
}

function Background({ bgY }: { bgY: MotionValue<number> }) {
  return (
    <>
      {/* Pure dark base */}
      <div className="absolute inset-0 -z-30 bg-[#0a0a0c]" />

      {/* Aurora mesh */}
      <motion.div
        aria-hidden
        style={{ y: bgY }}
        className="absolute inset-0 -z-20"
      >
        <div className="aurora-dark" />
      </motion.div>

      {/* Faint grid */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-grid-dark opacity-60"
        style={{
          maskImage:
            "radial-gradient(ellipse 90% 70% at 50% 30%, black 30%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 70% at 50% 30%, black 30%, transparent 80%)",
        }}
      />

      {/* Tight halo behind the headline */}
      <div
        aria-hidden
        className="absolute left-1/2 top-32 -z-10 h-[400px] w-[1100px] -translate-x-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, rgba(99,102,241,0.20), transparent 70%)",
          filter: "blur(20px)",
        }}
      />

      {/* Noise */}
      <div aria-hidden className="noise -z-10" />

      {/* Bottom fade into next section */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, rgba(10,10,12,0.85) 70%, #0a0a0c 100%)",
        }}
      />
    </>
  );
}

function FloatingPhoto({
  y,
  scale,
  rotate,
}: {
  y: MotionValue<number>;
  scale: MotionValue<number>;
  rotate: MotionValue<number>;
}) {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 60, rotate: -0.6 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 1.1, delay: 0.4, ease: EASE }}
      style={{ y, scale, rotate }}
      className="relative mx-auto mt-20 max-w-5xl px-6"
    >
      {/* Glow underneath */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-10 -bottom-10 h-32 -z-10 rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, rgba(99,102,241,0.45), rgba(56,189,248,0.20) 50%, transparent 80%)",
          filter: "blur(36px)",
        }}
      />

      {/* Outer gradient ring — editorial print frame */}
      <div className="relative gradient-border rounded-2xl bg-[#0c0c10] p-2 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.7),0_8px_24px_-8px_rgba(99,102,241,0.45)]">
        {/* Photo */}
        <div className="relative overflow-hidden rounded-xl">
          <div className="relative aspect-[16/7.5]">
            <Image
              src={shoreline}
              alt="Lynde Point Lighthouse and a sailboat at the mouth of the Connecticut River."
              fill
              priority
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 1100px"
              className="ken-burns object-cover object-[55%_45%]"
            />

            {/* Editorial overlay */}
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(115deg, rgba(6,7,13,0.55) 0%, rgba(6,7,13,0.15) 40%, transparent 65%), linear-gradient(180deg, transparent 60%, rgba(6,7,13,0.65) 100%)",
              }}
            />

            {/* Light-beam sweep — slow horizontal pass referencing the
                lighthouse beam. Subtle by design — feels alive, not flashy. */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.08) 48%, rgba(165,180,252,0.12) 50%, rgba(255,255,255,0.08) 52%, transparent 65%)",
                mixBlendMode: "screen",
              }}
              animate={{ x: ["-120%", "120%"] }}
              transition={{
                duration: 14,
                repeat: Infinity,
                ease: "easeInOut",
                repeatDelay: 6,
              }}
            />

            {/* Top-right info chip */}
            <div className="absolute right-4 top-4 hidden items-center gap-2 rounded-md bg-black/40 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/85 ring-1 ring-inset ring-white/15 backdrop-blur sm:inline-flex">
              <Compass className="h-3 w-3 text-[#a5b4fc]" />
              41.27°N · Saybrook Point
            </div>

            {/* Bottom caption */}
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
              <div>
                <div className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/60">
                  Featured · Lynde Point Light
                </div>
                <div
                  className="font-editorial mt-1 text-[clamp(1.1rem,1.8vw,1.5rem)] italic text-white"
                  style={{ letterSpacing: "-0.012em" }}
                >
                  Where the river meets the Sound.
                </div>
              </div>
              <span className="hidden font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/65 sm:inline">
                Lynde Point · Saybrook
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom stickers */}
      <div className="pointer-events-none absolute -bottom-3 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 sm:flex">
        <span
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/85"
          style={{
            background: "rgba(20,20,26,0.9)",
            boxShadow:
              "inset 0 0 0 1px rgba(255,255,255,0.10), 0 12px 30px -10px rgba(0,0,0,0.6)",
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Production · Edge
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/85"
          style={{
            background: "rgba(20,20,26,0.9)",
            boxShadow:
              "inset 0 0 0 1px rgba(255,255,255,0.10), 0 12px 30px -10px rgba(0,0,0,0.6)",
          }}
        >
          <Sparkles className="h-3 w-3 text-[#a5b4fc]" />
          AI-native build
        </span>
      </div>
    </motion.figure>
  );
}

/* ─────────────────────────────────────────────
   TRUST STRIP — band between hero and demo
   Dark band that answers buyer questions, not coordinates
   ───────────────────────────────────────────── */

function PhotoMetaStrip() {
  const items = [
    {
      label: "Legal",
      value: "Registered LLC",
      hint: "Connecticut · Insured",
    },
    {
      label: "Pricing",
      value: "Fixed-fee",
      hint: "Line-itemed before you sign",
    },
    {
      label: "Ownership",
      value: "You own the code",
      hint: "Git transferred at launch",
    },
    {
      label: "Engagement",
      value: "1:1 with Beni",
      hint: "No account managers",
    },
  ];
  return (
    <div
      className="relative border-y border-white/10 bg-[#0a0a0c]"
      style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)" }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 sm:grid-cols-4">
        {items.map((s, i) => (
          <div
            key={s.label}
            className={`relative px-5 py-6 sm:px-7 ${
              i > 0 ? "border-l border-white/10" : ""
            } ${i >= 2 ? "border-t border-white/10 sm:border-t-0" : ""}`}
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/60">
              {s.label}
            </div>
            <div className="mt-1.5 text-[16px] font-semibold tracking-tight text-white">
              {s.value}
            </div>
            <div className="mt-0.5 text-[11px] text-white/55">{s.hint}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
