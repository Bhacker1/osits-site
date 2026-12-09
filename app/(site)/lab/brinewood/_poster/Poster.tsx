import { getImageProps } from "next/image";
import { cx } from "@/components/ui/cx";
import desktop from "../_media/poster.jpg";
import phone from "../_media/poster-phone.jpg";
import styles from "./poster.module.css";

/** What the stills show, in words (the captures are of the demo's own first screen). */
export const BRINEWOOD_POSTER_ALT =
  "Brinewood Boardworks, a concept store for a fictional paddleboard workshop: a wooden stand-up paddleboard in a 3D studio view, beside the options for building it (model, deck wood) and a running price with an Add to cart button.";

/**
 * Real stills of the demo's first screen, captured from the live demo:
 * 1600×1000 for wide frames, 780×1200 (the phone layout) for narrow ones.
 * Server-rendered with next/image's optimiser and the blur placeholder.
 *
 *   <BrinewoodPoster className="rounded-card" />   16:10, fluid (work cards)
 *   <BrinewoodPoster fill />                       fills a sized parent (the demo frame)
 *
 * Only `fill` swaps in the phone still on narrow screens (art direction),
 * so a card keeps its 16:10 picture everywhere.
 */
export function BrinewoodPoster({ className, fill = false }: { className?: string; fill?: boolean }) {
  const sizes = fill ? "(max-width: 640px) 100vw, (max-width: 1440px) 92vw, 1320px" : "(max-width: 768px) 100vw, 50vw";
  const {
    props: { srcSet: wide, ...rest },
  } = getImageProps({ src: desktop, alt: BRINEWOOD_POSTER_ALT, sizes, quality: 80 });
  const narrow = fill ? getImageProps({ src: phone, alt: BRINEWOOD_POSTER_ALT, sizes, quality: 80 }).props.srcSet : undefined;
  return (
    <picture className={cx(styles.poster, fill && styles.fill, className)}>
      {narrow ? <source media="(max-width: 640px)" srcSet={narrow} sizes={sizes} /> : null}
      <source srcSet={wide} sizes={sizes} />
      <img
        {...rest}
        alt={BRINEWOOD_POSTER_ALT}
        className={styles.img}
        style={{ ...rest.style, backgroundImage: `url("${desktop.blurDataURL}")` }}
        loading={fill ? "eager" : "lazy"}
        decoding="async"
      />
    </picture>
  );
}
