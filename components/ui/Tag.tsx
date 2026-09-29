import type { ReactNode } from "react";
import { KIND_GLYPH, KIND_LABEL, type WorkKind } from "../../content/work";
import { cx } from "./cx";

export type TagKind = WorkKind | "info" | "port";

/**
 * Kind glyph (● client · ■ product · ◌ concept/personal), drawn as SVG so it
 * looks identical everywhere and stays readable in grayscale and forced
 * colours (it uses currentColor). The shape is keyed off KIND_GLYPH in
 * content/work.ts, so the legend and the tags can never disagree.
 */
export function KindGlyph({ kind, className }: { kind: WorkKind; className?: string }) {
  const glyph = KIND_GLYPH[kind];
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true" focusable="false" className={cx("kind-glyph", className)}>
      {glyph === "●" ? (
        <circle cx="5" cy="5" r="4" fill="currentColor" />
      ) : glyph === "■" ? (
        <rect x="1.5" y="1.5" width="7" height="7" rx="0.75" fill="currentColor" />
      ) : (
        <circle cx="5" cy="5" r="3.9" fill="none" stroke="currentColor" strokeWidth="1.3" strokeDasharray="1.5 1.25" />
      )}
    </svg>
  );
}

const WORK_KINDS: readonly string[] = ["client", "product", "concept", "personal"];
function isWorkKind(kind: TagKind): kind is WorkKind {
  return WORK_KINDS.includes(kind);
}

/**
 * Chip in chart-label style. Work kinds get their glyph and, by default,
 * their label from KIND_LABEL (pass children to override, e.g.
 * "Concept · fictional restaurant"). Styling per kind:
 *   client   — neutral 1px edge outline
 *   product  — link-blue tint
 *   concept  — dashed outline, lamp (night) / saybrook (day)
 *   personal — dashed edge outline, muted text
 *   info     — link-blue tint, no glyph
 *   port     — emergency red tint, no glyph
 */
export function Tag({ kind, className, children }: { kind: TagKind; className?: string; children?: ReactNode }) {
  const work = isWorkKind(kind);
  return (
    <span className={cx("tag", `tag-${kind}`, className)}>
      {work ? <KindGlyph kind={kind} /> : null}
      <span>{children ?? (work ? KIND_LABEL[kind] : null)}</span>
    </span>
  );
}
