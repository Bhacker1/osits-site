// brand.ts, not site.ts: the mobile menu renders this in a client component.
import { brand } from "../../content/brand";
import { Mark } from "./Mark";
import { cx } from "../ui/cx";

/**
 * Mark + wordmark.
 *   primary    — "Old Saybrook IT Solutions" (Sans 600, 15px, −0.01em)
 *   compact    — "Old Saybrook IT" (mobile header, menu sheet)
 *   responsive — the header's: compact below 640px and again from 1024px to
 *                1279px (where the six-entry nav shares the row), primary
 *                otherwise
 *   footer     — primary + a label line "Web design · Old Saybrook, CT". Wrap
 *                this one in a link WITHOUT an aria-label: the link is named
 *                by both visible lines, so its name always contains its
 *                visible text (label-in-name).
 * Not a link by itself: wrap the other variants in
 * <Link aria-label="Old Saybrook IT Solutions, home">.
 */
export function Lockup({
  variant = "primary",
  tone = "night",
  lit = true,
  markSize = 36,
  className,
}: {
  variant?: "primary" | "compact" | "responsive" | "footer";
  tone?: "night" | "day" | "current";
  lit?: boolean;
  markSize?: number;
  className?: string;
}) {
  const word = "text-[0.9375rem] font-semibold leading-none tracking-[-0.01em] whitespace-nowrap";
  return (
    <span className={cx("inline-flex items-center gap-2.5", tone === "day" ? "text-ink" : "text-fg", className)}>
      <Mark size={markSize} tone={tone} lit={lit} />
      {variant === "footer" ? (
        <span className="flex flex-col gap-1.5">
          <span className={word}>{brand.name}</span>
          <span className="label text-fg-muted">
            Web design · {brand.town}, {brand.stateAbbr}
          </span>
        </span>
      ) : variant === "responsive" ? (
        <span className={word}>
          <span className="sm:hidden lg:inline xl:hidden">{brand.shortName}</span>
          <span className="hidden sm:inline lg:hidden xl:inline">{brand.name}</span>
        </span>
      ) : (
        <span className={word}>{variant === "compact" ? brand.shortName : brand.name}</span>
      )}
    </span>
  );
}
