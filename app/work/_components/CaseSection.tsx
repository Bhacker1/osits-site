import type { ReactNode } from "react";
import { Heading, Section, cx } from "@/components/ui";

/**
 * One section of a case-study body, on the day surface. The H2 sits in a
 * sticky left rail beside the content from lg up (4 + 8 of 12 columns, the
 * same rhythm as the other day pages); text inside keeps a 68ch measure.
 * A hairline divides it from the section above unless it is the first.
 *
 * Spacing (components/README.md §2): the space around each hairline is split,
 * section-tight above and below it, instead of two full section paddings.
 * The first section (under the surface change) opens with a full
 * `py-section`; a section followed by anything other than another day
 * section (the CTA band) keeps a full `pb-section` too.
 */
export function CaseSection({
  id,
  title,
  intro,
  first = false,
  className,
  children,
}: {
  id: string;
  /** The H2. */
  title: ReactNode;
  /** A short lead under the H2. */
  intro?: ReactNode;
  /** The first day section: no divider (the surface change separates it). */
  first?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const titleId = `${id}-title`;
  return (
    <Section
      tone="day"
      id={id}
      labelledBy={titleId}
      rhythm="none"
      className={cx(first && "pt-section", "pb-section [&:has(+.tone-day)]:pb-section-tight", className)}
    >
      <div
        className={cx(
          !first && "border-t border-hairline pt-section-tight",
          "grid gap-y-8 lg:grid-cols-12 lg:gap-x-10",
        )}
      >
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <Heading id={titleId} className="max-w-[14em]">
              {title}
            </Heading>
            {intro ? <p className="mt-4 max-w-[26em] text-fg-muted">{intro}</p> : null}
          </div>
        </div>
        <div className="min-w-0 lg:col-span-8">{children}</div>
      </div>
    </Section>
  );
}

/** Width of the case-study content column, for next/image `sizes`. */
export const CASE_COLUMN_SIZES =
  "(min-width: 1264px) 787px, (min-width: 1024px) 62vw, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)";

/** A titled block inside a CaseSection: H3 and a sentence or two. */
export function CaseBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-h4 font-semibold text-fg">{title}</h3>
      <div className="mt-2 text-fg-muted">{children}</div>
    </div>
  );
}
