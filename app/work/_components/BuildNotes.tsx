import { Fragment } from "react";
import type { ReactNode } from "react";
import { Eyebrow, cx } from "@/components/ui";
import styles from "./work.module.css";

export type Note = {
  term: string;
  /** A string, or a list: one item per line. */
  detail: ReactNode | readonly string[];
  /** Long text: the full width on phones, where the grid is two columns. */
  wide?: boolean;
  /** Columns from lg up: two, or the whole row. */
  span?: 2 | "row";
  /** A figure (a count): set large, like a stat. */
  stat?: boolean;
};

const COLS = {
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const;

const isList = (d: Note["detail"]): d is readonly string[] => Array.isArray(d);

/**
 * The "build notes" fact sheet (concept-C §6.2): an eyebrow-titled grid of
 * flat glass panels holding one <dl>, one panel per fact. Two columns even
 * on phones, so short facts and counts sit side by side; `wide` facts take
 * the full width there. A list fact shows one item per line. Order the
 * notes so rows fill at lg (`span` helps).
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
    <section aria-labelledby={titleId} className={className}>
      <Eyebrow as="h2" id={titleId}>
        {title}
      </Eyebrow>
      <dl className={cx("mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5", COLS[columns])}>
        {notes.map((n) => (
          <div
            key={n.term}
            className={cx(
              "panel panel-flat px-5 py-5 sm:px-6 sm:py-6",
              isList(n.detail) && styles.noteList,
              n.wide && "col-span-2 sm:col-span-1",
              n.span === 2 && "lg:col-span-2",
              n.span === "row" && "sm:col-span-2 lg:col-span-full",
            )}
          >
            <dt className="label text-fg-subtle">{n.term}</dt>
            {isList(n.detail) ? (
              n.detail.map((line, i) => (
                <Fragment key={line}>
                  {/* A real space between items: screen readers and copy/paste
                      read "TypeScript Tailwind", not "TypeScriptTailwind". */}
                  {i > 0 ? " " : null}
                  <dd className={cx("text-fg", i === 0 && "mt-3")}>{line}</dd>
                </Fragment>
              ))
            ) : (
              <dd
                className={cx(
                  n.stat ? "mt-2 text-h2 font-semibold tabular-nums leading-none text-fg" : "mt-3 text-fg",
                )}
              >
                {n.detail}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}
