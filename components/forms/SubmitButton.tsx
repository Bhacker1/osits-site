"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight } from "../ui/icons";
import { buttonClasses, type ButtonVariant } from "../ui/LinkButton";
import { cx } from "../ui/cx";
import s from "./forms.module.css";

/**
 * The form's submit button (48px pill). While the action runs it reads
 * "Sending…" with a small spinner (a finite animation, motion-allowed only;
 * under reduced motion it is just the text), and a status message tells
 * screen-reader users. It stays enabled so focus is never lost; the form
 * itself ignores a second submit while one is pending.
 */
export function SubmitButton({
  children,
  pendingLabel = "Sending…",
  variant = "primary",
  icon,
  arrow = false,
  block = false,
  className,
}: {
  children: ReactNode;
  pendingLabel?: string;
  variant?: ButtonVariant;
  icon?: ReactNode;
  arrow?: boolean;
  block?: boolean;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <>
      <button
        type="submit"
        data-pending={pending ? "" : undefined}
        className={buttonClasses({ variant, size: "lg", block, className: cx(s.submit, className) })}
      >
        {pending ? (
          <span aria-hidden="true" className={s.spinner} />
        ) : icon ? (
          <span aria-hidden="true" className="inline-flex">
            {icon}
          </span>
        ) : null}
        <span>{pending ? pendingLabel : children}</span>
        {arrow && !pending ? <ArrowRight aria-hidden="true" strokeWidth={1.75} className="btn-arrow" /> : null}
      </button>
      <span role="status" className="sr-only">
        {pending ? pendingLabel : ""}
      </span>
    </>
  );
}
