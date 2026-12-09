import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";

/* ------------------------------------------------------------------ Label */

type LabelTone = "muted" | "fg" | "subtle" | "lit" | "go" | "stop";
const LABEL_TONE: Record<LabelTone, string> = {
  muted: "text-fg-muted",
  fg: "text-fg",
  subtle: "text-fg-subtle",
  lit: "text-lit",
  go: "text-go",
  stop: "text-stop",
};

/** Chart label: 13px, uppercase, condensed (wdth 80), tabular numerals. */
export function Label({
  as: Tag = "p",
  tone = "muted",
  id,
  className,
  children,
}: {
  as?: ElementType;
  tone?: LabelTone;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag id={id} className={cx("label", LABEL_TONE[tone], className)}>
      {children}
    </Tag>
  );
}

/* ---------------------------------------------------------------- Eyebrow */

/**
 * The line above a section heading: a chart label led by a short horizon
 * tick (lamp on night, saybrook on day). Use `Label` for field and table
 * labels; use this to open a section or a page.
 */
export function Eyebrow({
  as: Tag = "p",
  id,
  className,
  children,
}: {
  as?: ElementType;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag id={id} className={cx("eyebrow", className)}>
      {children}
    </Tag>
  );
}

/* ---------------------------------------------------------------- Heading */

export type HeadingSize = "display-xl" | "display-l" | "h2" | "h3" | "h4";
type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "p";

const SIZE_CLASS: Record<HeadingSize, string> = {
  "display-xl": "text-display-xl",
  "display-l": "text-display-l",
  h2: "text-h2",
  h3: "text-h3",
  h4: "text-h4",
};
const DEFAULT_SIZE: Record<HeadingLevel, HeadingSize> = {
  h1: "display-l",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  p: "h4",
};

/**
 * Headings: Sans 600, balanced wrapping, tokenised size + tracking.
 * Size defaults from the level (h1 → display-l, h2 → h2 …) but can differ,
 * e.g. <Heading as="h2" size="h3">.
 */
export function Heading({
  as = "h2",
  size,
  id,
  className,
  children,
}: {
  as?: HeadingLevel;
  size?: HeadingSize;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const Tag = as;
  return (
    <Tag id={id} className={cx("font-semibold text-fg", SIZE_CLASS[size ?? DEFAULT_SIZE[as]], className)}>
      {children}
    </Tag>
  );
}

/* -------------------------------------------------------------------- Lit */

/**
 * The italic "water voice": Fraunces Italic with automatic optical sizing,
 * in lamp on night and saybrook on day. `display` sets it at 1.08em (the H1
 * lit line), `inline` at 1.05em (a phrase inside an H2).
 */
export function Lit({
  as: Tag = "em",
  size = "inline",
  className,
  children,
}: {
  as?: ElementType;
  size?: "display" | "inline" | "inherit";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={cx(
        "lit",
        size === "display" && "text-[1.08em] leading-[0.98]",
        size === "inline" && "text-[1.05em]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------- Lede */

/** Lead paragraph: 18→21px, fog / slate, max 34em. */
export function Lede({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return (
    <p id={id} className={cx("lede", className)}>
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ Prose */

/** Long-form text: 68ch measure, pretty wrapping, styled lists and links. */
export function Prose({ as: Tag = "div", className, children }: { as?: ElementType; className?: string; children: ReactNode }) {
  return <Tag className={cx("prose-site", className)}>{children}</Tag>;
}
