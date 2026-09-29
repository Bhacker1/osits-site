"use client";

import { useEffect, useRef, useState, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cx } from "../ui/cx";
import { FieldError, FieldHint, Need, describedBy } from "./Field";
import s from "./forms.module.css";

const count = (n: number) => n.toLocaleString("en-US");

/**
 * Screen-reader messages change only when a threshold is crossed, so the
 * polite live region speaks at most three times (not on every keystroke).
 */
function announcement(length: number, max: number, from: number): string {
  const left = max - length;
  if (left <= 0) return `That’s the ${count(max)}-character limit.`;
  if (left <= 100) return "100 characters or fewer left.";
  if (length >= from) return `${count(max - from)} characters or fewer left.`;
  return "";
}

type Props = {
  id: string;
  name: string;
  label: ReactNode;
  maxLength: number;
  /** Show the counter from this many characters (default: 80% of the cap, 1,200 of 1,500). */
  counterFrom?: number;
  required?: boolean;
  hint?: ReactNode;
  error?: string | null;
  defaultValue?: string;
} & Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "id" | "name" | "required" | "maxLength" | "defaultValue" | "className" | "children"
>;

/**
 * Textarea with a live counter that appears near the cap. The visible count
 * updates as you type; the announcement only fires at thresholds.
 */
export function TextAreaField({
  id,
  name,
  label,
  maxLength,
  counterFrom = Math.round(maxLength * 0.8),
  required = false,
  hint,
  error,
  defaultValue,
  rows = 6,
  onInput,
  ...rest
}: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [length, setLength] = useState(() => (defaultValue ?? "").length);

  // React resets uncontrolled forms after an action; re-read the length then.
  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    const sync = () => requestAnimationFrame(() => setLength(ref.current?.value.length ?? 0));
    form.addEventListener("reset", sync);
    return () => form.removeEventListener("reset", sync);
  }, []);

  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const left = Math.max(0, maxLength - length);

  return (
    <div className={s.field} data-field={name}>
      <label htmlFor={id} className={s.label}>
        {label} <Need required={required} />
      </label>
      {hint ? <FieldHint id={hintId!}>{hint}</FieldHint> : null}
      {error ? <FieldError id={errorId!}>{error}</FieldError> : null}
      <textarea
        ref={ref}
        id={id}
        name={name}
        rows={rows}
        required={required}
        maxLength={maxLength}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(errorId, hintId)}
        className={cx(s.control, s.area)}
        onInput={(e) => {
          setLength(e.currentTarget.value.length);
          onInput?.(e);
        }}
        {...rest}
      />
      {length >= counterFrom ? (
        <p className={s.counter} data-level={left <= 100 ? "low" : undefined}>
          {count(left)} {left === 1 ? "character" : "characters"} left
        </p>
      ) : null}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement(length, maxLength, counterFrom)}
      </p>
    </div>
  );
}
