"use client";

import dynamic from "next/dynamic";

/**
 * The demo (and framer-motion with it) lives in its own chunk. Nothing on
 * the page imports it statically: it loads when the frame comes into view on
 * a desktop, when a visitor asks for it, or when full screen opens.
 */
export const LazyTidemarkDemo = dynamic(
  () => import("../_demo/TidemarkDemo").then((mod) => mod.TidemarkDemo),
  { ssr: false, loading: () => null },
);

/** Warm the chunk on hover/focus so a click feels instant. Safe to call repeatedly. */
export function prefetchDemo(): void {
  void import("../_demo/TidemarkDemo");
}
