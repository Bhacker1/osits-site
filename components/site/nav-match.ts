/** id of the footer <nav>: the no-JS target of the mobile Menu control. */
export const FOOTER_NAV_ID = "footer-nav";

export type NavItem = {
  href: string;
  label: string;
  /** Extra path prefixes that belong to this section (e.g. /lab under Work). */
  match?: readonly string[];
};

/**
 * aria-current for a nav link: "page" on the exact page, "true" inside the
 * section (e.g. /work/leadforge under Work), otherwise undefined.
 */
export function currentState(pathname: string | null, item: NavItem): "page" | "true" | undefined {
  if (!pathname) return undefined;
  if (pathname === item.href) return "page";
  const prefixes = [item.href, ...(item.match ?? [])];
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ? "true" : undefined;
}
