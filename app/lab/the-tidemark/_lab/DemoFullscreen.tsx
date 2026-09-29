"use client";

import { useCallback, useRef, useState, type ReactNode, type RefObject } from "react";
import { Maximize2 } from "@/components/ui/icons";
import { Dialog } from "@/components/ui/Dialog";
import { LazyTidemarkDemo } from "./lazy-demo";
import { applyPosition, readPosition, type DemoPosition } from "./scroll-sync";
import styles from "./stage.module.css";

/**
 * "Full screen": the same demo in the shared native <dialog> (full-viewport
 * variant). The demo chunk loads the first time it opens and then stays
 * mounted, so a half-made reservation survives closing and reopening.
 * Without JS the trigger is a link to the inline frame.
 *
 * Continuity (F7): it opens at the section the inline frame was showing, and
 * on close the inline frame moves to wherever full screen was left. Scroll
 * only: focus still goes to Close on open and back to the trigger on close
 * (the Dialog's own rules).
 */
export function DemoFullscreen({
  poster,
  inlineViewport,
}: {
  poster: ReactNode;
  /** The inline frame's scroll box (DemoStage), to read and restore its position. */
  inlineViewport: RefObject<HTMLDivElement | null>;
}) {
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const readyRef = useRef(false);
  /** Where to go once the demo has mounted (the first open). */
  const pendingRef = useRef<DemoPosition | null>(null);
  /** Last position while open: the dialog has no layout any more by the time "close" fires. */
  const lastRef = useRef<DemoPosition | null>(null);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        setMounted(true);
        lastRef.current = null;
        const from = readPosition(inlineViewport.current);
        if (readyRef.current) {
          // The dialog is shown (showModal ran), so it has layout now.
          applyPosition(viewportRef.current, from);
        } else {
          pendingRef.current = from;
        }
        return;
      }
      const to = lastRef.current;
      lastRef.current = null;
      if (to) applyPosition(inlineViewport.current, to);
    },
    [inlineViewport],
  );

  const onReady = useCallback(() => {
    readyRef.current = true;
    setReady(true);
    const pending = pendingRef.current;
    pendingRef.current = null;
    // After the demo's first layout pass.
    if (pending) requestAnimationFrame(() => applyPosition(viewportRef.current, pending));
  }, []);

  // Read at most once a frame while scrolling.
  const scrollFrame = useRef(0);
  const onScroll = useCallback(() => {
    if (!readyRef.current || scrollFrame.current) return;
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = 0;
      lastRef.current = readPosition(viewportRef.current);
    });
  }, []);

  return (
    <Dialog
      title="The Tidemark"
      description="Concept site · fictional restaurant. Esc closes it."
      triggerLabel={
        <>
          <Maximize2 aria-hidden="true" strokeWidth={1.75} />
          <span>Full screen</span>
        </>
      }
      triggerVariant="ghost"
      size="full"
      fallbackHref="#tidemark-frame"
      className={styles.dialog}
      onOpenChange={onOpenChange}
    >
      <div
        ref={viewportRef}
        data-tm-viewport
        role="region"
        aria-label="The Tidemark demo, full screen"
        tabIndex={0}
        className={styles.dialogViewport}
        onScroll={onScroll}
      >
        {mounted ? <LazyTidemarkDemo onReady={onReady} /> : null}
        {/* Nothing here until the first open, so the page HTML carries the poster once. */}
        {mounted && !ready ? (
          <div className={styles.posterLayer}>
            {poster}
            <p role="status" className={styles.loading}>
              Loading the demo…
            </p>
          </div>
        ) : null}
      </div>
    </Dialog>
  );
}
