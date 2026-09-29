"use client";

import type { ComponentType, ReactNode } from "react";
import { m } from "framer-motion";
import { ChevronRight, Clock, MapPin, Phone } from "@/components/ui/icons";
import { cx } from "@/components/ui/cx";
import { C, EASE, RESTAURANT } from "./tokens";
import { DISPLAY, Eyebrow, IN_VIEW, LABEL, Rise, SECTION, SectionLink, WRAP, useDemo } from "./shared";

export function Visit() {
  const { idFor } = useDemo();
  const { hours } = RESTAURANT;
  return (
    <section
      data-tm-section="visit"
      id={idFor("visit")}
      tabIndex={-1}
      aria-labelledby={idFor("visit-title")}
      className={cx(SECTION, "bg-(--tm-bg)")}
    >
      <div className={cx(WRAP, "grid gap-12 @4xl:grid-cols-12 @4xl:gap-16")}>
        <Rise className="@4xl:col-span-5">
          <Eyebrow>Visit</Eyebrow>
          <h3
            id={idFor("visit-title")}
            className={cx(DISPLAY, "mt-4 text-[clamp(2rem,3.8cqi,3rem)] leading-[1.04] text-(--tm-ink)")}
          >
            At the end of the point, by the water.
          </h3>

          <dl className="mt-9">
            <Row icon={MapPin} label="Address">
              {RESTAURANT.address}
            </Row>
            <Row icon={Phone} label="Phone">
              <a
                href={`tel:${RESTAURANT.phoneTel}`}
                className="inline-flex min-h-6 items-center underline decoration-(--tm-edge) underline-offset-4 transition-colors hover:decoration-(--tm-ink)"
              >
                {RESTAURANT.phoneDisplay}
              </a>
            </Row>
            <Row icon={Clock} label="Hours">
              {hours.days}
              <br />
              <span className="text-(--tm-ink-sub)">
                {hours.time} · {hours.lastSeating.toLowerCase()}
              </span>
              <br />
              <span className="text-(--tm-ink-mute)">{hours.closed}</span>
            </Row>
          </dl>

          <div className="mt-8 flex flex-wrap gap-2.5">
            <SectionLink
              to="reserve"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-(--tm-ink) px-5 text-[0.9375rem] font-medium text-(--tm-bg) transition-colors hover:bg-(--tm-navy)"
            >
              Reserve a table
              <ChevronRight aria-hidden="true" strokeWidth={1.75} className="size-4" />
            </SectionLink>
            <a
              href={`tel:${RESTAURANT.phoneTel}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 text-[0.9375rem] font-medium text-(--tm-ink) shadow-[inset_0_0_0_1px_var(--tm-edge)] transition-colors hover:bg-(--tm-ink)/5"
            >
              <Phone aria-hidden="true" strokeWidth={1.75} className="size-4" />
              Call us
            </a>
          </div>
        </Rise>

        <div className="@4xl:col-span-7">
          <StylizedMap />
        </div>
      </div>
    </section>
  );
}

function Row({
  icon: Icon,
  label,
  children,
}: {
  icon: ComponentType<{ className?: string; strokeWidth?: number; "aria-hidden"?: boolean | "true" }>;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5 border-t border-(--tm-line) py-5 first:border-t-0 first:pt-0 @md:grid-cols-[8.5rem_1fr] @md:items-baseline @md:gap-5">
      <dt className={cx("flex items-center gap-2 text-(--tm-ink-mute)", LABEL)}>
        <Icon aria-hidden="true" strokeWidth={1.75} className="size-3.5 text-(--tm-navy)" />
        {label}
      </dt>
      <dd className="text-[1rem] leading-[1.6] text-(--tm-ink)">{children}</dd>
    </div>
  );
}

const RIVER = "M250,0 C260,40 220,80 240,130 C260,180 230,220 250,265";
const COAST = "M0,265 C80,255 180,270 280,262 C340,258 440,278 500,272";
const MAP_LABEL = cx("absolute text-(--tm-ink-mute)", LABEL);

/**
 * An illustrated map, not a real one (the restaurant does not exist).
 * One image to assistive tech; the labels are HTML so they stay ≥ 13px.
 */
function StylizedMap() {
  return (
    <m.div
      role="img"
      aria-label="Illustrated map: the Connecticut River meets Long Island Sound at Old Saybrook, with a pin on the point for the fictional restaurant."
      className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-(--tm-surface) shadow-[inset_0_0_0_1px_var(--tm-line)]"
      initial={{ opacity: 0.35, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={IN_VIEW}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: `linear-gradient(to right, ${C.line} 1px, transparent 1px), linear-gradient(to bottom, ${C.line} 1px, transparent 1px)`,
          backgroundSize: "36px 36px",
        }}
      />
      <svg viewBox="0 0 500 400" className="absolute inset-0 size-full" aria-hidden="true" focusable="false">
        <path d={`${COAST} L500,400 L0,400 Z`} fill={C.bgSoft} />
        <m.path
          d={RIVER}
          stroke={C.navy}
          strokeOpacity="0.2"
          strokeWidth="44"
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={IN_VIEW}
          transition={{ duration: 1.4, delay: 0.2, ease: EASE }}
        />
        <m.path
          d={RIVER}
          stroke={C.navy}
          strokeOpacity="0.45"
          strokeWidth="1"
          fill="none"
          strokeDasharray="3 4"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={IN_VIEW}
          transition={{ duration: 1.4, delay: 0.4, ease: EASE }}
        />
        <path d={COAST} stroke={C.navy} strokeOpacity="0.35" strokeWidth="1.5" fill="none" />
        <g transform="translate(255 263)">
          {/* One ping when the map comes into view; no looping. */}
          <m.circle
            r="24"
            fill={C.navy}
            initial={{ scale: 1, opacity: 0 }}
            whileInView={{ scale: [1, 1.7], opacity: [0.35, 0] }}
            viewport={IN_VIEW}
            transition={{ duration: 1.6, delay: 1.2, ease: "easeOut", repeat: 1 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
          <circle r="14" fill={C.navy} fillOpacity="0.28" />
          <circle r="6" fill={C.navy} />
          <circle r="2.2" fill={C.surface} />
        </g>
      </svg>

      <span className={cx(MAP_LABEL, "max-w-[38%] text-right")} style={{ right: "5%", top: "8%" }}>
        Connecticut River
      </span>
      <span className={MAP_LABEL} style={{ right: "5%", bottom: "5%" }}>
        Long Island Sound
      </span>
      {/* Centred under the pin (x 51%, y 65.75% of the 500×400 drawing). */}
      <span
        className="absolute flex items-center gap-2 rounded-md bg-(--tm-surface) px-2.5 py-1.5 whitespace-nowrap shadow-[0_12px_28px_-8px_rgb(21_17_13/0.2),inset_0_0_0_1px_var(--tm-line)]"
        style={{ left: "51%", top: "calc(65.75% + 24px)", translate: "-50% 0" }}
      >
        <span className="size-1.5 rounded-full bg-(--tm-navy)" />
        <span className="text-[0.8125rem] font-medium text-(--tm-ink)">{RESTAURANT.name}</span>
        <span className={cx("text-(--tm-ink-mute)", LABEL)}>Fictional</span>
      </span>
    </m.div>
  );
}
