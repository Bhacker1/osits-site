import { cx } from "@/components/ui/cx";
import styles from "./scene.module.css";

/**
 * The Tidemark's hero backdrop in CSS (see scene.module.css). No hooks, no
 * "use client": the server-rendered poster and the client demo both use it,
 * so the poster is the demo's first screen in miniature.
 * Decorative: the surrounding poster or hero carries the text.
 */
export function TidemarkScene({ lights = "on", className }: { lights?: "on" | "animate"; className?: string }) {
  return (
    <div className={cx(styles.scene, className)} data-lights={lights} aria-hidden="true">
      <div className={styles.sky}>
        <span className={styles.sun} />
      </div>
      <div className={styles.water}>
        <span className={styles.glint} />
        <span className={styles.roomGlint} />
      </div>
      <span className={styles.horizon} />
      <div className={styles.point}>
        <span className={styles.land} />
        <span className={cx(styles.window, styles.w1)} />
        <span className={cx(styles.window, styles.w2)} />
        <span className={cx(styles.window, styles.w3)} />
        <span className={cx(styles.window, styles.w4)} />
        <span className={cx(styles.window, styles.w5)} />
      </div>
      <span className={styles.scrim} />
    </div>
  );
}
