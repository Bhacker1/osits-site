"use client";

import { cx } from "@/components/ui/cx";
import { RESTAURANT } from "./tokens";
import { DISPLAY, Eyebrow, LABEL, Rise, SECTION, WRAP, useDemo } from "./shared";

export function Story() {
  const { idFor } = useDemo();
  const { chef } = RESTAURANT;
  return (
    <section
      data-tm-section="story"
      id={idFor("story")}
      tabIndex={-1}
      aria-labelledby={idFor("story-title")}
      className={cx(SECTION, "bg-(--tm-bg)")}
    >
      <div className={cx(WRAP, "grid gap-12 @3xl:grid-cols-12 @3xl:gap-16")}>
        <Rise className="@3xl:col-span-4">
          <Eyebrow>The story</Eyebrow>
          <h3
            id={idFor("story-title")}
            className={cx(DISPLAY, "mt-4 text-[clamp(1.875rem,3.4cqi,2.75rem)] leading-[1.08] text-(--tm-ink)")}
          >
            A dozen tables, one wood stove.
          </h3>
          <p className="mt-5 max-w-[26rem] text-[1rem] leading-[1.65] text-(--tm-ink-sub)">
            The dining room is small on purpose. The menu follows whatever the boats bring in that morning, and it
            changes every night.
          </p>
        </Rise>

        <Rise className="@3xl:col-span-8" delay={0.08}>
          <figure>
            <blockquote
              className={cx(DISPLAY, "text-[clamp(1.75rem,3.8cqi,3.25rem)] leading-[1.14] text-(--tm-ink)")}
            >
              <p>
                <span aria-hidden="true" className="text-(--tm-navy)">
                  “
                </span>
                The fish are local. The dining room is small. The menu is short on purpose: there are only so many
                things worth cooking well in one night.
                <span aria-hidden="true" className="text-(--tm-navy)">
                  ”
                </span>
              </p>
            </blockquote>
            <figcaption className="mt-8 flex items-center gap-3">
              <span
                aria-hidden="true"
                className={cx(DISPLAY, "grid size-11 shrink-0 place-items-center rounded-full bg-(--tm-navy) text-[0.9375rem] text-(--tm-bg)")}
              >
                {chef.initials}
              </span>
              <span className="leading-tight">
                <span className="block text-[0.9375rem] font-medium text-(--tm-ink)">{chef.name}</span>
                <span className={cx("mt-1 block text-(--tm-ink-mute)", LABEL)}>{chef.role}</span>
              </span>
            </figcaption>
          </figure>
        </Rise>
      </div>
    </section>
  );
}
