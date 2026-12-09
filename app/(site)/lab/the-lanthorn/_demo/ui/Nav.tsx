"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/components/ui/cx";
import { INN, NAV_LINKS, type SectionId } from "../tokens";
import { useDemo } from "../state";
import s from "../lanthorn.module.css";

/** A link that scrolls the demo's own frame (never the host page). */
export function SectionLink({ to, className, children }: { to: SectionId; className?: string; children: ReactNode }) {
  const { go, idFor } = useDemo();
  return (
    <a
      href={`#${idFor(to)}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        go(to);
      }}
    >
      {children}
    </a>
  );
}

/**
 * The inn's navigation: clear over the 3D tour (on a scrim), solid paper
 * once the tour has scrolled past.
 */
export function Nav() {
  const ref = useRef<HTMLElement>(null);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const nav = ref.current;
    const root = nav?.closest<HTMLElement>("[data-ln-root]");
    const viewport = root?.closest<HTMLElement>("[data-lab-viewport]");
    if (!nav || !root || !viewport) return;
    const tour = root.querySelector<HTMLElement>("[data-ln-tour]");
    const update = () => {
      if (!tour) return;
      const end = tour.offsetTop + tour.offsetHeight - nav.offsetHeight;
      setSolid(viewport.scrollTop >= end - 1);
    };
    update();
    viewport.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(viewport);
    return () => {
      viewport.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  return (
    <header ref={ref} data-ln-nav className={cx(s.nav, solid && s.navSolid)}>
      <SectionLink to="top" className={s.wordmark}>
        {INN.wordmark}
      </SectionLink>
      <nav aria-label="The Lanthorn" className={s.navLinks}>
        <ul role="list">
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <SectionLink to={l.id} className={s.navLink}>
                {l.label}
              </SectionLink>
            </li>
          ))}
        </ul>
      </nav>
      <SectionLink to="book" className={s.navBook}>
        Book<span className={s.hideNarrow}>{"\u00a0"}a stay</span>
      </SectionLink>
    </header>
  );
}
