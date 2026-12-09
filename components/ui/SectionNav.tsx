"use client";

import { useEffect, useState } from "react";

export type SectionNavItem = { id: string; label: string };

/**
 * "On this page" for a long page: a floating row of anchor chips that
 * straddles the bottom edge of the PageHeader and then sticks under the site
 * header. Place it directly after <PageHeader>; each `id` must be the id of
 * a section on the page.
 *
 * The links are plain #fragment anchors, so they work before (and without)
 * JavaScript and the browser moves focus to the section. The script only
 * marks the section being read (aria-current), using an IntersectionObserver
 * on the sections: no scroll listener.
 *
 * A client island: import it from this file, not from the ui barrel.
 */
export function SectionNav({ items, label = "On this page" }: { items: readonly SectionNavItem[]; label?: string }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const targets = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0 || !("IntersectionObserver" in window)) return;
    const visible = new Set<string>();
    // A section counts once it crosses a band just under the two floating bars.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = items.find((item) => visible.has(item.id));
        setCurrent(first ? first.id : null);
      },
      { rootMargin: "-28% 0px -62% 0px" },
    );
    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label={label} className="section-nav night">
      <ul role="list" className="section-nav-bar">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="section-nav-link" aria-current={current === item.id ? "true" : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
