"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "../ui/cx";
import { SuccessCheck } from "./SuccessCheck";
import s from "./forms.module.css";

/**
 * Replaces a form once it has been sent. The heading takes focus (so screen
 * readers read it and keyboard users continue from here) and the panel is a
 * polite live region. The check draws itself once, in CSS.
 */
export function SuccessPanel({
  title,
  children,
  headingLevel = "h2",
  className,
}: {
  title: ReactNode;
  children?: ReactNode;
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const Heading = headingLevel;
  return (
    <div className={cx(s.success, className)} aria-live="polite">
      <SuccessCheck />
      <Heading ref={heading} tabIndex={-1} className={cx(s.successHeading, "mt-6 text-h3 font-semibold text-fg")}>
        {title}
      </Heading>
      {children ? <div className="mt-3 flex max-w-[34em] flex-col gap-3 text-body-l text-fg-muted">{children}</div> : null}
    </div>
  );
}
