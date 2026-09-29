import type { ReactNode } from "react";
import type { WorkKind } from "@/content/work";
import { KindGlyph } from "@/components/ui";

/**
 * One shelf on /work: a hairline, the H2 (with the kind glyph from the
 * legend, so the shelf reads in grayscale too), an optional intro, then the
 * cards. The section is a named region, and its id is the anchor
 * (/work#concept-lab, …); html scroll-padding keeps it clear of the header.
 * The first shelf has no hairline of its own: the page header's horizon
 * already divides it from what's above (no double rule).
 */
export function Shelf({
  id,
  title,
  glyph,
  intro,
  children,
}: {
  id: string;
  title: string;
  glyph?: WorkKind;
  intro?: ReactNode;
  children: ReactNode;
}) {
  const titleId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={titleId} className="border-t border-hairline pt-8 first:border-t-0 first:pt-0 sm:pt-10">
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-x-10">
        <h2 id={titleId} className="flex items-center gap-[0.4em] text-h2 font-semibold text-fg lg:col-span-5">
          {glyph ? <KindGlyph kind={glyph} className="size-[0.32em] text-fg-muted" /> : null}
          <span>{title}</span>
        </h2>
        {intro ? <p className="max-w-[36em] text-body-l text-fg-muted lg:col-span-7 lg:pt-2">{intro}</p> : null}
      </div>
      <div className="mt-stack">{children}</div>
    </section>
  );
}
