"use client";

import { cx } from "@/components/ui/cx";
import { ChevronRight } from "@/components/ui/icons";
import { NAV_LINKS, RESTAURANT } from "./tokens";
import { ConceptGlyph, DISPLAY, Monogram, SectionLink, WRAP } from "./shared";

/** Always-visible disclosure at the top of the demo viewport (32px). */
export function Ribbon() {
  return (
    <div className="bg-(--tm-navy-deep) text-(--tm-cream)">
      <div className={cx(WRAP, "flex h-8 items-center justify-between gap-4 text-[0.8125rem] leading-none")}>
        <p className="flex items-center gap-2 font-medium tracking-[0.02em]">
          <ConceptGlyph />
          Concept site · fictional restaurant
        </p>
        <p className="hidden text-(--tm-cream)/80 @2xl:block">Nothing here can be booked or ordered.</p>
      </div>
    </div>
  );
}

/** The restaurant's own sticky navigation (64px). */
export function SiteNav() {
  return (
    <div className="border-b border-(--tm-line) bg-(--tm-bg)/92 backdrop-blur-md">
      <div className={cx(WRAP, "flex h-16 items-center justify-between gap-4")}>
        <SectionLink
          to="top"
          className="flex min-h-11 items-center gap-2.5 rounded-md"
          aria-label={`${RESTAURANT.name}, back to the top`}
        >
          <Monogram />
          <span className={cx(DISPLAY, "text-[1.375rem] leading-none text-(--tm-ink)")}>{RESTAURANT.name}</span>
        </SectionLink>

        <nav aria-label={`${RESTAURANT.name} (demo)`} className="hidden @3xl:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <SectionLink
                  to={l.id}
                  className="inline-flex min-h-10 items-center rounded-md px-3 text-[0.9375rem] font-medium text-(--tm-ink-sub) transition-colors hover:text-(--tm-navy)"
                >
                  {l.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>

        <SectionLink
          to="reserve"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-(--tm-ink) px-4 text-[0.9375rem] font-medium text-(--tm-bg) shadow-[0_6px_16px_-8px_rgb(21_17_13/0.45)] transition-colors hover:bg-(--tm-navy) motion-safe:transition-[background-color,translate] motion-safe:hover:-translate-y-px"
        >
          Reserve
          <ChevronRight aria-hidden="true" strokeWidth={1.75} className="size-4" />
        </SectionLink>
      </div>
    </div>
  );
}
