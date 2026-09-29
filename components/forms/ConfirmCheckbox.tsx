import type { ReactNode } from "react";
import { Check } from "../ui/icons";
import { FieldError, Need } from "./Field";
import s from "./forms.module.css";

/** A required confirmation checkbox, the whole row is the target. */
export function ConfirmCheckbox({
  id,
  name,
  children,
  error,
  defaultChecked,
  required = false,
}: {
  id: string;
  name: string;
  children: ReactNode;
  error?: string | null;
  defaultChecked?: boolean;
  required?: boolean;
}) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={s.field} data-field={name}>
      {error ? <FieldError id={errorId!}>{error}</FieldError> : null}
      <label htmlFor={id} className={s.confirm} data-invalid={error ? "" : undefined}>
        <span className={s.mark}>
          <input
            id={id}
            type="checkbox"
            name={name}
            value="on"
            required={required}
            defaultChecked={defaultChecked}
            aria-invalid={error ? true : undefined}
            aria-describedby={errorId}
            className={s.box}
          />
          <Check aria-hidden="true" strokeWidth={3} className={s.tick} />
        </span>
        <span>
          {children} <Need required={required} />
        </span>
      </label>
    </div>
  );
}
