import type { ElementType, ReactNode } from "react";
import { Container, type ContainerSize } from "./Container";
import { cx } from "./cx";

export type Tone = "night" | "day" | "dusk" | "abyss";

type Props = {
  /** Surface: night (harbor), abyss (deepest), dusk (founder), day (salt). */
  tone?: Tone;
  /**
   * Anchor target. No tabindex on purpose: #links to it are native fragment
   * links (see LinkButton), which move keyboard and screen-reader position
   * without making the whole section focusable on click.
   */
  id?: string;
  /** id of the section's heading — makes the section a named region. */
  labelledBy?: string;
  className?: string;
  /** Wrap children in a Container (default true). Pass a size or false. */
  container?: boolean | ContainerSize;
  /** Block padding: "default" 40→60px (py-section), "tight" 32→44px (py-section-tight), "none". */
  rhythm?: "default" | "tight" | "none";
  as?: ElementType;
  children: ReactNode;
};

/** Semantic surface class for a tone: night/abyss/dusk share the night tokens. */
export function toneClass(tone: Tone): string {
  return cx(tone === "day" ? "day" : "night", `tone-${tone}`);
}

export function Section({
  tone = "night",
  id,
  labelledBy,
  className,
  container = true,
  rhythm = "default",
  as: Tag = "section",
  children,
}: Props) {
  return (
    <Tag
      id={id}
      aria-labelledby={labelledBy}
      className={cx(
        toneClass(tone),
        rhythm === "default" && "py-section",
        rhythm === "tight" && "py-section-tight",
        className,
      )}
    >
      {container ? <Container size={container === true ? "default" : container}>{children}</Container> : children}
    </Tag>
  );
}
