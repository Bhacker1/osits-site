"use client";

import dynamic from "next/dynamic";

/**
 * The demo lives in its own chunk, and its 3D scene (three.js, React Three
 * Fiber, post-processing) in a further one. Nothing on the page imports
 * either statically: they load when the frame comes into view on a
 * desktop, when a visitor asks for the demo, or when full screen opens.
 */
export const LazyLanthornDemo = dynamic(() => import("../_demo/LanthornDemo").then((mod) => mod.LanthornDemo), {
  ssr: false,
  loading: () => null,
});

let webgl: boolean | undefined;
/** Asked once: a device without WebGL never downloads the 3D chunk. */
function canWebGL(): boolean {
  if (webgl === undefined) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      webgl = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

/** Warm the chunks on hover/focus so Start feels instant. Safe to call repeatedly. */
export function prefetchDemo(): void {
  void import("../_demo/LanthornDemo");
  if (canWebGL()) void import("../_demo/scene/Scene");
}
