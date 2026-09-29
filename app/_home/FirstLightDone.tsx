"use client";

import { useEffect } from "react";

/**
 * Marks First Light as played for this visit (concept-A §3.2): sets
 * <html data-first-light="done"> when the beam's sweep ends, so a client-side
 * return to / shows the resting scene instead of replaying it, and the
 * header beacon's one-time glow is kept rather than restarted.
 *
 * If hydration is slow and the sweep already finished, it marks it at once.
 * Under reduced motion no sweep runs, so there is nothing to mark.
 */
export function FirstLightDone() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.firstLight === "done") return;
    const beam = document.querySelector<HTMLElement>("[data-fl-beam]");
    if (!beam) return;

    const done = () => {
      root.dataset.firstLight = "done";
    };
    const sweep = beam
      .getAnimations?.()
      .find((a) => "animationName" in a && (a as CSSAnimation).animationName === "fl-glow");
    if (!sweep) return;
    if (sweep.playState === "finished") {
      done();
      return;
    }
    const onEnd = (e: AnimationEvent) => {
      if (e.animationName === "fl-glow") done();
    };
    beam.addEventListener("animationend", onEnd);
    return () => beam.removeEventListener("animationend", onEnd);
  }, []);

  return null;
}
