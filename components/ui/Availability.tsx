import { getAvailability } from "../../lib/availability";
import { claims } from "../../content/site";
import { cx } from "./cx";

/**
 * 8px beacon dot. open = steady sea-glass (starboard) on night /
 * starboard-deep on day; paused = an unlit ring. Never the only signal:
 * the text next to it always says the state. No flashing, no pulse.
 */
export function BeaconDot({ state, className }: { state: "open" | "paused"; className?: string }) {
  return <span aria-hidden="true" data-state={state} className={cx("beacon-dot", className)} />;
}

/**
 * The availability line, from content/site.ts → availability.mode via
 * getAvailability(). Pages that render it export `revalidate = 21600`
 * (6h, as a literal: Next reads route-segment config statically).
 *
 * variant "label" = chart-label style (hero, asides); "text" = sentence case.
 */
export function AvailabilityLine({
  variant = "label",
  reply = true,
  className,
}: {
  variant?: "label" | "text";
  /** Append "Replies within 24 hours" (owner-stated claim) when open. */
  reply?: boolean;
  className?: string;
}) {
  const a = getAvailability();
  const open = a.state === "open";
  return (
    <p className={cx("availability", variant === "label" ? "label" : "text-small", className)}>
      <BeaconDot state={a.state} />
      <span>{open || variant === "label" ? a.label : a.long}</span>
      {open && reply ? (
        <>
          <span aria-hidden="true" className="availability-sep">
            ·
          </span>
          <span>{claims.reply24h.text}</span>
        </>
      ) : null}
    </p>
  );
}
