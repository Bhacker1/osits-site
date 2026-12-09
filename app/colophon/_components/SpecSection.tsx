import type { ReactNode } from "react";
import { Eyebrow, Heading, Section, cx } from "@/components/ui";

/**
 * One numbered entry of the spec sheet. The number sits in the eyebrow, the
 * H2 under it; on desktop the heading block is a sticky left column beside
 * the content, on a phone it sits above it. Entries on the same surface are
 * divided by a hairline, with the space split around it (pb-section-tight
 * above, pt-section-tight below); `first` opens a surface (no rule, a full
 * section padding on top) and `last` closes one (a full padding below).
 *
 * `wide` puts the content full width under the heading row (the live
 * readout's five-column panel needs the room); the intro then sits beside
 * the heading instead of under it.
 */
export function SpecSection({
  id,
  index,
  title,
  intro,
  tone = "day",
  wide = false,
  first = false,
  last = false,
  className,
  children,
}: {
  id: string;
  /** "01", "02"… */
  index: string;
  /** The H2. */
  title: ReactNode;
  intro?: ReactNode;
  tone?: "day" | "night";
  wide?: boolean;
  first?: boolean;
  last?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const titleId = `${id}-title`;
  const head = (
    <>
      {/* The number is the spec sheet's reference mark; the H2 names the section. */}
      <div aria-hidden="true">
        <Eyebrow className="tabular-nums">{index}</Eyebrow>
      </div>
      <Heading id={titleId} className="mt-4 max-w-[14em]">
        {title}
      </Heading>
    </>
  );
  const introEl = intro ? <div className="lede [&>p+p]:mt-3">{intro}</div> : null;

  return (
    <Section
      tone={tone}
      id={id}
      labelledBy={titleId}
      rhythm="none"
      className={cx(first ? "pt-section" : undefined, last ? "pb-section" : "pb-section-tight", className)}
    >
      <div className={cx(!first && "border-t border-hairline pt-section-tight")}>
        {wide ? (
          <>
            <div className="grid gap-y-5 lg:grid-cols-12 lg:items-end lg:gap-x-6">
              <div className="lg:col-span-5">{head}</div>
              {introEl ? <div className="lg:col-span-7">{introEl}</div> : null}
            </div>
            <div className="mt-stack">{children}</div>
          </>
        ) : (
          <div className="grid gap-y-8 lg:grid-cols-12 lg:gap-x-6">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-(--sticky-top)">
                {head}
                {introEl ? <div className="mt-5">{introEl}</div> : null}
              </div>
            </div>
            <div className="min-w-0 lg:col-span-8 lg:col-start-5">{children}</div>
          </div>
        )}
      </div>
    </Section>
  );
}
