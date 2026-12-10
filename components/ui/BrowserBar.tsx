import { displayUrl } from "./format";
import { cx } from "./cx";

/**
 * 28px bar above a screenshot. Shows the real URL as text, or a short label
 * in lamp for anything that has no real address ("Simulation" on the live
 * demos). No fake traffic lights.
 * (Its own module so pages that only need the bar don't import next/image.)
 */
export function BrowserBar({ url, label, className }: { url?: string; label?: string; className?: string }) {
  return (
    <div className={cx("browser-bar", className)} data-concept={label ? true : undefined}>
      <span className="browser-bar-url">{label ?? (url ? displayUrl(url) : null)}</span>
    </div>
  );
}
