"use client";

import type { MouseEvent, ReactNode, Ref } from "react";
import { brand } from "../../content/brand";
import { EmailText } from "../ui/EmailText";
import { CircleAlert } from "../ui/icons";
import s from "./forms.module.css";

export type SummaryItem = { targetId: string; message: string };

const CONTACTS = new RegExp(
  `(${[brand.email, brand.phone.display].map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
);

/**
 * Turn the email address and phone number inside a message into real links.
 * `mailtoHref` replaces the plain mailto: (the lead forms pass one that
 * already holds what the visitor typed, see ./mailto.ts).
 */
function withContactLinks(text: string, mailtoHref = `mailto:${brand.email}`): ReactNode[] {
  return text.split(CONTACTS).map((part, i) => {
    if (part === brand.email) {
      return (
        <a key={i} href={mailtoHref} className={s.summaryLink}>
          <EmailText email={part} />
        </a>
      );
    }
    if (part === brand.phone.display) {
      return (
        <a key={i} href={`tel:${brand.phone.tel}`} className={s.summaryLink}>
          {part}
        </a>
      );
    }
    return part;
  });
}

/** Move focus to the field (not just the scroll position), with its label in view. */
function focusTarget(event: MouseEvent<HTMLAnchorElement>) {
  const target = document.getElementById(event.currentTarget.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  (target.closest<HTMLElement>("[data-field]") ?? target).scrollIntoView({ block: "start" });
  target.focus({ preventScroll: true });
}

/**
 * Error summary at the top of a form (role="alert"). With JS it receives
 * focus after a failed submit; after a plain HTML post it is autofocused by
 * the browser. Each problem links to its field.
 */
export function ErrorSummary({
  items,
  formError,
  mailtoHref,
  headingLevel = "h2",
  summaryRef,
  children,
}: {
  items: SummaryItem[];
  formError?: string | null;
  /** The href for the email address in `formError` (default: a plain mailto:). */
  mailtoHref?: string;
  headingLevel?: "h2" | "h3";
  summaryRef?: Ref<HTMLDivElement>;
  /** Extra actions under a send failure (e.g. a Call button on the emergency form). */
  children?: ReactNode;
}) {
  const Heading = headingLevel;
  const n = items.length;
  const title =
    n === 0
      ? "That didn’t send."
      : n === 1
        ? "One thing to fix before this can send:"
        : `${n} things to fix before this can send:`;

  return (
    // autoFocus is only emitted in server HTML (React ignores it on a div in
    // the browser), which is exactly the no-JS case; with JS, the form moves
    // focus here itself.
    <div ref={summaryRef} role="alert" tabIndex={-1} autoFocus className={s.summary}>
      <Heading className={s.summaryTitle}>
        <CircleAlert aria-hidden="true" strokeWidth={1.75} />
        <span>{title}</span>
      </Heading>
      {n > 0 ? (
        <ul className={s.summaryList}>
          {items.map((item) => (
            <li key={item.targetId}>
              <a href={`#${item.targetId}`} onClick={focusTarget} className={s.summaryLink}>
                {item.message}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {formError ? <p className={s.summaryText}>{withContactLinks(formError, mailtoHref)}</p> : null}
      {children ? <div className={s.summaryExtra}>{children}</div> : null}
    </div>
  );
}
