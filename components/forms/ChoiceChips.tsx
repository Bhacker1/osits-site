import type { ReactNode } from "react";
import { Check } from "../ui/icons";
import { FieldError, FieldHint, Need, describedBy } from "./Field";
import s from "./forms.module.css";

type Option = { readonly value: string; readonly label: string };

/**
 * Radio chips: real <input type="radio"> elements inside <label>s, in a
 * fieldset with a legend. Arrow keys move between options natively; the
 * selected chip fills with a sound-blue tint and shows a sea-glass check.
 * The first radio carries `idBase`, so an error summary can link to it.
 */
export function ChoiceChips({
  idBase,
  name,
  legend,
  options,
  defaultValue,
  hint,
  error,
  required = false,
}: {
  idBase: string;
  name: string;
  legend: ReactNode;
  options: readonly Option[];
  defaultValue?: string;
  hint?: ReactNode;
  error?: string | null;
  required?: boolean;
}) {
  const hintId = hint ? `${idBase}-hint` : undefined;
  const errorId = error ? `${idBase}-error` : undefined;
  return (
    <fieldset className={s.choices} aria-describedby={describedBy(errorId, hintId)} data-field={name}>
      <legend className={s.label}>
        {legend} <Need required={required} />
      </legend>
      {hint ? <FieldHint id={hintId!}>{hint}</FieldHint> : null}
      {error ? <FieldError id={errorId!}>{error}</FieldError> : null}
      <div className={s.chips}>
        {options.map((option, i) => {
          const id = i === 0 ? idBase : `${idBase}-${i}`;
          return (
            <label key={option.value} htmlFor={id} className={s.chip}>
              <span className={s.mark}>
                <input
                  id={id}
                  type="radio"
                  name={name}
                  value={option.value}
                  defaultChecked={defaultValue === option.value}
                  required={required}
                  className={s.radio}
                />
                <Check aria-hidden="true" strokeWidth={3} className={s.tick} />
              </span>
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
