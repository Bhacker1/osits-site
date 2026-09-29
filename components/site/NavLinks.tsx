"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { currentState, type NavItem } from "./nav-match";

/** Desktop nav list. The only reason it is a client island: aria-current. */
export function NavLinks({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  return (
    <ul className="nav-links">
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="nav-link" aria-current={currentState(pathname, item)}>
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
