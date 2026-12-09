import type { ChangelogEntry } from "@/content/work";
import { Details, cx } from "@/components/ui";
import styles from "./work.module.css";

function Timeline({ entries, latest = false }: { entries: readonly ChangelogEntry[]; latest?: boolean }) {
  return (
    <ol role="list" className={styles.timeline} data-latest={latest || undefined}>
      {entries.map((entry) => (
        <li key={entry.date}>
          <time dateTime={entry.date} className={cx(styles.tlDate, "label text-fg-muted")}>
            {entry.label}
          </time>
          <span className={styles.tlDot} aria-hidden="true" />
          <p className={cx(styles.tlText, "text-fg measure")}>{entry.text}</p>
        </li>
      ))}
    </ol>
  );
}

/**
 * A client project's changelog as a dated timeline, newest first: the most
 * recent `show` entries, then the rest inside a native <details>. Every
 * entry stays in the page (closed details are still in the HTML).
 */
export function Changelog({ entries, show = 4 }: { entries: readonly ChangelogEntry[]; show?: number }) {
  const newestFirst = [...entries].reverse();
  const recent = newestFirst.slice(0, show);
  const earlier = newestFirst.slice(show);
  return (
    <div>
      <Timeline entries={recent} latest />
      {earlier.length > 0 ? (
        <Details
          className="mt-8 border-t border-b-0 border-hairline [&_.details-body]:max-w-none"
          summary={`Earlier highlights, ${earlier.at(-1)!.label} – ${earlier[0]!.label}`}
        >
          <div className="pt-2">
            <Timeline entries={earlier} />
          </div>
        </Details>
      ) : null}
    </div>
  );
}
