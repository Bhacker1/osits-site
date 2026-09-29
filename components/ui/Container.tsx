import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";

export type ContainerSize = "default" | "narrow" | "wide";

const SIZE: Record<ContainerSize, string> = {
  default: "container-site", // 1200px content + gutters (16 / 24 / 32)
  narrow: "container-narrow", // 768px content, for forms and long reads
  wide: "container-wide", // 1440px content, for full-bleed-ish media rows
};

type Props = {
  size?: ContainerSize;
  as?: ElementType;
  className?: string;
  children: ReactNode;
};

export function Container({ size = "default", as: Tag = "div", className, children }: Props) {
  return <Tag className={cx(SIZE[size], className)}>{children}</Tag>;
}
