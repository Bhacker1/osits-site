import { Fragment } from "react";
import type { ReactNode } from "react";
import { cx } from "@/components/ui";
import styles from "./work.module.css";

export type Note = {
  term: string;
  /** A string, or a list: one item per line, run together with " · " from lg up. */
  detail: ReactNode | readonly string[];
  /** Long text: the full width on phones, where the grid is two columns. */
  wide?: boolean;
  /** Two columns from lg up, to fill out a row. */
  span?: 2;
};

const COLS = {
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const;

const isList = (d: Note["detail"]): d is readonly string[] => Array.isArray(d);

/**
 * The "build notes" spec sheet (concept-C §6.2): a titled panel holding a
 * <dl>, one cell per fact. Two columns even on phones, so one-word facts
 * (Pages, Where) sit side by side; `wide` cells take the full width there.
 * From lg up a list reads as one line of items ("a · b · c"), so a long list
 * doesn't make every cell in its row tall.
 *
 * Each cell draws its own hairline (work.module.css .noteCell), so a row
 * that isn't full just ends; still, order the notes so rows fill at lg
 * (`span` helps).
 */
export function BuildNotes({
  titleId,
  title = "Build notes",
  notes,
  columns = 4,
  className,
}: {
  titleId: string;
  title?: string;
  notes: readonly Note[];
  columns?: keyof typeof COLS;
  className?: string;
}) {
  return (
    <section aria-labelledby={titleId} className={cx("overflow-hidden rounded-card border border-hairline", className)}>
      <h2 id={titleId} className="label border-b border-hairline bg-surface px-5 py-3.5 text-fg sm:px-6">
        {title}
      </h2>
      <dl className={cx("grid grid-cols-2 gap-px", COLS[columns])}>
        {notes.map((n) => (
          <div
            key={n.term}
            className={cx(
              styles.noteCell,
              isList(n.detail) && styles.noteList,
              "px-5 py-5 sm:px-6 sm:py-6",
              n.wide && "col-span-2 sm:col-span-1",
              n.span === 2 && "lg:col-span-2",
            )}
          >
            <dt className="label mb-2.5 text-fg-subtle">{n.term}</dt>
            {isList(n.detail) ? (
              n.detail.map((line, i) => (
                <Fragment key={line}>
                  {/* A real space between items: screen readers and copy/paste
                      read "2026 14 updates", not "202614 updates". */}
                  {i > 0 ? " " : null}
                  <dd className="text-fg">{line}</dd>
                </Fragment>
              ))
            ) : (
              <dd className="text-fg">{n.detail}</dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}
