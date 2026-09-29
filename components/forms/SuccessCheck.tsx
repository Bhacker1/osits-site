import { cx } from "../ui/cx";
import s from "./forms.module.css";

/**
 * The success mark: a sea-glass ring and check that draw themselves once
 * (CSS stroke-dashoffset on pathLength 1, motion-allowed only). Under reduced
 * motion it is simply drawn. No confetti. Server-safe.
 */
export function SuccessCheck({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 56 56"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx(s.successMark, className)}
    >
      <path className={s.successRing} pathLength={1} strokeWidth={2} d="M28 4a24 24 0 1 1 0 48a24 24 0 1 1 0-48" />
      <path className={s.successTick} pathLength={1} strokeWidth={2.5} d="M18.5 28.5l6.5 6.5 12.5-13" />
    </svg>
  );
}
