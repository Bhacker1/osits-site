"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandName, useSimInfo } from "../../_kit/store";
import { Mark } from "./glyphs";

const LINKS = [
  { href: "/prices", label: "Prices" },
  { href: "/route", label: "Route" },
  { href: "/about", label: "About" },
];

export function Header() {
  const { base } = useSimInfo();
  const pathname = usePathname();
  const requestHref = `${base}/request`;
  return (
    <header className="bb-header">
      <div className="bb-wrap bb-header-in">
        <Link href={base} className="bb-brand" aria-current={pathname === base ? "page" : undefined}>
          <Mark />
          <span className="bb-brand-name">
            <BrandName />
          </span>
        </Link>
        <nav className="bb-nav" aria-label="Main">
          <ul>
            {LINKS.map((link) => {
              const href = `${base}${link.href}`;
              return (
                <li key={link.href}>
                  <Link href={href} className="bb-nav-link" aria-current={pathname === href ? "page" : undefined}>
                    {link.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href={requestHref}
                className="bb-nav-cta"
                aria-current={pathname === requestHref ? "page" : undefined}
              >
                Request
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
