"use client";

/**
 * ScrollMorph — fixed ambient backdrop that morphs based on global scroll
 * progress. Two large gradient blobs drift across the viewport and their
 * hue shifts as the user moves through the page. Sits behind all content
 * (negative z-index) and never affects layout.
 *
 * Subtle enough to be barely-perceptible if you focus on it, but big
 * enough that the overall feel of the page changes as you scroll.
 */

import { motion, useTransform } from "framer-motion";
import { useGlobalScroll } from "./scroll-provider";

export function ScrollMorph() {
  const { progress } = useGlobalScroll();

  // Two drifting blobs — each follows scroll on a different curve.
  const blob1X = useTransform(progress, [0, 0.5, 1], ["-12%", "8%", "-6%"]);
  const blob1Y = useTransform(progress, [0, 0.5, 1], ["-10%", "30%", "70%"]);
  const blob1Hue = useTransform(
    progress,
    [0, 0.3, 0.6, 1],
    [
      "rgba(99,102,241,0.10)", // indigo (hero, dark)
      "rgba(56,189,248,0.08)", // sky (industries)
      "rgba(245,158,11,0.07)", // amber (loud moment / founder cream)
      "rgba(99,102,241,0.12)", // back to indigo (contact)
    ],
  );

  const blob2X = useTransform(progress, [0, 0.5, 1], ["80%", "55%", "90%"]);
  const blob2Y = useTransform(progress, [0, 0.5, 1], ["110%", "55%", "5%"]);
  const blob2Hue = useTransform(
    progress,
    [0, 0.3, 0.6, 1],
    [
      "rgba(168,85,247,0.08)", // violet
      "rgba(20,184,166,0.06)", // teal
      "rgba(244,114,182,0.06)", // pink
      "rgba(56,189,248,0.10)", // sky
    ],
  );

  // A scroll-tied "progress hairline" that draws across the top.
  const lineScale = useTransform(progress, [0, 1], [0, 1]);

  return (
    <>
      {/* Blob layer — above content, plus-lighter so it tints both
          light and dark sections equally. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
        style={{ contain: "strict", mixBlendMode: "plus-lighter" }}
      >
        <motion.div
          className="absolute h-[55vh] w-[55vh] rounded-full blur-[120px]"
          style={{ left: blob1X, top: blob1Y, background: blob1Hue }}
        />
        <motion.div
          className="absolute h-[60vh] w-[60vh] rounded-full blur-[140px]"
          style={{ left: blob2X, top: blob2Y, background: blob2Hue }}
        />
      </div>

      {/* Scroll progress hairline — always on top */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-px origin-left"
        style={{
          scaleX: lineScale,
          background:
            "linear-gradient(90deg, transparent, rgba(99,102,241,0.75), rgba(56,189,248,0.75), transparent)",
        }}
      />
    </>
  );
}
