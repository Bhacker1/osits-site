"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandName, useSim, useSimInfo } from "../../_kit/store";
import type { State } from "../state";
import { Glyph } from "./art";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/share", label: "Farm share" },
  { href: "/farm", label: "The farm" },
  { href: "/visit", label: "Visit" },
];

export function Header() {
  const { base } = useSimInfo();
  const pathname = usePathname();
  const [data] = useSim<State>();
  const count = data.cart.reduce((n, l) => n + l.qty, 0);
  const cartHref = `${base}/cart`;

  return (
    <header className="sh-header">
      <p className="sh-topline">
        <span className="sh-wrap">
          Order by 8 pm. We pull your oysters at the next morning&rsquo;s low tide.
        </span>
      </p>
      <div className="sh-wrap sh-header-row">
        <Link href={base} className="sh-brand">
          <Glyph className="sh-brand-glyph" />
          <span className="sh-brand-name">
            <BrandName />
          </span>
        </Link>
        <nav className="sh-nav" aria-label="Main">
          <ul>
            {NAV.map((item) => {
              const href = `${base}${item.href}`;
              const current = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={item.href}>
                  <Link href={href} aria-current={current ? "page" : undefined}>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <Link
          href={cartHref}
          className="sh-cartlink"
          aria-current={pathname === cartHref ? "page" : undefined}
          aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart, empty"}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true" focusable="false">
            <path d="M4 8h16l-1.4 11.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8Z" />
            <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
          </svg>
          <span>Cart</span>
          <span className="sh-cartcount" data-empty={count === 0 ? "" : undefined}>
            {count}
          </span>
        </Link>
      </div>
    </header>
  );
}
