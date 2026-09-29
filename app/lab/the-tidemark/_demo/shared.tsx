"use client";

import { createContext, useContext, type AnchorHTMLAttributes, type ReactNode } from "react";
import { m } from "framer-motion";
import { cx } from "@/components/ui/cx";
import { EASE, RESTAURANT, type SectionId } from "./tokens";

/* ----------------------------------------------------------------- context */

export type DemoContextValue = {
  /** A DOM id unique to this demo instance (inline and full screen can coexist). */
  idFor: (key: string) => string;
  /** Scroll the demo's own viewport to a section and move focus there. */
  go: (section: SectionId) => void;
};

export const DemoContext = createContext<DemoContextValue | null>(null);

export function useDemo(): DemoContextValue {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemo() must be used inside <TidemarkDemo>");
  return value;
}

/* ------------------------------------------------------------- navigation */

/**
 * A real #anchor to a demo section. With JS it scrolls the demo's own frame
 * (never the host page) and moves focus to the section.
 */
export function SectionLink({
  to,
  className,
  children,
  ...rest
}: { to: SectionId; className?: string; children: ReactNode } & Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "className" | "children" | "onClick"
>) {
  const { idFor, go } = useDemo();
  return (
    <a
      href={`#${idFor(to)}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        go(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/* ------------------------------------------------------------------ motion */

export const IN_VIEW = { once: true, amount: 0.2 } as const;

/**
 * Scroll reveal, translate only: text never starts transparent, and under
 * reduced motion (MotionConfig reducedMotion="user") it simply sits still.
 */
export function Rise({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <m.div
      className={className}
      initial={{ y: 18 }}
      whileInView={{ y: 0 }}
      viewport={IN_VIEW}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

/* --------------------------------------------------------------- type bits */

/** Fraunces Italic display setting (weight 400 only, never synthesised). */
export const DISPLAY = "font-italic italic font-normal [font-synthesis:none] tracking-[-0.014em]";

/** Small caps-style label: 13px floor, uppercase, tracked. */
export const LABEL = "text-[0.8125rem] font-medium uppercase tracking-[0.16em]";

/**
 * Content column. Padding is in cqi (the demo frame's width), matching the
 * poster, so the live hero lines up with the static poster it replaces.
 */
export const WRAP = "mx-auto w-full max-w-[1320px] px-[max(1.25rem,3.2cqi)]";

/** Section rhythm inside the demo. */
export const SECTION = "scroll-mt-24 py-20 outline-none @3xl:py-28";

export function Eyebrow({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return (
    <p className={cx("flex items-center gap-2.5 text-(--tm-ink-sub)", LABEL, center && "justify-center")}>
      <m.span
        aria-hidden="true"
        className="h-px w-6 origin-left bg-(--tm-edge)"
        initial={{ scaleX: 0.25 }}
        whileInView={{ scaleX: 1 }}
        viewport={IN_VIEW}
        transition={{ duration: 0.8, ease: EASE }}
      />
      <span>{children}</span>
    </p>
  );
}

export function Monogram({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "grid size-9 shrink-0 place-items-center rounded-full bg-(--tm-navy) text-[1.0625rem] leading-none text-(--tm-bg)",
        DISPLAY,
        className,
      )}
    >
      {RESTAURANT.initial}
    </span>
  );
}

/** Dashed-circle glyph: the site's "concept" mark, reused inside the demo. */
export function ConceptGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true" focusable="false" className={cx("size-2.5 shrink-0", className)}>
      <circle cx="5" cy="5" r="3.9" fill="none" stroke="currentColor" strokeWidth="1.3" strokeDasharray="1.5 1.25" />
    </svg>
  );
}

/**
 * Per-letter headline rise. Screen readers get the whole line once (sr-only);
 * the animated letters are aria-hidden. Reduced motion: plain text, no split.
 */
export function LetterRise({
  text,
  delay = 0,
  stagger = 0.018,
  duration = 0.45,
  still = false,
}: {
  text: string;
  delay?: number;
  stagger?: number;
  /** Seconds each letter takes to rise. */
  duration?: number;
  still?: boolean;
}) {
  if (still) return <span className="block">{text}</span>;
  const words = text.split(" ");
  let index = 0;
  return (
    <span className="block">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <span key={`${word}-${wi}`}>
            <span className="inline-block whitespace-nowrap">
              {Array.from(word).map((ch, ci) => {
                const i = index++;
                return (
                  <m.span
                    key={`${ch}-${ci}`}
                    className="inline-block"
                    initial={{ opacity: 0, y: "0.45em" }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration, delay: delay + i * stagger, ease: EASE }}
                  >
                    {ch}
                  </m.span>
                );
              })}
            </span>
            {wi < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </span>
  );
}
