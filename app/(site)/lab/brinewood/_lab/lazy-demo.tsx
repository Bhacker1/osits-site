"use client";

import dynamic from "next/dynamic";

/**
 * The demo (and three.js with it, in a further chunk) loads on demand.
 * Nothing on the page imports it statically: it loads when the frame comes
 * into view on a desktop, when a visitor asks for it, or on Full screen.
 */
export const LazyBrinewoodDemo = dynamic(
  () => import("../_demo/BrinewoodDemo").then((mod) => mod.BrinewoodDemo),
  { ssr: false, loading: () => null },
);

/** Warm the chunks on hover/focus so a click feels instant. Safe to call repeatedly. */
export function prefetchDemo(): void {
  void import("../_demo/BrinewoodDemo");
  void import("../_demo/three/Scene");
}
