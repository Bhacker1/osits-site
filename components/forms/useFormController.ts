import { useEffect, useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import {
  SENT_AT_FIELD,
  checkField,
  readValues,
  suggestEmail,
  validateFields,
  type FieldErrors,
  type FormSpec,
  type FormState,
} from "../../lib/lead-fields";
import type { SummaryItem } from "./ErrorSummary";

type Summary<F extends string> = { fieldErrors: FieldErrors<F>; formError: string | null };

function summaryOf<F extends string>(state: FormState<F>): Summary<F> | null {
  return state.status === "error" ? { fieldErrors: state.fieldErrors, formError: state.formError } : null;
}

type Control = HTMLInputElement | HTMLTextAreaElement;

/**
 * Client behaviour shared by the lead, quick-lead and emergency forms:
 *
 *  - inline errors "reward early, punish late": a format problem shows when
 *    you leave a field you typed in; an empty required field only complains
 *    on submit; an error clears the moment it's fixed;
 *  - on submit, the same rules as the server run first; if anything is wrong
 *    the post is stopped and the error summary takes focus;
 *  - server results (useActionState) replace the local errors, and the
 *    summary takes focus again;
 *  - "Did you mean …@gmail.com?" for common email typos (never blocking);
 *  - a second submit while one is pending is ignored.
 * Handlers are attached once on the <form> (events bubble), so fields stay
 * plain markup.
 */
export function useFormController<F extends string>({
  state,
  spec,
  fields,
  pending,
  idPrefix,
}: {
  state: FormState<F>;
  spec: FormSpec<F>;
  fields: readonly F[];
  pending: boolean;
  idPrefix: string;
}) {
  const [errors, setErrors] = useState<FieldErrors<F>>(state.fieldErrors);
  const [summary, setSummary] = useState<Summary<F> | null>(() => summaryOf(state));
  const [focusRequest, setFocusRequest] = useState(0);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [seenState, setSeenState] = useState(state);

  // A new result from the server: its errors replace ours.
  if (seenState !== state) {
    setSeenState(state);
    setErrors(state.fieldErrors);
    const next = summaryOf(state);
    setSummary(next);
    if (next) setFocusRequest((n) => n + 1);
  }

  const summaryRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const typedIn = useRef(new Set<string>());

  useEffect(() => {
    if (focusRequest > 0) summaryRef.current?.focus();
  }, [focusRequest]);

  const isField = (name: string): name is F => (fields as readonly string[]).includes(name);
  const valueOf = (el: Control) =>
    el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")
      ? el.checked
        ? el.value
        : ""
      : el.value;

  function setFieldError(field: F, message: string | null) {
    setErrors((prev) => {
      if ((prev[field] ?? null) === message) return prev;
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  }

  function onChange(event: ChangeEvent<HTMLFormElement>) {
    const el = event.target as unknown as Control;
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) || !isField(el.name)) return;
    const field = el.name;
    typedIn.current.add(field);
    if (field === "email") setSuggestion(null);
    if (el instanceof HTMLInputElement && (el.type === "radio" || el.type === "checkbox")) {
      // A choice clears its error; it only re-flags one that was already shown.
      const message = checkField(spec, field, valueOf(el));
      if (!message || errors[field]) setFieldError(field, message);
      return;
    }
    // While typing, an error can only go away (never appear).
    if (errors[field] && !checkField(spec, field, el.value)) setFieldError(field, null);
  }

  function onBlur(event: FocusEvent<HTMLFormElement>) {
    const el = event.target as unknown as Control;
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) || !isField(el.name)) return;
    if (el instanceof HTMLInputElement && (el.type === "radio" || el.type === "checkbox")) return;
    const field = el.name;
    if (field === "email") setSuggestion(el.value.trim() ? suggestEmail(el.value.trim().toLowerCase()) : null);
    const empty = el.value.trim() === "";
    if (!errors[field] && (empty || !typedIn.current.has(field))) return;
    setFieldError(field, checkField(spec, field, el.value));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (pending) {
      event.preventDefault();
      return;
    }
    const form = event.currentTarget;
    const data = new FormData(form);
    const found = validateFields(spec, fields, readValues(spec, fields, (name) => data.get(name)));
    if (Object.keys(found).length > 0) {
      event.preventDefault();
      setErrors(found);
      setSummary({ fieldErrors: found, formError: null });
      setFocusRequest((n) => n + 1);
      return;
    }
    setErrors({});
    setSummary(null);
    const sentAt = form.elements.namedItem(SENT_AT_FIELD);
    if (sentAt instanceof HTMLInputElement) sentAt.value = String(Date.now());
  }

  function applySuggestion() {
    const input = formRef.current?.elements.namedItem("email");
    if (!(input instanceof HTMLInputElement) || !suggestion) return;
    input.value = suggestion;
    setSuggestion(null);
    const field: string = input.name;
    if (isField(field)) setFieldError(field, null);
    input.focus();
  }

  const summaryItems: SummaryItem[] = summary
    ? fields.flatMap((field) => {
        const message = summary.fieldErrors[field];
        return message ? [{ targetId: `${idPrefix}-${field}`, message }] : [];
      })
    : [];

  return {
    errors,
    summary,
    summaryItems,
    summaryRef,
    formRef,
    suggestion,
    applySuggestion,
    formProps: { ref: formRef, onSubmit, onChange, onBlur },
  };
}
