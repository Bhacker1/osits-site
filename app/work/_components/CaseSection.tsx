import type { ReactNode } from "react";
import { cx } from "@/components/ui";

/*
 * Pieces of a case-study body. The sections themselves are ManualSections
 * (components/ui/ManualSection.tsx): eyebrow, H2 and lede in a sticky left
 * column from lg up, the content in 8 of 12 columns.
 */

/** Width of a ManualSection's content column, for next/image `sizes` (8 of 12 columns, 24px gaps). */
export const CASE_COLUMN_SIZES =
  "(min-width: 1264px) 792px, (min-width: 1024px) calc(66.67vw - 50px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)";

/** A grid of CaseBlock panels: two columns from sm up. */
export function CaseGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("grid gap-4 sm:grid-cols-2 sm:gap-5", className)}>{children}</div>;
}

/** A titled panel inside a case-study section: H3 and a sentence or two. `wide` spans both columns. */
export function CaseBlock({ title, wide = false, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={cx("panel px-6 py-6 sm:px-7 sm:py-7", wide && "sm:col-span-2")}>
      <h3 className="text-h4 font-semibold text-fg">{title}</h3>
      <div className="mt-2.5 text-fg-muted">{children}</div>
    </div>
  );
}
