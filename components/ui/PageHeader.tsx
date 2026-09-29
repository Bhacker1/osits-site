import type { ReactNode } from "react";
import { toneClass } from "./Section";
import { Label } from "./Typography";
import { cx } from "./cx";

type Props = {
  /** Chart label above the H1, e.g. "Pricing". */
  label?: ReactNode;
  /** The page's one <h1>. */
  title: ReactNode;
  lede?: ReactNode;
  /** night (abyss surface) or day (salt surface). */
  tone?: "night" | "day";
  /** id for the <h1> (default "page-title"). */
  titleId?: string;
  /** Extra content under the lede: CTAs, tags, a meta row. */
  children?: ReactNode;
  className?: string;
};

/**
 * Inner-page header (SPEC §3 graft): label, H1 (display-l), lede, optional
 * children, and a static horizon rule along the bottom edge that ends in a
 * beacon — lamp on night, ink on day. No motion.
 */
export function PageHeader({ label, title, lede, tone = "night", titleId = "page-title", children, className }: Props) {
  return (
    <header className={cx("page-header", toneClass(tone === "night" ? "abyss" : "day"), className)}>
      <div className="container-site relative">
        <div className="pt-[clamp(3rem,2.3333rem+2.963vw,5rem)] pb-[clamp(2.5rem,2rem+2.2222vw,4rem)]">
          {label ? <Label className="mb-4">{label}</Label> : null}
          <h1 id={titleId} className="text-display-l font-semibold text-fg max-w-[18em]">
            {title}
          </h1>
          {lede ? <p className="lede mt-5">{lede}</p> : null}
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
