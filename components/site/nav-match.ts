import type { ServiceIconName } from "./ServiceGlyph";

/** id of the footer <nav>: the no-JS target of the mobile Menu control. */
export const FOOTER_NAV_ID = "footer-nav";

export type NavItem = {
  href: string;
  label: string;
  /** Extra path prefixes that belong to this section (e.g. /ads under Services). */
  match?: readonly string[];
};

/** One row of the Services menu (built on the server from content/services.ts). */
export type MenuService = { href: string; name: string; note: string; icon: ServiceIconName };

/** A header entry: a plain link, or (with `services`) the Services menu. */
export type NavEntry = NavItem & { services?: readonly MenuService[] };

/**
 * aria-current for a nav link: "page" on the exact page, "true" inside the
 * section (e.g. /work/leadforge under Work), otherwise undefined.
 */
export function currentState(pathname: string | null, item: NavItem): "page" | "true" | undefined {
  if (!pathname) return undefined;
  if (item.href && pathname === item.href) return "page";
  const prefixes = [...(item.href ? [item.href] : []), ...(item.match ?? [])];
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ? "true" : undefined;
}

/** A link with a #fragment is a plain <a> (components/README.md §3 rule 10). */
export function isFragmentHref(href: string): boolean {
  return href.includes("#");
}
