import { ArrowRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export function Eyebrow({
  n,
  children,
  className = "",
}: {
  n?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex items-baseline gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] ${className}`}
    >
      {n && (
        <span className="tabular-nums text-brand-700">{n}</span>
      )}
      <span aria-hidden className="h-px w-6 bg-ink-300" />
      <span className="text-ink-500">{children}</span>
    </div>
  );
}

export function SectionHeading({
  n,
  eyebrow,
  title,
  lede,
  align = "left",
}: {
  n?: string;
  eyebrow: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  align?: "left" | "center";
}) {
  const center = align === "center";
  return (
    <div className={`max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      <Eyebrow n={n} className={center ? "justify-center" : ""}>
        {eyebrow}
      </Eyebrow>
      <h2 className="font-display text-display-2 mt-4 text-ink-900">{title}</h2>
      {lede ? (
        <p className="mt-4 text-[15px] leading-[1.6] text-ink-700 sm:text-[16px]">{lede}</p>
      ) : null}
    </div>
  );
}

type ButtonProps = ComponentProps<"a"> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const base =
    "btn-press inline-flex items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap";
  const sizes = {
    sm: "px-3 py-1.5 text-[13px]",
    md: "px-3.5 py-2 text-[13.5px]",
    lg: "px-4 py-2.5 text-[14.5px]",
  } as const;
  const variants = {
    primary:
      "bg-ink-900 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(13,16,25,0.10)] hover:bg-ink-800",
    secondary:
      "bg-white text-ink-800 btn-ring hover:bg-ink-50",
    ghost:
      "text-ink-700 hover:text-ink-900 hover:bg-ink-100/70",
  } as const;
  return (
    <a className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </a>
  );
}

export function ArrowLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={`group inline-flex items-center gap-1 text-[13px] font-medium text-ink-800 transition-colors hover:text-brand-700 ${className}`}
    >
      {children}
      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
    </a>
  );
}

export function Pill({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-medium text-ink-700 hairline ${className}`}
    >
      {children}
    </span>
  );
}

export function MonoLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-500 ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * LogoMark — OSITS horizon mark.
 *
 *   ○────●
 *
 * Composition reads as: a circle (the "O" of Old Saybrook) bisected by
 * a horizontal line (the shoreline horizon) with a filled beacon
 * extending past the right edge (the Lynde Point lighthouse beam).
 * Square viewBox so it scales identically from favicon to billboard.
 */
export function LogoMark({
  className = "",
  strokeWidth = 2.2,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 36 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Old Saybrook IT Solutions"
      className={className}
    >
      {/* The O — outer circle */}
      <circle cx="11" cy="12" r="8.5" />
      {/* Horizon line — extends past the right edge of the circle */}
      <line x1="11" y1="12" x2="32" y2="12" />
      {/* Beacon — filled dot at the right terminus */}
      <circle cx="32" cy="12" r="2.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function StatusDot({ className = "", color = "emerald" }: { className?: string; color?: "emerald" | "blue" | "amber" }) {
  const ring = {
    emerald: "bg-emerald-500",
    blue: "bg-brand-500",
    amber: "bg-amber-500",
  }[color];
  return (
    <span className={`relative inline-flex h-1.5 w-1.5 ${className}`}>
      <span className={`absolute inline-flex h-full w-full rounded-full ${ring} opacity-60`} style={{ animation: "var(--animate-pulse-dot)" }} />
      <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${ring}`} />
    </span>
  );
}
