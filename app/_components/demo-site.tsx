"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  ChevronRight,
  Minus,
  Plus,
  ArrowUpRight,
  MapPin,
  Phone,
  Clock,
  Compass,
  Check,
} from "lucide-react";
import shoreline from "../../public/img/old-saybrook-shoreline.jpg";
import { Magnetic, MorphLetters, RollingNumber } from "./motion-primitives";

const EASE = [0.32, 0.72, 0, 1] as const;
// Trigger animations slightly before they enter the viewport so they're
// visible on first paint instead of after scroll.
const ENTER = { once: true, margin: "-12% 0px" } as const;

/* ───── Palette — warm hospitality cream + deep coastal navy ───── */
const C = {
  bg: "#f3ecdc",
  bgSoft: "#ebe3d0",
  surface: "#fbf7eb",
  ink: "#15110d",
  inkSub: "#5a5044",
  inkMute: "#9a907f",
  line: "rgba(21,17,13,0.10)",
  lineStrong: "rgba(21,17,13,0.16)",
  navy: "#143456",
  navyDeep: "#0c1f37",
  rust: "#a84e2a",
};

// Single source of truth for the restaurant identity.
const RESTAURANT = {
  name: "The Tidemark",
  initials: "T",
  tagline: "A coastal kitchen on the point.",
  est: "Est. 2014",
  phoneDisplay: "(860) 555-0142",
  phoneTel: "+18605550142",
  address: ["12 Ferry Point Road", "Old Saybrook, Connecticut 06475"],
  coords: "41°16′00″N · 72°20′34″W",
  hoursLine1: "Wednesday — Sunday",
  hoursLine2: "5:30 — 10:00 pm · last seating 9:30",
  hoursLine3: "Closed Monday & Tuesday",
  founderName: "Chef Wren Calloway",
  founderRole: "Chef · proprietor",
};

/* ─────────────────────────────────────────────
   ROOT
   ───────────────────────────────────────────── */

export function DemoSite() {
  return (
    <article
      className="relative font-sans"
      style={{ background: C.bg, color: C.ink }}
    >
      <SiteNav />
      <Hero />
      <PressTicker />
      <Story />
      <Menu />
      <Reservations />
      <PressQuotes />
      <Visit />
      <DemoFooter />
    </article>
  );
}

/* ─────────────────────────────────────────────
   STICKY NAV
   ───────────────────────────────────────────── */

function SiteNav() {
  const links = [
    { href: "#menu", label: "Menu" },
    { href: "#reserve", label: "Reserve" },
    { href: "#story", label: "Story" },
    { href: "#press", label: "Press" },
    { href: "#visit", label: "Visit" },
  ];
  return (
    <header
      className="sticky top-0 z-30 backdrop-blur"
      style={{
        background: "rgba(243,236,220,0.82)",
        borderBottom: `1px solid ${C.line}`,
      }}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4">
        <a href="#" className="flex items-center gap-2.5">
          <Monogram />
          <div className="flex items-baseline gap-2">
            <span
              className="font-editorial text-[20px] italic leading-none tracking-tight"
              style={{ color: C.ink }}
            >
              {RESTAURANT.name}
            </span>
            <span
              className="hidden font-mono text-[10px] uppercase tracking-[0.16em] sm:inline"
              style={{ color: C.inkMute }}
            >
              {RESTAURANT.est}
            </span>
          </div>
        </a>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors"
              style={{ color: C.inkSub }}
              onMouseEnter={(e) => (e.currentTarget.style.color = C.navy)}
              onMouseLeave={(e) => (e.currentTarget.style.color = C.inkSub)}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <a
          href="#reserve"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition-transform hover:-translate-y-px"
          style={{
            background: C.ink,
            color: C.bg,
            boxShadow: "0 6px 16px -8px rgba(21,17,13,0.4)",
          }}
        >
          Reserve
          <ChevronRight className="h-3 w-3" />
        </a>
      </div>
    </header>
  );
}

function Monogram() {
  return (
    <span
      className="grid h-8 w-8 place-items-center rounded-full font-editorial italic"
      style={{
        background: C.navy,
        color: C.bg,
        fontSize: "16px",
        lineHeight: "1",
      }}
    >
      <span style={{ transform: "translateY(0.5px)" }}>
        {RESTAURANT.initials}
      </span>
    </span>
  );
}

/* ─────────────────────────────────────────────
   HERO — photo-led, letter-cascade headline
   ───────────────────────────────────────────── */

function Hero() {
  return (
    <section
      className="relative isolate overflow-hidden"
      style={{ background: C.bg }}
    >
      <div className="relative h-[82vh] min-h-[620px] w-full overflow-hidden">
        <Image
          src={shoreline}
          alt="Lynde Point Lighthouse and a sailboat at the mouth of the Connecticut River."
          fill
          priority
          sizes="100vw"
          className="ken-burns object-cover object-[55%_45%]"
        />

        {/* Vignette */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(15,12,8,0.32) 0%, rgba(15,12,8,0.05) 30%, rgba(15,12,8,0.05) 55%, rgba(15,12,8,0.55) 100%)",
          }}
        />

        {/* Top mono attribution */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
          className="absolute inset-x-0 top-0 z-10"
        >
          <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 pt-7 font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/85">
            <span className="inline-flex items-center gap-2">
              <Compass className="h-3 w-3" />
              41.27°N · 72.34°W
            </span>
            <span
              className="hidden sm:inline"
              style={{ color: "rgba(255,255,255,0.65)" }}
            >
              Saybrook Point · Connecticut
            </span>
          </div>
        </motion.div>

        <div className="relative z-10 mx-auto flex h-full max-w-[1200px] flex-col justify-end px-6 pb-16 sm:pb-20">
          {/* Eyebrow with drawing rule */}
          <div className="flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.22em] text-white/85">
            <span>A coastal kitchen</span>
            <motion.span
              aria-hidden
              className="h-px w-6 origin-left bg-white/55"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
            />
            <span style={{ color: "rgba(255,255,255,0.7)" }}>
              On the point
            </span>
          </div>

          {/* Letter-cascade headline */}
          <h1 className="font-editorial mt-5 max-w-4xl text-[clamp(2.75rem,7vw,6rem)] italic leading-[0.98] tracking-[-0.014em] text-white">
            <MorphLetters
              text="Where the Connecticut River"
              delay={0.55}
              stagger={0.018}
            />
            <br />
            <MorphLetters
              text="meets the Sound."
              delay={1.35}
              stagger={0.022}
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.85, ease: EASE }}
            className="mt-6 max-w-xl text-[16.5px] leading-[1.6] text-white/90"
          >
            A small, considered dining room on the point where the river
            meets the Sound. Dinner Wednesday through Sunday, with the
            day&apos;s catch and a view of the beam.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 2.05, ease: EASE }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Magnetic strength={0.18}>
              <a
                href="#reserve"
                className="group inline-flex items-center gap-2 rounded-full px-5 py-3 text-[13.5px] font-medium transition-transform hover:-translate-y-px"
                style={{
                  background: C.bg,
                  color: C.ink,
                  boxShadow: "0 12px 28px -10px rgba(0,0,0,0.4)",
                }}
              >
                Reserve a table
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </a>
            </Magnetic>
            <a
              href="#menu"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-[13.5px] font-medium text-white ring-1 ring-inset ring-white/30 backdrop-blur transition-colors hover:bg-white/10"
            >
              Tonight&apos;s menu
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <div className="ml-1 inline-flex items-center gap-1.5 text-[12.5px] text-white/85">
              <Star
                className="h-3.5 w-3.5 fill-current"
                style={{ color: "#f0c560" }}
              />
              <span className="tabular-nums">
                <RollingNumber
                  to={49}
                  format={(n) => `${Math.floor(n / 10)}.${n % 10}`}
                  startDelay={2.4}
                  duration={1.2}
                />
              </span>
              <span style={{ color: "rgba(255,255,255,0.55)" }}>·</span>
              <span>
                <RollingNumber to={482} startDelay={2.4} duration={1.4} />{" "}
                reviews
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   PRESS TICKER — invented publications
   ───────────────────────────────────────────── */

function PressTicker() {
  const items = [
    "Coastal Quarterly",
    "Northeast Table",
    "Edible Shoreline",
    "Hearth &amp; Tide",
    "The Eastern Atlantic",
    "Lighthouse Review",
  ];
  return (
    <div
      style={{
        background: C.bgSoft,
        borderBottom: `1px solid ${C.line}`,
        borderTop: `1px solid ${C.line}`,
      }}
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-9 sm:flex-row sm:items-baseline sm:gap-10">
        <motion.span
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={ENTER}
          transition={{ duration: 0.5, ease: EASE }}
          className="font-mono text-[10px] uppercase tracking-[0.18em]"
          style={{ color: C.inkMute }}
        >
          Featured in
        </motion.span>
        <ul className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
          {items.map((it, i) => (
            <motion.li
              key={it}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.55, delay: i * 0.06, ease: EASE }}
              className="font-editorial text-[17px] italic leading-none"
              style={{ color: C.inkSub, letterSpacing: "-0.005em" }}
              dangerouslySetInnerHTML={{ __html: it }}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   STORY
   ───────────────────────────────────────────── */

function Story() {
  return (
    <section
      id="story"
      className="relative scroll-mt-16 py-24 sm:py-32"
      style={{ background: C.bg }}
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 gap-14 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-4">
            <Eyebrow>Our story</Eyebrow>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.7, delay: 0.4, ease: EASE }}
              className="mt-4 max-w-xs text-[14.5px] leading-[1.65]"
              style={{ color: C.inkSub }}
            >
              We opened in a converted bait shed in 2014. A dozen seats,
              one wood stove, and whatever the day&apos;s boats brought us.
              The point of view hasn&apos;t changed.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={ENTER}
            transition={{ duration: 0.85, ease: EASE }}
            className="md:col-span-8"
          >
            <blockquote
              className="font-editorial text-[clamp(2rem,4vw,3.25rem)] italic leading-[1.12] tracking-[-0.012em]"
              style={{ color: C.ink }}
            >
              <span aria-hidden style={{ color: C.navy }}>
                &ldquo;
              </span>
              The fish are local. The dining room is small. The lighthouse
              still works. We keep the menu short on purpose — there are
              only so many things worth cooking on a Tuesday.
              <span aria-hidden style={{ color: C.navy }}>
                &rdquo;
              </span>
            </blockquote>

            <motion.figcaption
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
              className="mt-8 flex items-center gap-3"
            >
              <span
                className="grid h-10 w-10 place-items-center rounded-full font-editorial text-[14px] italic"
                style={{ background: C.navy, color: C.bg }}
              >
                WC
              </span>
              <div className="leading-tight">
                <div
                  className="text-[13.5px] font-medium"
                  style={{ color: C.ink }}
                >
                  {RESTAURANT.founderName}
                </div>
                <div
                  className="font-mono text-[10.5px] uppercase tracking-[0.16em] mt-0.5"
                  style={{ color: C.inkMute }}
                >
                  {RESTAURANT.founderRole}
                </div>
              </div>
            </motion.figcaption>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   MENU
   ───────────────────────────────────────────── */

type Dish = {
  name: string;
  desc: string;
  price: string;
  badge?: "Signature" | "Tonight";
};

const dishes: Dish[] = [
  {
    name: "Blackfish Crudo",
    desc: "Diver scallop, Meyer lemon, shoreline sorrel, Spanish olive oil.",
    price: "24",
    badge: "Tonight",
  },
  {
    name: "Saybrook Chowder",
    desc: "A bowl, a roll, the way it should be — quahogs from the point, two kinds of potato, very little else.",
    price: "18",
    badge: "Signature",
  },
  {
    name: "Stonington Halibut",
    desc: "Cooked over hearth coals — brown butter, capers, charred lemon, an old-vine olive.",
    price: "42",
  },
  {
    name: "Wednesday Bouillabaisse",
    desc: "Three fishes from this morning, saffron, fennel, sourdough toasted on the wood stove.",
    price: "36",
    badge: "Tonight",
  },
  {
    name: "Lobster Provisions",
    desc: "A two-pound Connecticut lobster — drawn butter, brown bread, nothing else.",
    price: "54",
  },
  {
    name: "The Chef's Plate",
    desc: "Today's catch, however the kitchen feels like cooking it. We&apos;ll bring you something.",
    price: "MP",
  },
];

function Menu() {
  return (
    <section
      id="menu"
      className="relative scroll-mt-16 py-24 sm:py-32"
      style={{
        background: C.bgSoft,
        borderTop: `1px solid ${C.line}`,
        borderBottom: `1px solid ${C.line}`,
      }}
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <header className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Eyebrow>Tonight&apos;s menu</Eyebrow>
            <motion.h2
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.8, ease: EASE }}
              className="font-editorial mt-4 text-[clamp(2.25rem,4.6vw,3.75rem)] italic leading-[1.02] tracking-[-0.014em]"
              style={{ color: C.ink }}
            >
              Pulled from the dock <br />
              this morning.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
              className="mt-5 max-w-md text-[15px] leading-[1.7]"
              style={{ color: C.inkSub }}
            >
              The full menu changes daily. These are the dishes the kitchen
              is proudest of tonight.
            </motion.p>
            <motion.a
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.6, delay: 0.35, ease: EASE }}
              href="#"
              className="mt-7 inline-flex items-center gap-1.5 text-[13.5px] font-medium transition-colors"
              style={{ color: C.navy }}
            >
              View the full menu
              <ArrowUpRight className="h-3.5 w-3.5" />
            </motion.a>
          </div>

          <ul
            className="md:col-span-7 divide-y"
            style={{ borderColor: C.line }}
          >
            {dishes.map((d, i) => (
              <DishRow key={d.name} dish={d} i={i} />
            ))}
          </ul>
        </header>
      </div>
    </section>
  );
}

function DishRow({ dish, i }: { dish: Dish; i: number }) {
  const [hover, setHover] = useState(false);
  const badgeColor = dish.badge === "Signature" ? C.navy : C.rust;
  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={ENTER}
      transition={{ duration: 0.55, delay: i * 0.05, ease: EASE }}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      className="grid grid-cols-[1fr_auto] items-baseline gap-6 py-6 transition-colors first:pt-0 last:pb-0"
    >
      <div>
        <div className="flex flex-wrap items-baseline gap-3">
          <h3
            className="font-editorial text-[26px] italic leading-tight tracking-tight transition-colors"
            style={{ color: hover ? C.navy : C.ink }}
          >
            {dish.name}
          </h3>
          {dish.badge && (
            <span
              className="font-mono text-[9.5px] uppercase tracking-[0.18em]"
              style={{ color: badgeColor }}
            >
              {dish.badge}
            </span>
          )}
        </div>
        <p
          className="mt-1.5 max-w-prose text-[14.5px] leading-[1.6]"
          style={{ color: C.inkSub }}
          dangerouslySetInnerHTML={{ __html: dish.desc }}
        />
      </div>

      <div
        className="font-editorial text-[26px] italic tabular-nums leading-none"
        style={{ color: C.ink }}
      >
        {dish.price === "MP" ? "MP" : `$${dish.price}`}
      </div>
    </motion.li>
  );
}

/* ─────────────────────────────────────────────
   RESERVATIONS — interactive widget with confirm state
   ───────────────────────────────────────────── */

const DAYS = [
  { d: "Wed", n: 21, available: true },
  { d: "Thu", n: 22, available: true },
  { d: "Fri", n: 23, available: false },
  { d: "Sat", n: 24, available: true },
  { d: "Sun", n: 25, available: true },
  { d: "Mon", n: 26, available: false },
  { d: "Tue", n: 27, available: false },
];

const TIMES = ["5:30", "6:00", "6:30", "7:00", "7:30", "8:00", "8:30"];
const FULL_DAYS = [
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
];

function Reservations() {
  const [day, setDay] = useState(0);
  const [time, setTime] = useState(3);
  const [party, setParty] = useState(2);
  const [confirmed, setConfirmed] = useState(false);

  const selectedDay = DAYS[day];
  const selectedTime = TIMES[time];

  return (
    <section
      id="reserve"
      className="relative scroll-mt-16 py-24 sm:py-32"
      style={{ background: C.bg }}
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <header className="mx-auto max-w-2xl text-center">
          <Eyebrow center>Reservations</Eyebrow>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={ENTER}
            transition={{ duration: 0.8, ease: EASE }}
            className="font-editorial mt-4 text-[clamp(2.25rem,4.6vw,3.75rem)] italic leading-[1.02] tracking-[-0.014em]"
            style={{ color: C.ink }}
          >
            A table at {RESTAURANT.name}.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={ENTER}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="mx-auto mt-5 max-w-lg text-[15px] leading-[1.7]"
            style={{ color: C.inkSub }}
          >
            Reservations open six weeks ahead. Walk-ins welcome at the
            oyster bar.
          </motion.p>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={ENTER}
          transition={{ duration: 0.85, delay: 0.3, ease: EASE }}
          className="mt-14 overflow-hidden rounded-2xl"
          style={{
            background: C.surface,
            boxShadow: `inset 0 0 0 1px ${C.line}, 0 24px 60px -30px rgba(21,17,13,0.18)`,
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {!confirmed ? (
              <motion.div
                key="picker"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <div
                  className="grid grid-cols-1 gap-px lg:grid-cols-3"
                  style={{ background: C.line }}
                >
                  {/* Date */}
                  <div
                    className="p-8 sm:p-9"
                    style={{ background: C.surface }}
                  >
                    <div className="flex items-center justify-between">
                      <Label>Choose a date</Label>
                      <span
                        className="font-mono text-[10px] uppercase tracking-[0.16em]"
                        style={{ color: C.inkMute }}
                      >
                        May 2026
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-7 gap-1.5">
                      {DAYS.map((d, i) => {
                        const isActive = i === day;
                        const disabled = !d.available;
                        return (
                          <motion.button
                            key={i}
                            type="button"
                            disabled={disabled}
                            onClick={() => setDay(i)}
                            whileTap={
                              disabled ? undefined : { scale: 0.96 }
                            }
                            className={`group relative flex flex-col items-center rounded-md px-1 py-2.5 transition-all ${
                              disabled
                                ? "cursor-not-allowed opacity-30"
                                : "hover:bg-black/5"
                            }`}
                            style={{
                              background: isActive ? C.navy : "transparent",
                              color: isActive ? C.bg : C.ink,
                            }}
                          >
                            <span
                              className="font-mono text-[9.5px] uppercase tracking-[0.14em]"
                              style={{ opacity: 0.7 }}
                            >
                              {d.d}
                            </span>
                            <span className="mt-1 font-editorial text-[20px] italic tabular-nums leading-none">
                              {d.n}
                            </span>
                            {disabled && (
                              <span
                                aria-hidden
                                className="absolute left-1/2 top-1/2 h-px w-6 -translate-x-1/2 -translate-y-1/2 rotate-[-22deg]"
                                style={{
                                  background: "rgba(21,17,13,0.35)",
                                }}
                              />
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time */}
                  <div
                    className="p-8 sm:p-9"
                    style={{ background: C.surface }}
                  >
                    <Label>Choose a time</Label>
                    <div className="mt-5 grid grid-cols-4 gap-1.5 sm:grid-cols-7 lg:grid-cols-4">
                      {TIMES.map((t, i) => {
                        const isActive = i === time;
                        return (
                          <motion.button
                            key={t}
                            type="button"
                            onClick={() => setTime(i)}
                            whileTap={{ scale: 0.96 }}
                            className="rounded-md py-2 text-[13px] font-medium tabular-nums transition-all hover:bg-black/5"
                            style={{
                              background: isActive ? C.navy : "transparent",
                              color: isActive ? C.bg : C.ink,
                              boxShadow: isActive
                                ? `0 6px 16px -8px ${C.navy}`
                                : `inset 0 0 0 1px ${C.line}`,
                            }}
                          >
                            {t}
                          </motion.button>
                        );
                      })}
                    </div>
                    <div
                      className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em]"
                      style={{ color: C.inkMute }}
                    >
                      All times eastern · last seating 9:30 pm
                    </div>
                  </div>

                  {/* Party */}
                  <div
                    className="p-8 sm:p-9"
                    style={{ background: C.surface }}
                  >
                    <Label>Party size</Label>
                    <div className="mt-5 flex items-center gap-3">
                      <motion.button
                        type="button"
                        onClick={() =>
                          setParty(Math.max(1, party - 1))
                        }
                        whileTap={{ scale: 0.92 }}
                        className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-black/5"
                        style={{
                          color: C.ink,
                          boxShadow: `inset 0 0 0 1px ${C.line}`,
                        }}
                        aria-label="Decrease party size"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </motion.button>
                      <div
                        className="flex-1 rounded-md py-2 text-center"
                        style={{ background: "rgba(21,17,13,0.04)" }}
                      >
                        <span
                          className="font-editorial text-[22px] italic tabular-nums leading-none"
                          style={{ color: C.ink }}
                        >
                          {party}
                        </span>
                        <span
                          className="ml-1.5 font-mono text-[10px] uppercase tracking-[0.16em]"
                          style={{ color: C.inkMute }}
                        >
                          {party === 1 ? "guest" : "guests"}
                        </span>
                      </div>
                      <motion.button
                        type="button"
                        onClick={() =>
                          setParty(Math.min(8, party + 1))
                        }
                        whileTap={{ scale: 0.92 }}
                        className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-black/5"
                        style={{
                          color: C.ink,
                          boxShadow: `inset 0 0 0 1px ${C.line}`,
                        }}
                        aria-label="Increase party size"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </motion.button>
                    </div>
                    <div
                      className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em]"
                      style={{ color: C.inkMute }}
                    >
                      Parties larger than 8 — call{" "}
                      {RESTAURANT.phoneDisplay}
                    </div>
                  </div>
                </div>

                {/* Summary + CTA */}
                <div
                  className="flex flex-col items-start gap-5 px-8 py-7 sm:flex-row sm:items-center sm:px-9"
                  style={{
                    background: C.bgSoft,
                    borderTop: `1px solid ${C.line}`,
                  }}
                >
                  <div className="flex-1">
                    <Label>Your reservation</Label>
                    <div
                      className="mt-1.5 font-editorial text-[clamp(1.5rem,2.4vw,2rem)] italic leading-snug tracking-[-0.012em]"
                      style={{ color: C.ink }}
                    >
                      {FULL_DAYS[day]}, May{" "}
                      <span className="tabular-nums">
                        {selectedDay.n}
                      </span>
                      <span style={{ color: C.inkMute }}> · </span>
                      <span className="tabular-nums">
                        {selectedTime} pm
                      </span>
                      <span style={{ color: C.inkMute }}> · </span>
                      for{" "}
                      <span className="tabular-nums">{party}</span>
                    </div>
                  </div>

                  <Magnetic strength={0.2}>
                    <motion.button
                      onClick={() => setConfirmed(true)}
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 0, scale: 0.99 }}
                      transition={{ duration: 0.15, ease: EASE }}
                      className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-[14px] font-medium"
                      style={{
                        background: C.navy,
                        color: C.bg,
                        boxShadow: `0 12px 28px -10px ${C.navy}`,
                      }}
                    >
                      Confirm reservation
                      <ChevronRight className="h-4 w-4" />
                    </motion.button>
                  </Magnetic>
                </div>
              </motion.div>
            ) : (
              <ReservationConfirmed
                key="confirmed"
                dayLabel={FULL_DAYS[day]}
                dayNum={selectedDay.n}
                time={selectedTime}
                party={party}
                onReset={() => setConfirmed(false)}
              />
            )}
          </AnimatePresence>
        </motion.div>

        <p
          className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.16em]"
          style={{ color: C.inkMute }}
        >
          Free cancellation up to 24 hours · 1.5% card deposit on parties of
          6+
        </p>
      </div>
    </section>
  );
}

function ReservationConfirmed({
  dayLabel,
  dayNum,
  time,
  party,
  onReset,
}: {
  dayLabel: string;
  dayNum: number;
  time: string;
  party: number;
  onReset: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="p-9 sm:p-12"
    >
      <div className="flex items-start gap-4">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 360,
            damping: 22,
          }}
          className="grid h-12 w-12 flex-none place-items-center rounded-full"
          style={{
            background: C.navy,
            color: C.bg,
            boxShadow: `0 12px 28px -8px ${C.navy}`,
          }}
        >
          <Check className="h-5 w-5" strokeWidth={3} />
        </motion.span>
        <div className="min-w-0">
          <div
            className="font-mono text-[10px] uppercase tracking-[0.18em]"
            style={{ color: C.navy }}
          >
            Reservation held · 15 minutes
          </div>
          <div
            className="font-editorial mt-2 text-[clamp(1.5rem,2.6vw,2.2rem)] italic leading-tight tracking-[-0.012em]"
            style={{ color: C.ink }}
          >
            {dayLabel}, May{" "}
            <span className="tabular-nums">{dayNum}</span>
            <span style={{ color: C.inkMute }}> · </span>
            <span className="tabular-nums">{time} pm</span>
            <span style={{ color: C.inkMute }}> · </span>
            for <span className="tabular-nums">{party}</span>
          </div>
          <p
            className="mt-3 max-w-md text-[14px] leading-[1.6]"
            style={{ color: C.inkSub }}
          >
            We&apos;ve held your table for 15 minutes. Enter your name and
            email on the next screen to confirm — or call{" "}
            <a
              href={`tel:${RESTAURANT.phoneTel}`}
              className="font-medium"
              style={{ color: C.navy }}
            >
              {RESTAURANT.phoneDisplay}
            </a>
            .
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 inline-flex items-center gap-1 text-[12.5px] font-medium transition-colors"
        style={{ color: C.inkMute }}
      >
        ← Pick a different time
      </button>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   PRESS QUOTES — invented sources
   ───────────────────────────────────────────── */

const PRESS = [
  {
    quote:
      "The most considered American restaurant on the Connecticut coast.",
    source: "Coastal Quarterly",
    year: "2024",
  },
  {
    quote:
      "The fish are local. The dining room is local. The point of view is local. The result is anything but provincial.",
    source: "Northeast Table",
    year: "2023",
  },
  {
    quote: "There is something to be said for not changing.",
    source: "Edible Shoreline",
    year: "2024",
  },
  {
    quote: "A pilgrimage worth making.",
    source: "Hearth & Tide",
    year: "2023",
  },
];

function PressQuotes() {
  return (
    <section
      id="press"
      className="relative scroll-mt-16 py-24 sm:py-32"
      style={{
        background: C.bgSoft,
        borderTop: `1px solid ${C.line}`,
        borderBottom: `1px solid ${C.line}`,
      }}
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Eyebrow>Press</Eyebrow>
            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.8, ease: EASE }}
              className="font-editorial mt-4 text-[clamp(2rem,3.8vw,3rem)] italic leading-[1.04] tracking-[-0.014em]"
              style={{ color: C.ink }}
            >
              What they&apos;ve
              <br />
              written about us.
            </motion.h2>
          </div>

          <ul className="md:col-span-8 space-y-12">
            {PRESS.map((p, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={ENTER}
                transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}
              >
                <blockquote
                  className="font-editorial italic text-[clamp(1.5rem,2.6vw,2rem)] leading-[1.24] tracking-[-0.01em]"
                  style={{ color: C.ink }}
                >
                  <span aria-hidden style={{ color: C.navy }}>
                    &ldquo;
                  </span>
                  {p.quote}
                  <span aria-hidden style={{ color: C.navy }}>
                    &rdquo;
                  </span>
                </blockquote>
                <div className="mt-3 flex items-baseline gap-2 text-[12px]">
                  <span
                    className="font-editorial italic text-[14px]"
                    style={{ color: C.ink }}
                  >
                    {p.source}
                  </span>
                  <span style={{ color: C.inkMute }}>·</span>
                  <span
                    className="font-mono uppercase tracking-[0.16em]"
                    style={{ color: C.inkSub }}
                  >
                    {p.year}
                  </span>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   VISIT — address + stylized map
   ───────────────────────────────────────────── */

function Visit() {
  return (
    <section
      id="visit"
      className="relative scroll-mt-16 py-24 sm:py-32"
      style={{ background: C.bg }}
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Eyebrow>Visit</Eyebrow>
            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.8, ease: EASE }}
              className="font-editorial mt-4 text-[clamp(2rem,3.8vw,3rem)] italic leading-[1.02] tracking-[-0.014em]"
              style={{ color: C.ink }}
            >
              At the lighthouse,
              <br />
              end of the point.
            </motion.h2>

            <motion.dl
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
              className="mt-9 divide-y"
              style={{ borderColor: C.line }}
            >
              <DRow icon={MapPin} label="Address">
                {RESTAURANT.address[0]}
                <br />
                {RESTAURANT.address[1]}
              </DRow>
              <DRow icon={Phone} label="Phone">
                <a href={`tel:${RESTAURANT.phoneTel}`}>
                  {RESTAURANT.phoneDisplay}
                </a>
              </DRow>
              <DRow icon={Clock} label="Hours">
                {RESTAURANT.hoursLine1}
                <br />
                <span style={{ color: C.inkSub }}>
                  {RESTAURANT.hoursLine2}
                </span>
                <br />
                <span style={{ color: C.inkMute }}>
                  {RESTAURANT.hoursLine3}
                </span>
              </DRow>
              <DRow icon={Compass} label="Coordinates">
                <span className="font-mono">{RESTAURANT.coords}</span>
              </DRow>
            </motion.dl>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ENTER}
              transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
              className="mt-8 flex flex-wrap gap-2.5"
            >
              <a
                href="#reserve"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium"
                style={{ background: C.ink, color: C.bg }}
              >
                Reserve a table
                <ChevronRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="#"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition-colors"
                style={{
                  color: C.ink,
                  boxShadow: `inset 0 0 0 1px ${C.lineStrong}`,
                }}
              >
                Get directions
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </motion.div>
          </div>

          <div className="lg:col-span-7">
            <StylizedMap />
          </div>
        </div>
      </div>
    </section>
  );
}

function DRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ElementType;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[130px_1fr] items-baseline gap-5 py-5 first:pt-0">
      <dt
        className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]"
        style={{ color: C.inkMute }}
      >
        <Icon className="h-3 w-3" style={{ color: C.navy }} />
        {label}
      </dt>
      <dd className="text-[15px] leading-[1.6]" style={{ color: C.ink }}>
        {children}
      </dd>
    </div>
  );
}

function StylizedMap() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={ENTER}
      transition={{ duration: 0.9, ease: EASE }}
      className="relative aspect-[5/4] overflow-hidden rounded-2xl"
      style={{
        background: C.surface,
        boxShadow: `inset 0 0 0 1px ${C.line}`,
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage: `linear-gradient(to right, ${C.line} 1px, transparent 1px), linear-gradient(to bottom, ${C.line} 1px, transparent 1px)`,
          backgroundSize: "36px 36px",
        }}
      />
      <svg
        viewBox="0 0 500 400"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <path
          d="M0,265 C80,255 180,270 280,262 C340,258 440,278 500,272 L500,400 L0,400 Z"
          fill={C.bgSoft}
        />
        <motion.path
          d="M250,0 C260,40 220,80 240,130 C260,180 230,220 250,265"
          stroke={C.navy}
          strokeOpacity="0.22"
          strokeWidth="44"
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={ENTER}
          transition={{ duration: 1.4, delay: 0.3, ease: EASE }}
        />
        <motion.path
          d="M250,0 C260,40 220,80 240,130 C260,180 230,220 250,265"
          stroke={C.navy}
          strokeOpacity="0.4"
          strokeWidth="1"
          fill="none"
          strokeLinecap="round"
          strokeDasharray="3 4"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={ENTER}
          transition={{ duration: 1.4, delay: 0.5, ease: EASE }}
        />
        <path
          d="M0,265 C80,255 180,270 280,262 C340,258 440,278 500,272"
          stroke={C.navy}
          strokeOpacity="0.3"
          strokeWidth="1.5"
          fill="none"
        />

        <text
          x="260"
          y="255"
          fontSize="9"
          fill={C.inkSub}
          fontFamily="monospace"
          letterSpacing="1.8"
        >
          SAYBROOK · POINT
        </text>
        <text
          x="40"
          y="320"
          fontSize="9"
          fill={C.inkMute}
          fontFamily="monospace"
          letterSpacing="1.8"
        >
          LONG · ISLAND · SOUND
        </text>
        <text
          x="190"
          y="60"
          fontSize="9"
          fill={C.inkMute}
          fontFamily="monospace"
          letterSpacing="1.8"
        >
          CT · RIVER
        </text>

        <g transform="translate(255 263)">
          <motion.circle
            r="24"
            fill={C.navy}
            fillOpacity="0.12"
            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "easeOut",
            }}
            style={{ transformOrigin: "center" }}
          />
          <circle r="14" fill={C.navy} fillOpacity="0.3" />
          <circle r="6" fill={C.navy} />
          <circle r="2.2" fill={C.surface} />
        </g>
      </svg>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={ENTER}
        transition={{ duration: 0.6, delay: 0.9, ease: EASE }}
        className="absolute left-[55%] top-[60%] flex translate-x-3 items-center gap-2 rounded-md px-2.5 py-1.5"
        style={{
          background: C.surface,
          boxShadow: `0 12px 28px -8px rgba(21,17,13,0.2), inset 0 0 0 1px ${C.line}`,
        }}
      >
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ background: C.navy }}
        />
        <span
          className="text-[11.5px] font-medium"
          style={{ color: C.ink }}
        >
          {RESTAURANT.name}
        </span>
        <span
          className="font-mono text-[9.5px] uppercase tracking-[0.14em]"
          style={{ color: C.inkMute }}
        >
          0.4 mi
        </span>
      </motion.div>

      <div
        className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full"
        style={{
          background: C.surface,
          boxShadow: `inset 0 0 0 1px ${C.line}`,
        }}
      >
        <span
          className="font-editorial text-[14px] italic"
          style={{ color: C.ink }}
        >
          N
        </span>
        <span
          aria-hidden
          className="absolute left-1/2 top-1 h-3 w-px -translate-x-1/2"
          style={{ background: C.navy }}
        />
      </div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   FOOTER
   ───────────────────────────────────────────── */

function DemoFooter() {
  return (
    <footer
      className="py-14 text-[12.5px]"
      style={{
        background: C.bgSoft,
        borderTop: `1px solid ${C.line}`,
        color: C.inkSub,
      }}
    >
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Monogram />
          <div className="leading-tight">
            <div
              className="font-editorial italic text-[16px]"
              style={{ color: C.ink }}
            >
              {RESTAURANT.name}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] mt-0.5">
              {RESTAURANT.tagline}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="#menu">Menu</a>
          <a href="#reserve">Reserve</a>
          <a href="#press">Press</a>
          <a href="#visit">Visit</a>
          <a href="#">Private events</a>
          <a href="#">Gift cards</a>
        </div>

        <div className="font-mono text-[10px] uppercase tracking-[0.16em]">
          Built by Old Saybrook IT Solutions
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────────
   Helpers — eyebrow with a drawing rule
   ───────────────────────────────────────────── */

function Eyebrow({
  children,
  center,
}: {
  children: React.ReactNode;
  center?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] ${
        center ? "justify-center" : ""
      }`}
      style={{ color: C.inkSub }}
    >
      <motion.span
        aria-hidden
        className="h-px w-6 origin-left"
        style={{ background: C.lineStrong }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={ENTER}
        transition={{ duration: 0.8, ease: EASE }}
      />
      <motion.span
        initial={{ opacity: 0, y: 4 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={ENTER}
        transition={{ duration: 0.5, delay: 0.2, ease: EASE }}
      >
        {children}
      </motion.span>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="font-mono text-[10.5px] uppercase tracking-[0.18em]"
      style={{ color: C.inkSub }}
    >
      {children}
    </span>
  );
}
