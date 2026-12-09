import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";

type Radius = "card" | "media" | "control";
// Keep in step with --radius-* in app/globals.css (the dashed SVG needs the number).
const RADIUS_PX: Record<Radius, number> = { control: 12, card: 20, media: 28 };
const RADIUS_CLASS: Record<Radius, string> = {
  control: "rounded-control",
  card: "rounded-card",
  media: "rounded-media",
};

/**
 * Solid 1px frame: real work (a client's site, my own product).
 * Brightens from edge to fog on hover/focus of itself or a [data-card] parent.
 */
export function Frame({
  as: Tag = "div",
  radius = "card",
  className,
  children,
}: {
  as?: ElementType;
  radius?: Radius;
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={cx("frame", RADIUS_CLASS[radius], className)}>{children}</Tag>;
}

/**
 * Dashed frame: concepts and personal projects — the chart convention for
 * lines nobody has surveyed. Drawn as an SVG rect (stroke-dasharray 6 5) so
 * the dashes are crisp and identical across browsers; the stroke sits on the
 * frame's edge, above the content. Content is clipped to the same radius.
 */
export function DashedFrame({
  as: Tag = "div",
  radius = "card",
  className,
  innerClassName,
  children,
}: {
  as?: ElementType;
  radius?: Radius;
  className?: string;
  /** Classes for the clipped inner box (backgrounds, padding). */
  innerClassName?: string;
  children: ReactNode;
}) {
  const r = RADIUS_PX[radius];
  return (
    <Tag className={cx("dashed-frame", className)}>
      <div className={cx("dashed-frame-clip", RADIUS_CLASS[radius], innerClassName)}>{children}</div>
      <svg className="dashed-frame-svg" aria-hidden="true" focusable="false">
        <rect
          width="100%"
          height="100%"
          rx={r - 0.5}
          ry={r - 0.5}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="6 5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </Tag>
  );
}
