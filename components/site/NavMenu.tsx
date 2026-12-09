"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowRight, ChevronDown } from "../ui/icons";
import { ServiceGlyph } from "./ServiceGlyph";
import { currentState, isFragmentHref, type MenuService, type NavEntry } from "./nav-match";

/** next/link, or a plain <a> for #fragment links (so the browser moves focus to the target). */
function NavAnchor({
  href,
  className,
  current,
  onClick,
  children,
}: {
  href: string;
  className: string;
  current?: "page" | "true";
  onClick?: () => void;
  children: ReactNode;
}) {
  return isFragmentHref(href) ? (
    <a href={href} className={className} aria-current={current} onClick={onClick}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className} aria-current={current} onClick={onClick}>
      {children}
    </Link>
  );
}

/**
 * The Services menu: a disclosure (a button that shows a panel of links),
 * not an ARIA menu, so Tab walks its links like any others.
 * - Opens on click, on Enter/Space, and on mouse hover (never on touch).
 * - Closes on Escape (focus returns to the button), on a click outside, when
 *   focus leaves it, on a link click, and whenever the route changes: it is
 *   open only for the path it was opened on.
 * - Without JavaScript, CSS opens it on hover and focus (globals.css).
 */
function ServicesMenu({ entry, foot }: { entry: NavEntry; foot: { href: string; label: string; lead: string } }) {
  const pathname = usePathname();
  const panelId = useId();
  const groupRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const openedByHover = useRef(false);
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn !== null && openOn === pathname;
  const services: readonly MenuService[] = entry.services ?? [];

  const show = (hover: boolean) => {
    window.clearTimeout(closeTimer.current);
    openedByHover.current = hover;
    setOpenOn(pathname);
  };
  const hide = () => {
    window.clearTimeout(closeTimer.current);
    setOpenOn(null);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: globalThis.PointerEvent) => {
      if (!groupRef.current?.contains(e.target as Node)) setOpenOn(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      hide();
      buttonRef.current?.focus();
    }
  };
  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType === "mouse") show(true);
  };
  const onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenOn(null), 160);
  };

  return (
    <li
      ref={groupRef}
      className="nav-group"
      data-open={open}
      onKeyDown={onKeyDown}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="nav-link"
        aria-expanded={open}
        aria-controls={panelId}
        data-current={currentState(pathname, entry) ? "" : undefined}
        onClick={() => {
          // A click right after the pointer opened it keeps it open.
          if (open && !openedByHover.current) hide();
          else show(false);
        }}
      >
        {entry.label}
        <ChevronDown aria-hidden="true" strokeWidth={2} />
      </button>

      <div id={panelId} className="nav-panel">
        <ul role="list" className="nav-panel-grid">
          {services.map((s) => (
            <li key={s.href}>
              <NavAnchor
                href={s.href}
                className="nav-panel-item"
                current={pathname === s.href ? "page" : undefined}
                onClick={hide}
              >
                <ServiceGlyph icon={s.icon} />
                <span>
                  <strong>{s.name}</strong>
                  <span>{s.note}</span>
                </span>
              </NavAnchor>
            </li>
          ))}
        </ul>
        <p className="nav-panel-foot">
          <span>{foot.lead}</span>
          <Link href={foot.href} className="link inline-flex min-h-8 items-center gap-1.5 font-semibold" onClick={hide}>
            {foot.label}
            <ArrowRight aria-hidden="true" strokeWidth={1.75} className="size-4" />
          </Link>
        </p>
      </div>
    </li>
  );
}

/**
 * Desktop navigation. A client island for two things only: aria-current on
 * the link for the page you are on, and the Services menu's open state.
 */
export function NavMenu({
  items,
  foot,
}: {
  items: readonly NavEntry[];
  foot: { href: string; label: string; lead: string };
}) {
  const pathname = usePathname();
  return (
    <ul role="list" className="nav-links">
      {items.map((item) =>
        item.services ? (
          <ServicesMenu key={item.label} entry={item} foot={foot} />
        ) : (
          <li key={item.href}>
            <Link href={item.href} className="nav-link" aria-current={currentState(pathname, item)}>
              {item.label}
            </Link>
          </li>
        ),
      )}
    </ul>
  );
}
