import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { ArrowRight, ArrowUpRight } from "./icons";
import { cx } from "./cx";

/**
 * Button variants
 *   primary — the surface's primary: lamp pill on night, ink pill on day
 *   lamp    — lamp pill (primary CTA on night surfaces)
 *   ink     — ink pill (primary CTA on day surfaces)
 *   ghost   — 1px edge outline; adapts to night/day through semantic tokens
 *   port    — emergency (port-red fill, white text 5.52:1)
 * Green (starboard) is never a button colour.
 */
export type ButtonVariant = "primary" | "lamp" | "ink" | "ghost" | "port";
export type ButtonSize = "md" | "lg";

export function buttonClasses({
  variant = "primary",
  size = "md",
  block = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
} = {}): string {
  return cx("btn", `btn-${variant}`, size === "lg" && "btn-lg", block && "btn-block", className);
}

const EXTERNAL = /^https?:\/\//i;
const SCHEME = /^(tel|mailto|sms):/i;

export function isExternal(href: string): boolean {
  return EXTERNAL.test(href);
}

/**
 * Links to an #anchor ("#professional", "/pricing#after-launch") render a
 * plain <a>, not next/link. next/link cancels the browser's own fragment
 * navigation, so the scroll happened but the keyboard and screen-reader
 * starting point stayed on the link (same page) or fell back to <body>
 * (another page). A native fragment jump moves both to the target, with no
 * tabindex on the target (which would make every click inside it steal
 * focus). html's scroll-padding-top keeps the target clear of the header.
 * Cost: a cross-page #link is a normal page load instead of a client-side
 * one; every page is static, so that is a cached HTML response.
 */
function isFragmentLink(href: string): boolean {
  return href.includes("#");
}

type LinkButtonProps = {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Trailing arrow: → for internal links, ↗ for external ones. */
  arrow?: boolean;
  /** Leading icon (a lucide icon element); rendered aria-hidden. */
  icon?: ReactNode;
  /** Full width. */
  block?: boolean;
  /** Force external treatment (rel="noopener", ↗). Auto for http(s) URLs. */
  external?: boolean;
  /** Open in a new tab (adds a visually hidden "opens in a new tab"). */
  newTab?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children">;

/**
 * A link styled as a button. Internal hrefs use next/link; external URLs
 * render <a rel="noopener"> with ↗; tel:/mailto: and #anchor links render a
 * plain <a> (see isFragmentLink).
 */
export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  arrow = false,
  icon,
  block = false,
  external,
  newTab = false,
  className,
  children,
  ...rest
}: LinkButtonProps) {
  const ext = external ?? isExternal(href);
  const classes = buttonClasses({ variant, size, block, className });
  const content = (
    <>
      {icon ? <span aria-hidden="true" className="inline-flex">{icon}</span> : null}
      <span>{children}</span>
      {arrow ? (
        ext ? (
          <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="btn-arrow" />
        ) : (
          <ArrowRight aria-hidden="true" strokeWidth={1.75} className="btn-arrow" />
        )
      ) : null}
      {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </>
  );

  if (ext || SCHEME.test(href) || isFragmentLink(href)) {
    return (
      <a
        href={href}
        className={classes}
        {...(ext && { rel: "noopener" })}
        {...(newTab && { target: "_blank" })}
        {...rest}
      >
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {content}
    </Link>
  );
}

type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  icon?: ReactNode;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
  /** React 19: a plain prop, spread onto the <button> with the rest. */
  ref?: Ref<HTMLButtonElement>;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

/** A real <button> with the same styles (forms, dialog triggers). type defaults to "button". */
export function Button({
  variant = "primary",
  size = "md",
  block = false,
  icon,
  arrow = false,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses({ variant, size, block, className })} {...rest}>
      {icon ? <span aria-hidden="true" className="inline-flex">{icon}</span> : null}
      <span>{children}</span>
      {arrow ? <ArrowRight aria-hidden="true" strokeWidth={1.75} className="btn-arrow" /> : null}
    </button>
  );
}

type TextLinkProps = {
  href: string;
  /** Trailing → (internal "The full process →" style links). */
  arrow?: boolean;
  external?: boolean;
  newTab?: boolean;
  /** "link" = link colour + lit underline; "quiet" = inherits colour, underline on hover. */
  variant?: "link" | "quiet";
  /**
   * A link that stands on its own (not inside a sentence): at least 24px tall
   * (`link-standalone`), per the site's tap-target rule. Defaults to true for
   * `arrow` and external links; pass false for one that sits mid-sentence.
   */
  standalone?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children">;

/** Text link with the underline micro-interaction. External links get ↗. */
export function TextLink({
  href,
  arrow = false,
  external,
  newTab = false,
  variant = "link",
  standalone,
  className,
  children,
  ...rest
}: TextLinkProps) {
  const ext = external ?? isExternal(href);
  const classes = cx(
    variant === "quiet" ? "link-quiet" : "link",
    (standalone ?? (arrow || ext)) && "link-standalone",
    className,
  );
  const tail = ext ? (
    <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="link-icon" />
  ) : arrow ? (
    <ArrowRight aria-hidden="true" strokeWidth={1.75} className="link-icon" />
  ) : null;
  const content = (
    <>
      <span>{children}</span>
      {tail}
      {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </>
  );
  if (ext || SCHEME.test(href) || isFragmentLink(href)) {
    return (
      <a
        href={href}
        className={classes}
        {...(ext && { rel: "noopener" })}
        {...(newTab && { target: "_blank" })}
        {...rest}
      >
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {content}
    </Link>
  );
}
