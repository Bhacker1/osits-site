import type { ReactNode } from "react";
import { cx } from "./cx";

/**
 * Native <details>/<summary> row: ≥48px summary (a native button, no ARIA
 * needed), hairline divider, chevron that turns on open. Height animates in
 * Chromium via ::details-content (motion allowed only); elsewhere it opens
 * instantly. Zero JS. Give rows the same `name` for an exclusive accordion.
 */
export function Details({
  summary,
  children,
  name,
  open,
  id,
  className,
}: {
  summary: ReactNode;
  children: ReactNode;
  name?: string;
  open?: boolean;
  id?: string;
  className?: string;
}) {
  return (
    <details className={cx("details", className)} name={name} open={open} id={id}>
      <summary className="details-summary">
        {/* The flex row lives on an inner span: some engines ignore display:flex on <summary>. */}
        <span className="details-row">
          <span>{summary}</span>
          <span className="details-chevron" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6l4 4 4-4" />
            </svg>
          </span>
        </span>
      </summary>
      <div className="details-body">{children}</div>
    </details>
  );
}
