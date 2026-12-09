import type { CSSProperties } from "react";
import { usd } from "../catalog";
import styles from "../demo.module.css";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * A price whose digits roll to their new value (a CSS transition, so
 * reduced motion simply jumps). Visual only: the readable price sits next to
 * it, and changes are announced by the demo's live region.
 */
export function PriceRoll({ value, className }: { value: number; className?: string }) {
  const chars = [...usd(value)];
  return (
    <span className={`${styles.roll} ${className ?? ""}`} aria-hidden="true">
      {chars.map((ch, i) => {
        // Keyed from the right, so the ones digit stays the ones digit.
        const key = chars.length - i;
        if (!/\d/.test(ch)) return <span key={`s${key}`}>{ch}</span>;
        return (
          <span key={`d${key}`} className={styles.rollDigit}>
            <span className={styles.rollStrip} style={{ "--d": ch } as CSSProperties}>
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
