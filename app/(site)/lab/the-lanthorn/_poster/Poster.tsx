import Image, { getImageProps } from "next/image";
import { cx } from "@/components/ui/cx";
import desktop from "../_media/poster.jpg";
import phone from "../_media/poster-phone.jpg";
import styles from "./poster.module.css";

/** What the stills show. They were captured from the demo itself, at golden hour (set with its time scrubber). */
export const POSTER_ALT =
  "The Lanthorn, a concept website for a fictional inn: the first screen of its 3D tour, lit for golden hour with the demo’s time scrubber. The inn’s name and a live sunset-time chip sit over an upstairs hallway, where evening sun spills through the half-open door of the Keeper’s Room.";

export const posterImage = desktop;

/**
 * Real stills of the demo's first screen (headless Chrome captures, not
 * drawings), for the frame before the live demo loads and for work cards.
 *
 *   <LanthornPoster className="rounded-card" />   fixed 16:10
 *   <LanthornPoster fill />                        fills a sized parent
 *
 * With `fill`, narrow screens get the phone layout's own still.
 */
export function LanthornPoster({ className, fill = false }: { className?: string; fill?: boolean }) {
  if (!fill) {
    return (
      <Image
        src={desktop}
        alt={POSTER_ALT}
        placeholder="blur"
        quality={80}
        sizes="(min-width: 1280px) 760px, (min-width: 768px) 60vw, 100vw"
        className={cx(styles.fixed, className)}
      />
    );
  }
  const {
    props: { srcSet: phoneSrcSet },
  } = getImageProps({ src: phone, alt: "", quality: 70, sizes: "100vw" });
  return (
    <picture className={cx(styles.fill, className)}>
      <source media="(max-width: 639px)" srcSet={phoneSrcSet} sizes="100vw" />
      <Image
        src={desktop}
        alt={POSTER_ALT}
        placeholder="blur"
        fill
        quality={80}
        sizes="(min-width: 1280px) 1200px, 100vw"
        className={styles.img}
      />
    </picture>
  );
}
