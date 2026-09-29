import { displayUrl } from "./format";
import { cx } from "./cx";

/**
 * 28px bar above a screenshot. Shows the real URL as text, or
 * "Concept · fictional" in lamp for concepts. No fake traffic lights.
 * (Its own module so pages that only need the bar don't import next/image.)
 */
export function BrowserBar({ url, concept = false, className }: { url?: string; concept?: boolean; className?: string }) {
  return (
    <div className={cx("browser-bar", className)} data-concept={concept || undefined}>
      <span className="browser-bar-url">{concept ? "Concept · fictional" : url ? displayUrl(url) : null}</span>
    </div>
  );
}
