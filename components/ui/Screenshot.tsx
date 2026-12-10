import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { BrowserBar } from "./BrowserBar";
import { DashedFrame, Frame } from "./Frames";
import { formatCaptured } from "./format";
import { cx } from "./cx";

/*
 * ScreenshotFigure is NOT exported from the components/ui barrel: next/image
 * is a client module, and a barrel re-export would put it on every page that
 * imports anything from "@/components/ui". Import it from this file directly:
 *   import { ScreenshotFigure } from "@/components/ui/Screenshot";
 * BrowserBar, displayUrl and formatCaptured live in their own modules and are
 * in the barrel.
 */

type ScreenshotFigureProps = {
  /** Static import (next/image generates AVIF/WebP + blur). Omit to pass children (e.g. a CSS poster). */
  image?: StaticImageData;
  /** Required with `image`. Say what's in the picture and whose it is. */
  alt?: string;
  /** next/image sizes, e.g. "(min-width: 1024px) 760px, 100vw". Required with `image`. */
  sizes?: string;
  /** Real URL shown in the browser bar. */
  url?: string;
  /** Concept work: dashed frame + "Concept · fictional" bar. */
  concept?: boolean;
  /** Hide the browser bar (e.g. mobile shots). */
  bar?: boolean;
  caption?: ReactNode;
  /** ISO date → "Captured Sep 22, 2026" in the caption. */
  capturedOn?: string;
  /** Crop the viewport, e.g. "16/10", "2/1". Top-anchored. Default: the image's own ratio. */
  aspect?: string;
  /** Slow pan down on hover (fine pointers, motion allowed). Needs `aspect` wider than the image. */
  peek?: boolean;
  /** Only for a genuinely above-the-fold image. */
  preload?: boolean;
  /**
   * Adds data-reveal="media": the figure rises into place and only the picture
   * fades (from 0.35); the browser bar and caption stay at full contrast.
   * Never in the first viewport.
   */
  reveal?: boolean;
  radius?: "card" | "media";
  quality?: 70 | 80;
  className?: string;
  children?: ReactNode;
};

/**
 * A screenshot in a frame with a browser bar and an honest caption.
 * Real work → solid frame; concepts → dashed frame.
 */
export function ScreenshotFigure({
  image,
  alt = "",
  sizes = "100vw",
  url,
  concept = false,
  bar = true,
  caption,
  capturedOn,
  aspect,
  peek = false,
  preload = false,
  reveal = false,
  radius = "card",
  quality = 80,
  className,
  children,
}: ScreenshotFigureProps) {
  const body = (
    <>
      {bar ? <BrowserBar url={url} label={concept ? "Simulation" : undefined} /> : null}
      <div className="screenshot-viewport" style={aspect ? { aspectRatio: aspect } : undefined}>
        {image ? (
          <Image
            src={image}
            alt={alt}
            sizes={sizes}
            quality={quality}
            placeholder="blur"
            preload={preload}
            {...(preload && { fetchPriority: "high" as const })}
          />
        ) : (
          children
        )}
      </div>
    </>
  );
  const Wrap = concept ? DashedFrame : Frame;
  return (
    <figure
      className={cx("screenshot", className)}
      data-peek={peek || undefined}
      data-reveal={reveal ? "media" : undefined}
    >
      <Wrap radius={radius} {...(concept ? { innerClassName: "bg-surface-raised" } : {})}>
        {body}
      </Wrap>
      {caption || capturedOn ? (
        <figcaption>
          {caption}
          {caption && capturedOn ? " " : null}
          {capturedOn ? (
            <span className="screenshot-captured">
              Captured <time dateTime={capturedOn}>{formatCaptured(capturedOn)}</time>
            </span>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
