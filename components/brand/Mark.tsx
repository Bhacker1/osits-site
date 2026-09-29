import { cx } from "../ui/cx";

/**
 * The OSITS mark: an O, a horizon line that starts at the O's centre, and a
 * beacon at the line's end (viewBox 0 0 36 24, geometry unchanged since the
 * original LogoMark).
 *
 *   tone "night"   — O + line in moonlight, beacon in lamp (the only colour)
 *   tone "day"     — single colour, ink
 *   tone "current" — single colour, currentColor (mono / print)
 *   lit={false}    — the beacon is an unlit ring (404, paused availability)
 *   sync           — the header copy: exposes .header-beacon/.header-beacon-glow
 *                    and data-beacon so the home page can brighten it once
 *
 * Optical stroke by rendered width: 2.4 at ≤ 20px, 2.0 up to 40px, 1.6 at
 * ≥ 48px (interpolated 40–48). Minimum on-screen width 24px. Always
 * decorative (aria-hidden): the wrapping link carries the name.
 */
export function Mark({
  size = 36,
  tone = "night",
  lit = true,
  sync = false,
  className,
}: {
  /** Rendered width in px (height is 2/3 of it). */
  size?: number;
  tone?: "night" | "day" | "current";
  lit?: boolean;
  sync?: boolean;
  className?: string;
}) {
  const stroke = size <= 20 ? 2.4 : size <= 40 ? 2 : size >= 48 ? 1.6 : 2 - ((size - 40) / 8) * 0.4;
  const toneClass = tone === "night" ? "text-moonlight" : tone === "day" ? "text-ink" : undefined;
  // Night beacon = lamp, via a class (CSS variables are not reliable inside
  // SVG presentation attributes).
  const beaconClass = tone === "night" ? "fill-lamp" : undefined;

  // Unlit: a ring the same outer size as the lit dot plus a hair, and the
  // horizon stops at the ring's edge instead of running into it.
  const ringStroke = Math.min(stroke * 0.75, 1.4);
  const ringR = 2.8;
  const lineEnd = lit ? 32 : 32 - ringR - ringStroke / 2;
  // The sync hook only exists on the lit beacon; an unlit ring never flashes.

  return (
    <svg
      viewBox="0 0 36 24"
      width={size}
      height={(size * 2) / 3}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cx("mark shrink-0", toneClass, className)}
      overflow={sync ? "visible" : undefined}
      {...(sync && { "data-beacon": lit ? "lit" : "unlit" })}
    >
      <g className="mark-stroke" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="12" r="8.5" />
        <line x1="11" y1="12" x2={lineEnd} y2="12" />
      </g>
      {lit ? (
        <>
          {sync ? (
            <circle className={cx("header-beacon-glow mark-fill", beaconClass)} cx="32" cy="12" r="5.2" fill="currentColor" />
          ) : null}
          <circle className={cx("mark-fill", beaconClass, sync && "header-beacon")} cx="32" cy="12" r="2.4" fill="currentColor" />
        </>
      ) : (
        <circle
          className="mark-stroke"
          cx="32"
          cy="12"
          r={ringR}
          stroke="currentColor"
          strokeWidth={ringStroke}
        />
      )}
    </svg>
  );
}
