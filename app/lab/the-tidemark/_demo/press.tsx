"use client";

import { cx } from "@/components/ui/cx";
import { SAMPLE_PRESS } from "./tokens";
import { ConceptGlyph, DISPLAY, Eyebrow, LABEL, Rise, SECTION, WRAP, useDemo } from "./shared";

/**
 * Sample press. Every outlet and quote is invented for this concept, and the
 * section says so in plain words above the quotes (and on each one).
 */
export function Press() {
  const { idFor } = useDemo();
  return (
    <section
      data-tm-section="press"
      id={idFor("press")}
      tabIndex={-1}
      aria-labelledby={idFor("press-title")}
      aria-describedby={idFor("press-note")}
      className={cx(SECTION, "border-y border-(--tm-line) bg-(--tm-bg-soft)")}
    >
      <div className={cx(WRAP, "grid gap-12 @3xl:grid-cols-12")}>
        <Rise className="@3xl:col-span-4">
          <Eyebrow>Press</Eyebrow>
          <h3
            id={idFor("press-title")}
            className={cx(DISPLAY, "mt-4 text-[clamp(2rem,3.8cqi,3rem)] leading-[1.04] text-(--tm-ink)")}
          >
            What they’ve written about us.
          </h3>
          {/* rust on bgSoft 4.96:1 */}
          <p
            id={idFor("press-note")}
            className="mt-6 inline-flex items-center gap-2 rounded-md border border-dashed border-(--tm-rust)/60 px-3 py-2 text-[0.8125rem] leading-snug font-medium text-(--tm-rust)"
          >
            <ConceptGlyph />
            Sample press, invented for this concept.
          </p>
        </Rise>

        <ul className="space-y-12 @3xl:col-span-8">
          {SAMPLE_PRESS.map((p, i) => (
            <li key={p.source}>
              <Rise delay={i * 0.06}>
                <figure>
                  <blockquote className={cx(DISPLAY, "text-[clamp(1.5rem,2.6cqi,2rem)] leading-[1.24] text-(--tm-ink)")}>
                    <p>
                      <span aria-hidden="true" className="text-(--tm-navy)">
                        “
                      </span>
                      {p.quote}
                      <span aria-hidden="true" className="text-(--tm-navy)">
                        ”
                      </span>
                    </p>
                  </blockquote>
                  <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <cite className={cx(DISPLAY, "text-[1.0625rem] text-(--tm-ink)")}>{p.source}</cite>
                    <span aria-hidden="true" className="text-(--tm-ink-mute)">
                      ·
                    </span>
                    <span className={cx("text-(--tm-ink-mute)", LABEL)}>Sample</span>
                  </figcaption>
                </figure>
              </Rise>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
