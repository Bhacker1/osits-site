"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "@/components/ui/icons";
import { BrandName, useSimInfo } from "../../_kit/store";
import { Mark } from "./art";

const NAV = [
  { href: "/wall", label: "The wall" },
  { href: "/classes", label: "Classes" },
  { href: "/passes", label: "Passes" },
  { href: "/visit", label: "Visit" },
];

export function SiteHeader() {
  const { base } = useSimInfo();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the menu after a navigation.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = (href: string) => (pathname === `${base}${href}` ? "page" : undefined);

  return (
    <header className="st-header" data-open={open || undefined}>
      <div className="st-header-bar st-wrap">
        <Link href={base} className="st-brand">
          <span className="st-brand-mark">
            <Mark size={26} />
          </span>
          <span className="st-brand-name">
            <BrandName />
          </span>
        </Link>
        <button
          type="button"
          className="st-menu-btn"
          aria-expanded={open}
          aria-controls="st-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden="true" strokeWidth={2} /> : <Menu aria-hidden="true" strokeWidth={2} />}
          <span>Menu</span>
        </button>
        <nav id="st-nav" className="st-nav" aria-label="Main">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={`${base}${item.href}`} aria-current={current(item.href)}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={`${base}/first-visit`} className="st-nav-cta" aria-current={current("/first-visit")}>
                First visit
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
