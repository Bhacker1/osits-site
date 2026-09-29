import type { InputHTMLAttributes, ReactNode } from "react";
import { CircleAlert } from "../ui/icons";
import { cx } from "../ui/cx";
import s from "./forms.module.css";

/**
 * Field anatomy (concept-A §6.7): a visible <label> with "(required)" or
 * "(optional)" written out, a hint, an error, then a 48px control with 16px
 * text. Hint and error are wired with aria-describedby (error first, so it is
 * heard first), and aria-invalid marks the control. No placeholders.
 *
 * These render no hooks, so they work in both Server and Client Components;
 * the forms that use them are client islands.
 */

export function describedBy(...ids: Array<string | false | null | undefined>): string | undefined {
  const value = ids.filter(Boolean).join(" ");
  return value || undefined;
}

/**
 * "(required)" / "(optional)" in words, never an asterisk. "(required)" is
 * hidden from screen readers because the control's `required` attribute
 * already announces it; "(optional)" is read out.
 */
export function Need({ required = false }: { required?: boolean }) {
  return (
    <span className={s.need} aria-hidden={required ? true : undefined}>
      {required ? "(required)" : "(optional)"}
    </span>
  );
}

export function FieldHint({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className={s.hint}>
      {children}
    </p>
  );
}

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className={s.error}>
      <CircleAlert aria-hidden="true" strokeWidth={1.75} className={s.errorIcon} />
      <span>
        <span className="sr-only">Error: </span>
        {children}
      </span>
    </p>
  );
}

type FieldProps = {
  id: string;
  name: string;
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string | null;
  /** "medium" caps the width for short answers (phone numbers). */
  width?: "full" | "medium";
  /** Rendered under the control (e.g. an email suggestion). */
  after?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "name" | "required" | "className" | "children">;

export function Field({
  id,
  name,
  label,
  required = false,
  hint,
  error,
  width = "full",
  after,
  type = "text",
  ...rest
}: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={s.field} data-field={name}>
      <label htmlFor={id} className={s.label}>
        {label} <Need required={required} />
      </label>
      {hint ? <FieldHint id={hintId!}>{hint}</FieldHint> : null}
      {error ? <FieldError id={errorId!}>{error}</FieldError> : null}
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(errorId, hintId)}
        className={cx(s.control, width === "medium" && s.medium)}
        {...rest}
      />
      {after}
    </div>
  );
}
