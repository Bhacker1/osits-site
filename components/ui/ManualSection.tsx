import type { ReactNode } from "react";
import { cx } from "./cx";
import { Section } from "./Section";
import { Eyebrow, Heading } from "./Typography";

/**
 * The "owner's manual" section used by the long day pages (/pricing,
 * /process, /about, the local guide). A hairline divides it from the section
 * above; the heading block either sits in a sticky left column beside the
 * content ("split", desktop) or above it ("stack"). The sticky column rests
 * at --sticky-top, which clears the site header and, on a page that has one,
 * the SectionNav bar.
 *
 * Rhythm (components/README.md §2, "Sections divided by a hairline"): the
 * space around each rule is split, section-tight above it (this section's
 * bottom padding) and section-tight below it (the inner wrapper's top
 * padding), instead of a full section padding on both sides.
 *
 * `first` is the section right under a PageHeader: no rule (the header's
 * horizon already divides them) and a full section padding on top.
 * `last` closes the day surface (the next section is a night band): a full
 * section padding at the bottom, since no rule follows.
 */
export function ManualSection({
  id,
  label,
  title,
  intro,
  layout = "split",
  first = false,
  last = false,
  divider = true,
  className,
  children,
}: {
  id: string;
  label?: ReactNode;
  /** The H2. */
  title: ReactNode;
  /** Lede under the H2. */
  intro?: ReactNode;
  layout?: "split" | "stack";
  first?: boolean;
  last?: boolean;
  /** Hairline above the section (default true unless `first`). */
  divider?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const titleId = `${id}-title`;
  const split = layout === "split";
  const ruled = divider && !first;
  return (
    <Section
      tone="day"
      id={id}
      labelledBy={titleId}
      rhythm="none"
      className={cx(
        first ? "pt-section" : !ruled && "pt-section-tight",
        last ? "pb-section" : "pb-section-tight",
        className,
      )}
    >
      <div
        className={cx(
          ruled && "border-t border-hairline pt-section-tight",
          split && "grid gap-y-8 lg:grid-cols-12 lg:gap-x-6",
        )}
      >
        <div className={split ? "lg:col-span-4" : undefined}>
          <div className={split ? "lg:sticky lg:top-(--sticky-top)" : undefined}>
            {label ? <Eyebrow>{label}</Eyebrow> : null}
            <Heading id={titleId} className={cx(label ? "mt-4" : undefined, !split && "max-w-[22em]")}>
              {title}
            </Heading>
            {intro ? <p className="lede mt-5">{intro}</p> : null}
          </div>
        </div>
        <div className={split ? "min-w-0 lg:col-span-8 lg:col-start-5" : "mt-stack"}>{children}</div>
      </div>
    </Section>
  );
}
