"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BrandName, useSimInfo } from "./store";
import type { OwnerNavItem } from "./types";

/**
 * The owner's side of every simulation: one plain, quiet back office, the
 * same for each business (as a real one would be), tinted with the
 * business's accent. Class names for what goes inside are in kit.css and
 * listed in the kit README.
 */
export function OwnerShell({
  nav,
  glyph,
  children,
}: {
  nav: OwnerNavItem[];
  /** The business's small mark (an inline SVG), shown beside its name. */
  glyph?: ReactNode;
  children: ReactNode;
}) {
  const sim = useSimInfo();
  const pathname = usePathname();
  return (
    <div className="simk-owner">
      <header className="simk-owner-side">
        <p className="simk-owner-brand">
          {glyph ? <span className="simk-owner-glyph">{glyph}</span> : null}
          <span>
            <strong>
              <BrandName />
            </strong>
            <small>Owner&rsquo;s side</small>
          </span>
        </p>
        <nav className="simk-owner-nav" aria-label="Owner's side">
          {nav.map((item) => {
            const href = `${sim.base}${item.href}`;
            return (
              <Link key={item.href} href={href} aria-current={pathname === href ? "page" : undefined}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <p className="simk-owner-foot">
          The names and numbers here are sample data, plus whatever you did on the customer side.
        </p>
      </header>
      <main id="main" className="simk-owner-main">
        {children}
      </main>
    </div>
  );
}

/** A page of the owner's side: title, one line of what it is for, then the content. */
export function OwnerPage({
  title,
  lede,
  actions,
  children,
}: {
  title: string;
  lede?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <div className="simk-owner-head">
        <div>
          <h1>{title}</h1>
          {lede ? <p>{lede}</p> : null}
        </div>
        {actions ? <div className="simk-owner-actions">{actions}</div> : null}
      </div>
      {children}
    </>
  );
}

/** A number with its label. `note` is one short line under it. */
export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="simk-card simk-stat">
      <p className="simk-stat-label">{label}</p>
      <p className="simk-stat-value">{value}</p>
      {note ? <p className="simk-stat-note">{note}</p> : null}
    </div>
  );
}

/** A status chip. new = just arrived, ok = done/good, warn = needs attention, muted = closed/off. */
export function Pill({ tone = "muted", children }: { tone?: "new" | "ok" | "warn" | "muted"; children: ReactNode }) {
  return (
    <span className="simk-pill" data-tone={tone}>
      {children}
    </span>
  );
}

/** An on/off switch with a visible label. */
export function Switch({
  checked,
  onChange,
  label,
  describedBy,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  /** The id of the thing this switch belongs to, when a page repeats one label on many rows. */
  describedBy?: string;
}) {
  return (
    <label className="simk-switch">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="simk-switch-track" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
