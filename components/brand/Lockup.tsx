// brand.ts, not site.ts: the mobile menu renders this in a client component.
import { brand } from "../../content/brand";
import { Mark } from "./Mark";
import { cx } from "../ui/cx";

/**
 * Mark + wordmark.
 *   primary    — "Old Saybrook IT Solutions" (Sans 600, 15px, −0.01em)
 *   compact    — "Old Saybrook IT" (mobile header, menu sheet)
 *   responsive — compact below 640px, primary from 640px
 *   footer     — primary + a label line "Web design · Old Saybrook, CT". The
 *                label line is aria-hidden, so a wrapping link's name
 *                ("Old Saybrook IT Solutions, home") still contains all of its
 *                announced text (label-in-name). The footer states the place
 *                again in its Reach column.
 * Not a link by itself: wrap it in <Link aria-label="Old Saybrook IT Solutions, home">.
 */
export function Lockup({
  variant = "primary",
  tone = "night",
  lit = true,
  sync = false,
  markSize = 36,
  className,
}: {
  variant?: "primary" | "compact" | "responsive" | "footer";
  tone?: "night" | "day" | "current";
  lit?: boolean;
  /** Header only: expose the beacon sync hook on the mark. */
  sync?: boolean;
  markSize?: number;
  className?: string;
}) {
  const word = "text-[0.9375rem] font-semibold leading-none tracking-[-0.01em] whitespace-nowrap";
  return (
    <span className={cx("inline-flex items-center gap-2.5", tone === "day" ? "text-ink" : "text-fg", className)}>
      <Mark size={markSize} tone={tone} lit={lit} sync={sync} />
      {variant === "footer" ? (
        <span className="flex flex-col gap-1.5">
          <span className={word}>{brand.name}</span>
          <span aria-hidden="true" className="label text-fg-muted">
            Web design · {brand.town}, {brand.stateAbbr}
          </span>
        </span>
      ) : variant === "responsive" ? (
        <span className={word}>
          <span className="sm:hidden">{brand.shortName}</span>
          <span className="hidden sm:inline">{brand.name}</span>
        </span>
      ) : (
        <span className={word}>{variant === "compact" ? brand.shortName : brand.name}</span>
      )}
    </span>
  );
}
