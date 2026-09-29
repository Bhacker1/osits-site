import { Fragment } from "react";
import { cx } from "@/components/ui/cx";
import { NAV_LINKS, RESTAURANT } from "../_demo/tokens";
import { TidemarkScene } from "./TidemarkScene";
import styles from "./poster.module.css";

const LABEL = `${RESTAURANT.name}, a concept website for a fictional restaurant: the home page, with the headline “${RESTAURANT.headline.join(" ")}” over a dusk view of the water.`;

/**
 * The Tidemark "poster": a static, server-rendered rendition of the concept
 * site's first screen (nav + hero), drawn in HTML/CSS. No screenshot, no
 * photo of a real place. Fixed 16:10 and fluid, so Home and Work can drop it
 * into a card:
 *
 *   <TidemarkPoster className="rounded-card" />
 *
 * `fill` makes it fill a sized parent instead (the demo frame uses this
 * before the live demo loads). It is one image to assistive tech.
 *
 * `chip={false}` drops the poster's own "Concept · fictional" chip. Use it
 * wherever the poster already sits in a dashed frame under a "Concept ·
 * fictional" bar (the /work and home cards, the demo frame), so the label
 * isn't said three times; keep it where the poster stands alone.
 */
export function TidemarkPoster({
  className,
  fill = false,
  chip = true,
}: {
  className?: string;
  fill?: boolean;
  chip?: boolean;
}) {
  return (
    // The {" "} between flex items render nothing; they keep words apart in
    // the text content (copy, reader mode, text-only crawlers).
    <div role="img" aria-label={LABEL} className={cx(styles.poster, fill && styles.fill, className)}>
      <div className={styles.nav}>
        <span className={styles.brand}>
          <span className={styles.monogram}>{RESTAURANT.initial}</span>{" "}
          <span className={styles.name}>{RESTAURANT.name}</span>
        </span>{" "}
        <span className={styles.links}>
          {NAV_LINKS.map((l, i) => (
            <Fragment key={l.id}>
              {i > 0 ? " " : null}
              <span>{l.label}</span>
            </Fragment>
          ))}
        </span>{" "}
        <span className={styles.reserve}>Reserve</span>
      </div>
      <div className={styles.hero}>
        <TidemarkScene />
        {chip ? (
          <span className={styles.chip}>
            <svg viewBox="0 0 10 10" className={styles.chipGlyph} aria-hidden="true" focusable="false">
              <circle cx="5" cy="5" r="3.9" fill="none" stroke="currentColor" strokeWidth="1.3" strokeDasharray="1.5 1.25" />
            </svg>
            Concept · fictional
          </span>
        ) : null}
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <span>A coastal kitchen</span> <span className={styles.eyebrowRule} /> <span>On the point</span>
          </p>
          <p className={styles.headline}>
            {/* The lines are blocks; the space between them keeps the text
                content "…Connecticut River…" for copy, reader mode and crawlers. */}
            {RESTAURANT.headline.map((line, i) => (
              <Fragment key={line}>
                {i > 0 ? " " : null}
                <span>{line}</span>
              </Fragment>
            ))}
          </p>
          <p className={styles.intro}>{RESTAURANT.intro}</p>
          <p className={styles.actions}>
            <span className={cx(styles.pill, styles.pillCream)}>Reserve a table</span>{" "}
            <span className={cx(styles.pill, styles.pillGhost)}>Tonight’s menu</span>{" "}
            <span className={styles.hours}>Dinner {RESTAURANT.hours.days}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
