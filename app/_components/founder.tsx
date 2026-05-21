"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Quote, MapPin } from "lucide-react";
import { SectionHeading, MonoLabel } from "./ui";
import { MorphLetters, RollingNumber } from "./motion-primitives";
import portrait from "../../public/img/beni-portrait-1.jpg";
import portraitAvatar from "../../public/img/beni-portrait-2.jpg";

const EASE = [0.32, 0.72, 0, 1] as const;
const ENTER = { once: true, margin: "-15% 0px" } as const;

type Stat = {
  k: string;
  v: string;
  // Optional numeric for RollingNumber treatment
  roll?: { to: number; format?: (n: number) => string };
};

const stats: Stat[] = [
  { k: "5+", v: "years coding", roll: { to: 5, format: (n) => `${n}+` } },
  {
    k: "100%",
    v: "custom-built",
    roll: { to: 100, format: (n) => `${n}%` },
  },
  { k: "1:1", v: "founder access" },
  { k: "06475", v: "ZIP code", roll: { to: 6475, format: (n) => String(n).padStart(5, "0") } },
];

export function Founder() {
  return (
    <section id="founder" className="relative scroll-mt-24 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={ENTER}
            transition={{ duration: 0.55, ease: EASE }}
            className="lg:col-span-5"
          >
            <PortraitCard />
          </motion.div>

          <div className="lg:col-span-7">
            <SectionHeading
              n="06"
              eyebrow="The founder"
              title={
                <>
                  Built by a 16-year-old{" "}
                  <span className="font-editorial italic font-normal text-brand-accent tracking-[-0.015em]">
                    who grew up on the shoreline.
                  </span>
                </>
              }
            />

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
              className="mt-6 text-[16.5px] leading-[1.65] text-ink-700"
            >
              <p>
                I&apos;m <span className="font-semibold text-ink-900">Beni Misenti</span>.
                I work in the same toolchain Vercel, Linear, and Stripe engineers use —
                Next.js, React, TypeScript, Tailwind — paired with modern AI assistants.
                That&apos;s how a one-person studio on the Connecticut shoreline
                competes with agencies five times the size. When you hire Old Saybrook
                IT Solutions, you get me directly. No account manager, no offshore
                contractor, no template — just one engineer who cares about your
                business and you can run into at the coffee shop.
              </p>
            </motion.div>

            <FounderQuote />
          </div>
        </div>
      </div>
    </section>
  );
}

function FounderQuote() {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={ENTER}
      transition={{ duration: 0.75, delay: 0.5, ease: EASE }}
      className="mt-7 rounded-xl bg-white p-5 hairline"
    >
      <motion.div
        initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
        whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
        viewport={ENTER}
        transition={{ type: "spring", stiffness: 360, damping: 18, delay: 0.7 }}
        className="inline-flex"
      >
        <Quote className="h-4 w-4 text-brand-600" />
      </motion.div>
      <blockquote className="mt-2 text-[15.5px] font-medium leading-[1.5] tracking-tight text-ink-900">
        &ldquo;The businesses I grew up around deserve websites as polished as
        the ones coming out of Silicon Valley. There&apos;s no reason a Main
        Street restaurant should look slower than a YC startup.&rdquo;
      </blockquote>
      <figcaption className="mt-3 flex items-center gap-2 text-[12px] text-ink-600">
        <span className="relative grid h-7 w-7 flex-none place-items-center overflow-hidden rounded-full ring-2 ring-inset ring-white shadow-[0_2px_8px_rgba(13,16,25,0.18)]">
          <Image
            src={portraitAvatar}
            alt="Beni Misenti portrait"
            fill
            placeholder="blur"
            sizes="32px"
            className="object-cover object-[50%_25%]"
          />
        </span>
        <span>
          <span className="font-medium text-ink-900">Beni Misenti</span>,
          Founder
        </span>
      </figcaption>
    </motion.figure>
  );
}

function PortraitCard() {
  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-xl bg-ink-950 p-px shadow-[0_24px_60px_-24px_rgba(13,16,25,0.45)]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[11px] bg-ink-950">
          {/* Photo with subtle continuous breathing scale */}
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.06 }}
            whileInView={{ scale: 1 }}
            viewport={ENTER}
            transition={{ duration: 2.4, ease: EASE }}
          >
            <Image
              src={portrait}
              alt="Beni Misenti, founder of Old Saybrook IT Solutions, photographed on the Connecticut shoreline at sunset."
              fill
              priority
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 500px"
              className="object-cover object-[50%_30%]"
            />
          </motion.div>

          {/* Clip-path reveal — wipes from top to bottom on enter */}
          <motion.div
            aria-hidden
            className="absolute inset-0"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            whileInView={{ clipPath: "inset(0% 0 0 0)" }}
            viewport={ENTER}
            transition={{ duration: 1.0, ease: [0.55, 0, 0.25, 1] }}
            style={{ background: "transparent" }}
          />

          {/* Gradient overlay */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(6,7,13,0.55) 0%, rgba(6,7,13,0) 18%, rgba(6,7,13,0) 55%, rgba(6,7,13,0.80) 100%)",
            }}
          />
          <motion.div
            aria-hidden
            className="absolute inset-x-0 top-0 h-px origin-center"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(99,165,250,0.85), transparent)",
            }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={ENTER}
            transition={{ duration: 1.0, delay: 0.5, ease: EASE }}
          />

          {/* Pills */}
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={ENTER}
            transition={{ duration: 0.5, delay: 1.2, ease: EASE }}
            className="absolute inset-x-0 top-0 flex items-center justify-between p-5"
          >
            <span className="inline-flex items-center gap-1.5 rounded-md bg-black/30 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/90 ring-1 ring-inset ring-white/15 backdrop-blur">
              <span className="relative inline-flex h-1.5 w-1.5">
                <span
                  className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70"
                  style={{ animation: "var(--animate-pulse-dot)" }}
                />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              Available · Spring 2026
            </span>
            <span className="rounded-md bg-black/30 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/75 ring-1 ring-inset ring-white/10 backdrop-blur">
              Est. 2024
            </span>
          </motion.div>

          {/* Name — letter cascade on enter */}
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <div className="text-[clamp(2.25rem,6vw,4rem)] font-semibold leading-[0.95] tracking-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.6)]">
              <MorphLetters text="Beni" delay={1.0} stagger={0.04} />
              <br />
              <MorphLetters text="Misenti" delay={1.2} stagger={0.04} />
            </div>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.6, delay: 1.7, ease: EASE }}
              className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-brand-200"
            >
              <MapPin className="h-3 w-3" />
              Old Saybrook · CT · 06475
            </motion.div>
          </div>
        </div>
      </div>

      {/* Stat tiles — flip in like a scoreboard */}
      <div className="relative -mt-5 ml-4 mr-2 grid grid-cols-2 gap-2 rounded-xl bg-white p-3 hairline">
        {stats.map((s, i) => (
          <StatTile key={s.v} stat={s} index={i} />
        ))}
      </div>
    </div>
  );
}

function StatTile({ stat, index }: { stat: Stat; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, rotateX: -28 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={ENTER}
      transition={{
        type: "spring",
        stiffness: 320,
        damping: 22,
        delay: 1.4 + index * 0.1,
      }}
      style={{ transformPerspective: 600 }}
      className="rounded-md bg-ink-25 p-2.5"
    >
      <div className="text-[18px] font-semibold leading-none tracking-tight text-ink-900">
        {stat.roll ? (
          <RollingNumber
            to={stat.roll.to}
            format={stat.roll.format}
            startDelay={1.6 + index * 0.1}
            duration={1.1}
          />
        ) : (
          stat.k
        )}
      </div>
      <MonoLabel className="mt-1.5 block">{stat.v}</MonoLabel>
    </motion.div>
  );
}
