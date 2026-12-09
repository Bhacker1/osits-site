import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "./icons";
import { toneClass } from "./Section";
import { Eyebrow } from "./Typography";
import { cx } from "./cx";

export type PageCrumb = { name: string; href: string };

type Props = {
  /** The eyebrow above the H1, e.g. "Pricing". */
  label?: ReactNode;
  /** The page's one <h1>. */
  title: ReactNode;
  lede?: ReactNode;
  /** id for the <h1> (default "page-title"). */
  titleId?: string;
  /**
   * The pages above this one, e.g. [{ name: "Work", href: "/work" }]. "Home"
   * is prepended and the page itself appended (as `crumbName`), so the trail
   * always reads Home › … › This page. Omit for a top-level page.
   */
  crumbs?: readonly PageCrumb[];
  /** This page's name in the trail. Required with `crumbs`. */
  crumbName?: string;
  /** Extra content under the lede: CTAs, tags, a meta row. */
  children?: ReactNode;
  className?: string;
};

/**
 * The header of every inner page: one night band (abyss) with ambient light
 * behind it, an optional breadcrumb trail, the eyebrow, the H1 (display-l),
 * the lede and optional children, closed by the static horizon rule that
 * ends in a beacon. It slides up under the floating site header, so its
 * light reaches the top of the window (globals.css → .page-header). No
 * motion, and nothing in it is ever revealed on scroll.
 */
export function PageHeader({ label, title, lede, titleId = "page-title", crumbs, crumbName, children, className }: Props) {
  return (
    <header className={cx("page-header", toneClass("abyss"), className)}>
      <div className="ambient" aria-hidden="true" />
      <div className="container-site relative">
        <div className="page-header-inner">
          {crumbs && crumbName ? (
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol role="list" className="crumbs">
                {[{ name: "Home", href: "/" }, ...crumbs].map((c) => (
                  <li key={c.href} className="inline-flex items-center gap-2">
                    <Link href={c.href}>{c.name}</Link>
                    <ChevronRight aria-hidden="true" strokeWidth={1.75} />
                  </li>
                ))}
                <li>
                  <span aria-current="page">{crumbName}</span>
                </li>
              </ol>
            </nav>
          ) : null}
          {label ? <Eyebrow className="mb-5">{label}</Eyebrow> : null}
          <h1 id={titleId} className="text-display-l font-semibold text-fg max-w-[16em]">
            {title}
          </h1>
          {lede ? <p className="lede mt-6">{lede}</p> : null}
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
        <div className="page-header-horizon" aria-hidden="true">
          <span className="page-header-rule" />
          <span className="page-header-beacon" />
        </div>
      </div>
    </header>
  );
}
