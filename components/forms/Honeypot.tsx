"use client";

import { useEffect, useRef } from "react";
import {
  ENHANCED_FIELD,
  HONEYPOT_FIELD,
  RENDERED_AT_FIELD,
  SENT_AT_FIELD,
} from "../../lib/lead-fields";
import s from "./forms.module.css";

/**
 * Honeypot: a text field people never see or reach (visually hidden,
 * tabindex -1, autocomplete off, hidden from assistive tech and from
 * browser autofill). Anything typed into it marks the post as a bot.
 */
export function Honeypot({ idPrefix }: { idPrefix: string }) {
  const id = `${idPrefix}-${HONEYPOT_FIELD}`;
  return (
    <div className={s.trap} aria-hidden="true">
      <label htmlFor={id}>Leave this field empty</label>
      <input id={id} type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
    </div>
  );
}

function hasInput(form: HTMLFormElement): boolean {
  for (const el of Array.from(form.elements)) {
    if (el instanceof HTMLTextAreaElement && el.value) return true;
    if (!(el instanceof HTMLInputElement) || el.type === "hidden" || el.name === HONEYPOT_FIELD) continue;
    if (el.type === "radio" || el.type === "checkbox" ? el.checked : el.value) return true;
  }
  return false;
}

/**
 * Hidden stamps for the time trap (lib/leads.ts → botCheck):
 *  - rendered_at: when the form became usable, on the browser's clock. If the
 *    visitor had already typed before the page finished loading (or the form
 *    came back filled in after an error), the page's start time is used, so a
 *    person is never mistaken for a bot.
 *  - sent_at: filled in by the form on submit (same clock, so skew cancels).
 *  - js: "1" once enhanced; without it, a successful post redirects to a
 *    "sent" page (post/redirect/get).
 * The inputs have no React-managed value, so React's automatic form reset
 * never clears them. Also turns off native validation bubbles once the
 * form's own inline errors and summary can take over.
 */
export function RenderedAt() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const stamp = ref.current;
    const form = stamp?.form;
    if (!stamp || !form) return;
    stamp.value = String(hasInput(form) ? Math.round(performance.timeOrigin) : Date.now());
    const enhanced = form.elements.namedItem(ENHANCED_FIELD);
    if (enhanced instanceof HTMLInputElement) enhanced.value = "1";
    form.noValidate = true;
  }, []);
  return (
    <>
      <input ref={ref} type="hidden" name={RENDERED_AT_FIELD} />
      <input type="hidden" name={SENT_AT_FIELD} />
      <input type="hidden" name={ENHANCED_FIELD} />
    </>
  );
}
