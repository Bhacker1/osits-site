"use client";

import { cx } from "@/components/ui/cx";
import { site } from "@/content/site";
import { RESTAURANT, type SectionId } from "./tokens";
import { DISPLAY, LABEL, Monogram, SectionLink, WRAP } from "./shared";

const FOOTER_LINKS: { id: SectionId; label: string }[] = [
  { id: "menu", label: "Menu" },
  { id: "reserve", label: "Reserve" },
  { id: "story", label: "Story" },
  { id: "visit", label: "Visit" },
];

export function DemoFooter() {
  return (
    <footer className="border-t border-(--tm-line) bg-(--tm-bg-soft) py-12 text-(--tm-ink-sub)">
      <div className={cx(WRAP, "flex flex-col items-start gap-6 @3xl:flex-row @3xl:items-center @3xl:justify-between")}>
        <div className="flex items-center gap-3">
          <Monogram />
          <div className="leading-tight">
            <p className={cx(DISPLAY, "text-[1.125rem] text-(--tm-ink)")}>{RESTAURANT.name}</p>
            <p className="mt-1 text-[0.8125rem]">{RESTAURANT.tagline}</p>
          </div>
        </div>

        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.9375rem]">
          {FOOTER_LINKS.map((l) => (
            <li key={l.id}>
              <SectionLink to={l.id} className="inline-flex min-h-10 items-center transition-colors hover:text-(--tm-ink)">
                {l.label}
              </SectionLink>
            </li>
          ))}
        </ul>

        <p className={cx("text-(--tm-ink-mute)", LABEL)}>Concept by {site.name}</p>
      </div>
    </footer>
  );
}
