"use client";

/**
 * The Tidemark: a working website for a FICTIONAL restaurant (concept demo).
 *
 * The only place on the site where framer-motion is allowed (SPEC §0.4). It is
 * loaded on demand with next/dynamic (ssr: false) by the /lab/the-tidemark
 * islands, so none of this — framer included — is in any page's initial JS.
 *
 * Host contract: render it inside an element with `data-tm-viewport` that
 * scrolls (overflow: auto) and is a size container (container-type: size).
 * Responsive rules are container queries (@3xl: …), so the demo lays out
 * for the frame it sits in, not the browser window. In-demo links scroll
 * that frame, never the host page.
 */
import { useCallback, useEffect, useId, useMemo, useRef } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { PALETTE_VARS, type SectionId } from "./tokens";
import { DemoContext, type DemoContextValue } from "./shared";
import { Ribbon, SiteNav } from "./nav";
import { Hero, InfoStrip } from "./hero";
import { Story } from "./story";
import { Menu } from "./menu";
import { Reservations } from "./reservations";
import { Press } from "./press";
import { Visit } from "./visit";
import { DemoFooter } from "./footer";

export type DemoApi = {
  /** Scroll this demo's frame to a section and move focus to it. */
  goTo: (section: SectionId) => void;
};

export function TidemarkDemo({ onReady }: { onReady?: (api: DemoApi) => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const base = useMemo(() => `tm-${uid.replace(/[^a-zA-Z0-9]/g, "")}`, [uid]);
  const idFor = useCallback((key: string) => `${base}-${key}`, [base]);

  const go = useCallback((section: SectionId) => {
    const root = rootRef.current;
    if (!root) return;
    const viewport = root.closest<HTMLElement>("[data-tm-viewport]");
    const target = root.querySelector<HTMLElement>(`[data-tm-section="${section}"]`);
    if (!viewport || !target) return;
    const chrome = root.querySelector<HTMLElement>("[data-tm-sticky]")?.offsetHeight ?? 0;
    const top =
      section === "top"
        ? 0
        : target.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop - chrome;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewport.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
    target.focus({ preventScroll: true });
  }, []);

  const ctx = useMemo<DemoContextValue>(() => ({ idFor, go }), [idFor, go]);

  useEffect(() => {
    onReady?.({ goTo: go });
  }, [onReady, go]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <DemoContext value={ctx}>
          <div
            ref={rootRef}
            className="relative bg-(--tm-bg) font-sans text-(--tm-ink) [color-scheme:light] [--selection:rgb(20_52_86/0.18)]"
            style={PALETTE_VARS}
          >
            <div data-tm-sticky className="sticky top-0 z-30">
              <Ribbon />
              <SiteNav />
            </div>
            <Hero />
            <InfoStrip />
            <Story />
            <Menu />
            <Reservations />
            <Press />
            <Visit />
            <DemoFooter />
          </div>
        </DemoContext>
      </MotionConfig>
    </LazyMotion>
  );
}
