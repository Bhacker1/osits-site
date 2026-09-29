import Image, { getImageProps } from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { BrowserBar, DashedFrame, Frame, cx, formatCaptured } from "@/components/ui";
import type { ScreenshotShot } from "./shots";
import styles from "./work.module.css";

/**
 * Phones: below Tailwind's `sm` (40rem), so the switch lines up with `sm:` /
 * `max-sm:` layouts and the .artPicture ratio in work.module.css. Written in
 * Media Queries 3 syntax, which every browser that supports <picture> reads.
 */
const PHONE_MEDIA = "not all and (min-width: 40rem)";
/** A phone capture fills the container (gutters 16px below `sm`). */
const PHONE_SIZES = "calc(100vw - 32px)";
const QUALITY = 80;

/**
 * A screenshot on /work and the case studies, composed from the same
 * primitives and hooks as ScreenshotFigure (Frame / DashedFrame, the
 * .browser-bar, .screenshot-viewport, data-peek, data-reveal="media"), for
 * the three things ScreenshotFigure doesn't do:
 *
 * - `frame="dashed"` with a REAL address: a personal project is real but not
 *   client work (ScreenshotFigure pairs dashed with "Concept · fictional").
 * - `shot.barLabel`: a label in the bar when there is no address to show yet
 *   (LeadForge before launch). No invented URLs.
 * - `shot.mobile`: art direction. Phones get a real phone capture (a
 *   <picture> source from getImageProps) cropped to `shot.mobile.aspect`;
 *   wider screens get the desktop capture at `aspect`. Both images load
 *   lazily and only the one the browser picks is fetched. No blur
 *   placeholder here (getImageProps can't remove one); the viewport's
 *   surface colour stands in while it loads.
 */
export function WorkShot({
  shot,
  sizes,
  frame = "solid",
  aspect,
  caption,
  peek = false,
  reveal = false,
  radius = "card",
  className,
}: {
  shot: ScreenshotShot;
  /** next/image `sizes` for the desktop capture (and the only capture without `shot.mobile`). */
  sizes: string;
  frame?: "solid" | "dashed";
  /** Crop the viewport, e.g. "16/9" (top-anchored). Default: the capture's own ratio. */
  aspect?: string;
  /** Replaces shot.caption (e.g. to say which capture a phone sees). */
  caption?: ReactNode;
  /** Slow pan down on hover (fine pointers, motion allowed). Needs `aspect` wider than the image. */
  peek?: boolean;
  /** The figure rises and only the picture fades; never in the first viewport. */
  reveal?: boolean;
  radius?: "card" | "media";
  className?: string;
}) {
  const bar =
    shot.url || !shot.barLabel ? (
      <BrowserBar url={shot.url} />
    ) : (
      <div className="browser-bar">
        <span className="browser-bar-url">{shot.barLabel}</span>
      </div>
    );

  const inner = (
    <>
      {bar}
      {shot.mobile ? (
        <div className="screenshot-viewport">
          <ArtDirected shot={shot} mobile={shot.mobile} sizes={sizes} aspect={aspect} />
        </div>
      ) : (
        <div className="screenshot-viewport" style={aspect ? { aspectRatio: aspect } : undefined}>
          <Image src={shot.image} alt={shot.alt} sizes={sizes} quality={QUALITY} placeholder="blur" />
        </div>
      )}
    </>
  );

  return (
    <figure
      className={cx("screenshot", className)}
      data-peek={peek || undefined}
      data-reveal={reveal ? "media" : undefined}
    >
      {frame === "dashed" ? (
        <DashedFrame radius={radius} innerClassName="bg-surface-raised">
          {inner}
        </DashedFrame>
      ) : (
        <Frame radius={radius}>{inner}</Frame>
      )}
      <figcaption>
        {caption ?? shot.caption}{" "}
        <span className="screenshot-captured">
          Captured <time dateTime={shot.capturedOn}>{formatCaptured(shot.capturedOn)}</time>
        </span>
      </figcaption>
    </figure>
  );
}

function ArtDirected({
  shot,
  mobile,
  sizes,
  aspect,
}: {
  shot: ScreenshotShot;
  mobile: NonNullable<ScreenshotShot["mobile"]>;
  sizes: string;
  aspect?: string;
}) {
  const {
    props: { srcSet: phoneSrcSet },
  } = getImageProps({ src: mobile.image, alt: shot.alt, sizes: PHONE_SIZES, quality: QUALITY });
  const { props: img } = getImageProps({ src: shot.image, alt: shot.alt, sizes, quality: QUALITY });
  const ratios = {
    "--shot-aspect": aspect ?? `${shot.image.width} / ${shot.image.height}`,
    "--shot-aspect-phone": mobile.aspect,
  } as CSSProperties;

  return (
    <picture className={styles.artPicture} style={ratios}>
      <source media={PHONE_MEDIA} srcSet={phoneSrcSet} sizes={PHONE_SIZES} />
      <img {...img} alt={shot.alt} />
    </picture>
  );
}
