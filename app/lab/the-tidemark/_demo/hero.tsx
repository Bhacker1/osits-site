"use client";

import { useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { cx } from "@/components/ui/cx";
import { ArrowDown, ChevronRight, Clock, MapPin, Phone } from "@/components/ui/icons";
import { TidemarkScene } from "../_poster/TidemarkScene";
import { EASE, RESTAURANT } from "./tokens";
import { openStatus } from "./time";
import { DISPLAY, LetterRise, SectionLink, WRAP, useDemo } from "./shared";

/** Seconds between letters in the headline rise. */
const HEADLINE_STAGGER = 0.008;

/**
 * First screen: the CSS dusk scene (the same one the poster uses), the
 * letter-rise headline, and an "open now" line that follows the clock in
 * Old Saybrook. Nothing here starts hidden except the per-letter headline,
 * whose full text is always available to screen readers.
 */
export function Hero() {
  const { idFor } = useDemo();
  const still = useReducedMotion() === true;
  // Client-only component (the demo is loaded with ssr: false), so reading
  // the clock once on mount is safe.
  const [status] = useState(openStatus);
  const line1 = RESTAURANT.headline[0];
  // One quick pass across both lines (about 0.9s in all, F10): the second line
  // carries straight on from the first, no pause between them.
  const firstLineDelay = 0.1;
  const secondLineDelay = firstLineDelay + line1.length * HEADLINE_STAGGER;

  return (
    <section
      data-tm-section="top"
      id={idFor("top")}
      tabIndex={-1}
      aria-labelledby={idFor("hero-title")}
      className="relative isolate flex flex-col justify-end overflow-hidden bg-(--tm-navy-deep) text-(--tm-cream) outline-none [--focus:var(--tm-cream)]"
      style={{ minHeight: "max(28rem, calc(100cqh - var(--tm-chrome)))" }}
    >
      <TidemarkScene lights="animate" />

      <div className={cx(WRAP, "relative pt-28 pb-[max(2.5rem,4.2cqi)]")}>
        <p className="flex items-center gap-[max(0.625rem,1cqi)] text-[0.8125rem] font-medium uppercase tracking-[0.2em] text-(--tm-cream)/90">
          <span>A coastal kitchen</span>
          <m.span
            aria-hidden="true"
            className="h-px w-[max(1.5rem,2.4cqi)] origin-left bg-(--tm-cream)/55"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
          />
          <span>On the point</span>
        </p>

        <h3
          id={idFor("hero-title")}
          className={cx(DISPLAY, "mt-[max(1rem,1.5cqi)] text-[clamp(2.5rem,5.6cqi,5.5rem)] leading-[1.02] text-(--tm-cream)")}
        >
          <LetterRise text={line1} delay={firstLineDelay} stagger={HEADLINE_STAGGER} still={still} />{" "}
          <LetterRise text={RESTAURANT.headline[1]} delay={secondLineDelay} stagger={HEADLINE_STAGGER} still={still} />
        </h3>

        <m.div
          initial={{ y: 12 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
        >
          <p className="mt-[max(1.25rem,1.8cqi)] max-w-[34rem] text-[1.0625rem] leading-[1.6] text-(--tm-cream)/90">
            {RESTAURANT.intro}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-4">
            <SectionLink
              to="reserve"
              className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-(--tm-bg) px-6 text-[0.9375rem] font-medium text-(--tm-ink) shadow-[0_12px_28px_-10px_rgb(0_0_0/0.5)] transition-colors hover:bg-(--tm-surface) motion-safe:transition-[background-color,translate] motion-safe:hover:-translate-y-px"
            >
              Reserve a table
              <ChevronRight
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
              />
            </SectionLink>
            <SectionLink
              to="menu"
              className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-[0.9375rem] font-medium text-(--tm-cream) ring-1 ring-(--tm-cream)/45 ring-inset transition-colors hover:bg-(--tm-cream)/10"
            >
              Tonight’s menu
              <ArrowDown aria-hidden="true" strokeWidth={1.75} className="size-4" />
            </SectionLink>
            <p className="ml-1 flex items-center gap-2 text-[0.9375rem] text-(--tm-cream)/90">
              <Clock aria-hidden="true" strokeWidth={1.75} className="size-4" />
              <span>{status.text}</span>
            </p>
          </div>
        </m.div>
      </div>
    </section>
  );
}

/** The three things a first-time guest looks for, right under the hero. */
export function InfoStrip() {
  const { hours } = RESTAURANT;
  return (
    <div className="border-b border-(--tm-line) bg-(--tm-bg-soft)">
      <ul className={cx(WRAP, "grid gap-x-10 gap-y-3 py-6 text-[0.9375rem] text-(--tm-ink) @3xl:grid-cols-3 @3xl:py-7")}>
        <li className="flex items-center gap-3">
          <Clock aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-(--tm-navy)" />
          <span>
            <span className="sr-only">Hours: </span>
            {hours.daysShort} · {hours.timeShort}
          </span>
        </li>
        <li className="flex items-center gap-3">
          <MapPin aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-(--tm-navy)" />
          <span>
            <span className="sr-only">Address: </span>
            {RESTAURANT.address}
          </span>
        </li>
        <li className="flex items-center gap-3">
          <Phone aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-(--tm-navy)" />
          <a
            href={`tel:${RESTAURANT.phoneTel}`}
            className="inline-flex min-h-6 items-center underline decoration-(--tm-edge) underline-offset-4 transition-colors hover:decoration-(--tm-ink)"
          >
            <span className="sr-only">Phone: </span>
            {RESTAURANT.phoneDisplay}
          </a>
        </li>
      </ul>
    </div>
  );
}
