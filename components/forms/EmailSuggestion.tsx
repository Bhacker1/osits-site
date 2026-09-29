import s from "./forms.module.css";

/**
 * "Did you mean sam@gmail.com?" under an email field, as a one-tap fix.
 * The wrapper is a polite status region that always exists, so the
 * suggestion is announced when it appears.
 */
export function EmailSuggestion({ suggestion, onApply }: { suggestion: string | null; onApply: () => void }) {
  return (
    <div role="status">
      {suggestion ? (
        <p className={s.suggestion}>
          Did you mean{" "}
          <button type="button" onClick={onApply} className={s.suggest}>
            {suggestion}
          </button>
          ?
        </p>
      ) : null}
    </div>
  );
}
