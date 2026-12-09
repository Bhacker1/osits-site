"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Lockup } from "../brand/Lockup";
import { EmailText } from "../ui/EmailText";
import { ArrowRight, LifeBuoy, Mail, Menu, Phone, X } from "../ui/icons";
import { LinkButton } from "../ui/LinkButton";
import { useHydrated } from "../ui/use-hydrated";
import { ServiceGlyph } from "./ServiceGlyph";
import { currentState, isFragmentHref, type NavEntry } from "./nav-match";

type Props = {
  /** The header's entries: plain links, and Services with its list. */
  items: readonly NavEntry[];
  phone: { display: string; tel: string };
  email: string;
  ctaHref: string;
  ctaLabel: string;
  emergencyHref: string;
  /** Where the Menu control points before JS runs (the footer's nav). */
  fallbackHref: string;
};

/**
 * Mobile navigation: a native modal <dialog> sheet.
 * - The header's plain links as large rows, then what the studio sells
 *   (Services) as its own labelled list, then the ways to reach it.
 * - Menu button 44px, aria-expanded + aria-controls.
 * - Opens with showModal(): focus goes to the first link, the page is inert
 *   and scroll-locked (CSS), Esc and a backdrop click close it, focus returns
 *   to the Menu button, and it closes on every route change.
 * - Without JS the control is a plain link to the footer navigation.
 * - Below 360px the word "Menu" is visually hidden (still its name), so the
 *   header row fits a 320px screen without scrolling sideways.
 */
export function MobileMenu({ items, phone, email, ctaHref, ctaLabel, emergencyHref, fallbackHref }: Props) {
  const links = items.filter((item) => !item.services);
  // The emergency line has its own row at the foot of the sheet.
  const services = items.flatMap((item) => item.services ?? []).filter((s) => s.href !== emergencyHref);
  const servicesId = useId();
  const uid = useId();
  const dialogId = `menu-${uid}`;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const pointerDownOnBackdrop = useRef(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const hydrated = useHydrated();

  const show = () => {
    const d = dialogRef.current;
    if (!d || d.open) return;
    d.showModal();
    firstLinkRef.current?.focus();
    setOpen(true);
  };
  const close = useCallback(() => dialogRef.current?.close(), []);

  // Close whenever the route changes (back/forward, or a link inside).
  useEffect(() => {
    close();
  }, [pathname, close]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClose = () => {
      setOpen(false);
      triggerRef.current?.focus();
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  return (
    <>
      {hydrated ? (
        <button
          ref={triggerRef}
          type="button"
          className="icon-btn"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={dialogId}
          onClick={show}
        >
          <Menu aria-hidden="true" strokeWidth={1.75} />
          <span className="max-[360px]:sr-only">Menu</span>
        </button>
      ) : (
        <a href={fallbackHref} className="icon-btn">
          <Menu aria-hidden="true" strokeWidth={1.75} />
          <span className="max-[360px]:sr-only">Menu</span>
        </a>
      )}

      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-label="Menu"
        className="menu-sheet night"
        onPointerDown={(e) => {
          pointerDownOnBackdrop.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && pointerDownOnBackdrop.current) close();
          pointerDownOnBackdrop.current = false;
        }}
      >
        <div className="menu-panel">
          <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between gap-4 border-b border-hairline-night px-gutter">
            <Lockup variant="compact" />
            <button type="button" className="icon-btn" onClick={close}>
              <X aria-hidden="true" strokeWidth={1.75} />
              <span>Close</span>
            </button>
          </div>

          <nav aria-label="Main" className="px-gutter pt-2">
            <ul>
              {links.map((item, i) => (
                <li key={item.href}>
                  <Link
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={item.href}
                    className="menu-link"
                    aria-current={currentState(pathname, item)}
                    onClick={close}
                  >
                    {item.label}
                    <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-5 text-fg-subtle" />
                  </Link>
                </li>
              ))}
            </ul>

            {services.length > 0 ? (
              <>
                <h2 id={servicesId} className="label pt-7 text-fg-subtle">
                  Services
                </h2>
                <ul role="list" aria-labelledby={servicesId} className="mt-2">
                  {services.map((s) => {
                    const body = (
                      <>
                        <ServiceGlyph icon={s.icon} />
                        <span>
                          <strong>{s.name}</strong>
                          <small>{s.note}</small>
                        </span>
                      </>
                    );
                    return (
                      <li key={s.href}>
                        {isFragmentHref(s.href) ? (
                          <a href={s.href} className="menu-sub" onClick={close}>
                            {body}
                          </a>
                        ) : (
                          <Link href={s.href} className="menu-sub" aria-current={pathname === s.href ? "page" : undefined} onClick={close}>
                            {body}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}
          </nav>

          <div className="mt-auto flex flex-col gap-6 px-gutter pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8">
            <LinkButton href={ctaHref} variant="lamp" size="lg" block arrow onClick={close}>
              {ctaLabel}
            </LinkButton>
            <ul className="flex flex-col gap-1 text-fg">
              <li>
                <a href={`tel:${phone.tel}`} className="link-quiet inline-flex min-h-11 items-center gap-2.5 tabular-nums">
                  <Phone aria-hidden="true" strokeWidth={1.75} className="size-[1.125rem] shrink-0 text-fg-muted" />
                  {phone.display}
                </a>
              </li>
              <li>
                <a href={`mailto:${email}`} className="link-quiet inline-flex min-h-11 items-center gap-2.5 [overflow-wrap:anywhere]">
                  <Mail aria-hidden="true" strokeWidth={1.75} className="size-[1.125rem] shrink-0 text-fg-muted" />
                  <EmailText email={email} />
                </a>
              </li>
              <li>
                <Link
                  href={emergencyHref}
                  className="link-quiet inline-flex min-h-11 items-center gap-2.5 text-stop"
                  onClick={close}
                >
                  <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="size-[1.125rem]" />
                  Website emergency
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </dialog>
    </>
  );
}
