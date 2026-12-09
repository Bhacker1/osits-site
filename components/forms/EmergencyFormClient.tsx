"use client";

import { useActionState } from "react";
import { submitEmergency } from "@/app/(site)/emergency/actions";
import { brand } from "../../content/brand";
import { FIELD_CAPS } from "../../lib/lead-fields";
import { EMERGENCY_FIELDS, emergencySpec, initialEmergencyState } from "../../lib/form-specs/emergency";
import { LifeBuoy } from "../ui/icons";
import { cx } from "../ui/cx";
import { CallButton } from "./CallButton";
import { ConfirmCheckbox } from "./ConfirmCheckbox";
import { EmailSuggestion } from "./EmailSuggestion";
import { ErrorSummary } from "./ErrorSummary";
import { Field } from "./Field";
import { Honeypot, RenderedAt } from "./Honeypot";
import { SubmitButton } from "./SubmitButton";
import { SuccessPanel } from "./SuccessPanel";
import { TextAreaField } from "./TextAreaField";
import { pageLabel, pagedTitle } from "./phrases";
import { useFormController } from "./useFormController";
import s from "./forms.module.css";

export type EmergencyFormProps = {
  labelledBy?: string;
  idPrefix?: string;
  className?: string;
};

/**
 * The client island behind <EmergencyForm> (render that one: it passes in
 * the server-built strings). See EmergencyForm.tsx.
 */
export function EmergencyFormClient({
  labelledBy,
  idPrefix = "emergency",
  className,
  callbackLine,
}: EmergencyFormProps & {
  /** “If you don’t hear back within 15 minutes, call”, or null (built on the server). */
  callbackLine: string | null;
}) {
  const [state, formAction, pending] = useActionState(submitEmergency, initialEmergencyState);
  const form = useFormController({
    state,
    spec: emergencySpec,
    fields: EMERGENCY_FIELDS,
    pending,
    idPrefix,
  });

  if (state.status === "success") {
    return (
      <SuccessPanel title={pagedTitle} className={className}>
        <p>
          I&rsquo;ll call you back at{" "}
          <strong className="font-semibold text-fg tabular-nums">{state.phone ?? "the number you gave"}</strong> as soon
          as I see the alert. Keep your phone nearby.
        </p>
        {callbackLine ? (
          <p>
            {callbackLine}{" "}
            <a href={`tel:${brand.phone.tel}`} className="link whitespace-nowrap tabular-nums">
              {brand.phone.display}
            </a>
            .
          </p>
        ) : null}
        <div className="mt-3">
          <CallButton />
        </div>
      </SuccessPanel>
    );
  }

  const v = state.values;
  const e = form.errors;
  const id = (field: string) => `${idPrefix}-${field}`;

  return (
    <form
      action={formAction}
      {...form.formProps}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : "Website emergency"}
      className={cx(s.form, className)}
    >
      <RenderedAt />
      <Honeypot idPrefix={idPrefix} />

      {form.summary ? (
        <ErrorSummary summaryRef={form.summaryRef} items={form.summaryItems} formError={form.summary.formError}>
          {form.summary.formError ? <CallButton /> : null}
        </ErrorSummary>
      ) : null}

      <div className={s.stack}>
        <div className={s.pair}>
          <Field
            id={id("name")}
            name="name"
            label="Your name"
            required
            maxLength={FIELD_CAPS.name}
            autoComplete="name"
            autoCapitalize="words"
            defaultValue={v.name}
            error={e.name}
          />
          <Field
            id={id("phone")}
            name="phone"
            type="tel"
            label="Phone for the callback"
            required
            maxLength={FIELD_CAPS.phone}
            autoComplete="tel"
            hint="Include the area code."
            defaultValue={v.phone}
            error={e.phone}
          />
        </div>
        <Field
          id={id("website")}
          name="website"
          label="Website address"
          required
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={FIELD_CAPS.website}
          hint="The site that’s having trouble. yourbusiness.com is fine."
          defaultValue={v.website}
          error={e.website}
        />
        <TextAreaField
          id={id("issue")}
          name="issue"
          label="What’s happening?"
          required
          hint="What you see, and roughly when it started."
          maxLength={FIELD_CAPS.issue}
          rows={5}
          defaultValue={v.issue}
          error={e.issue}
        />
        <Field
          id={id("email")}
          name="email"
          type="email"
          label="Email"
          maxLength={FIELD_CAPS.email}
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          hint="In case I can’t reach you by phone."
          defaultValue={v.email}
          error={e.email}
          after={<EmailSuggestion suggestion={form.suggestion} onApply={form.applySuggestion} />}
        />
        <ConfirmCheckbox
          id={id("confirm")}
          name="confirm"
          required
          defaultChecked={v.confirm === "on"}
          error={e.confirm}
        >
          This is a real emergency: my site is down, checkout is broken, data may be exposed, or there&rsquo;s a
          security incident.
        </ConfirmCheckbox>
      </div>

      <div className="mt-8">
        <SubmitButton
          variant="port"
          icon={<LifeBuoy strokeWidth={1.75} />}
          pendingLabel="Paging…"
          className="w-full sm:w-auto"
        >
          {pageLabel}
        </SubmitButton>
      </div>
    </form>
  );
}
