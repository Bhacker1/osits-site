import type { ReactNode } from "react";
import { Heading, Section, cx } from "@/components/ui";

/**
 * One numbered entry of the spec sheet (night). A hairline divides it from
 * the entry above; the index + H2 sit in a sticky left column beside the
 * content on desktop, above it on mobile.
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
  wide = false,
  first = false,
  className,
  children,
}: {
  id: string;
  /** "01", "02"… */
  index: string;
  /** The H2. */
  title: ReactNode;
  intro?: ReactNode;
  wide?: boolean;
  /** No divider (the entry right under the page header). */
  first?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const titleId = `${id}-title`;
  const head = (
    <>
      {/* The index is a visual reference for the "On this page" list (same
          list-num style); the H2 names the section. */}
      <span aria-hidden="true" className="list-num block">
        {index}
      </span>
      <Heading id={titleId} size="h3" className="mt-3 max-w-[16em]">
        {title}
      </Heading>
    </>
  );
  const introEl = intro ? <div className="text-body text-fg-muted measure [&>p+p]:mt-3">{intro}</div> : null;

  return (
    <Section
      tone="night"
      id={id}
      labelledBy={titleId}
      rhythm="none"
      className={cx(first ? "pt-section-tight" : undefined, "pb-section-tight", className)}
    >
      <div className={cx(!first && "border-t border-hairline pt-section-tight")}>
        {wide ? (
          <>
            <div className="grid gap-y-4 lg:grid-cols-12 lg:gap-x-6">
              <div className="lg:col-span-4">{head}</div>
              {introEl ? <div className="lg:col-span-8 lg:col-start-5 lg:pt-8">{introEl}</div> : null}
            </div>
            <div className="mt-stack">{children}</div>
          </>
        ) : (
          <div className="grid gap-y-6 lg:grid-cols-12 lg:gap-x-6">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
                {head}
                {introEl ? <div className="mt-4">{introEl}</div> : null}
              </div>
            </div>
            <div className="min-w-0 lg:col-span-8 lg:col-start-5">{children}</div>
          </div>
        )}
      </div>
    </Section>
  );
}
