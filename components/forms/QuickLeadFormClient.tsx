"use client";

import { useActionState } from "react";
import { submitQuickLead } from "@/app/(site)/contact/actions";
import { founder } from "../../content/brand";
import { foundViaOptions } from "../../content/found-via";
import { FIELD_CAPS, optionLabel } from "../../lib/lead-fields";
import { QUICK_LEAD_FIELDS, initialQuickLeadState, quickLeadSpec } from "../../lib/form-specs/quick-lead";
import { TextLink } from "../ui/LinkButton";
import { cx } from "../ui/cx";
import { ChoiceChips } from "./ChoiceChips";
import { EmailSuggestion } from "./EmailSuggestion";
import { EntryField } from "./EntryField";
import { ErrorSummary } from "./ErrorSummary";
import { Field } from "./Field";
import { Honeypot, RenderedAt } from "./Honeypot";
import { PrivacyNote } from "./PrivacyNote";
import { SubmitButton } from "./SubmitButton";
import { SuccessPanel } from "./SuccessPanel";
import { TextAreaField } from "./TextAreaField";
import { draftMailto } from "./mailto";
import { replyPhrase, sendLabel, thanksTitle } from "./phrases";
import { useFormController } from "./useFormController";
import s from "./forms.module.css";

export type QuickLeadFormProps = {
  labelledBy?: string;
  headingLevel?: "h2" | "h3";
  idPrefix?: string;
  className?: string;
};

/**
 * The client island behind <QuickLeadForm> (render that one: it passes in
 * the server-built strings). See QuickLeadForm.tsx.
 */
export function QuickLeadFormClient({
  labelledBy,
  headingLevel = "h3",
  idPrefix = "quick",
  className,
  replyWindow,
}: QuickLeadFormProps & {
  /** “within 24 hours”, from content/site.ts (built on the server). */
  replyWindow: string;
}) {
  const [state, formAction, pending] = useActionState(submitQuickLead, initialQuickLeadState);
  const form = useFormController({
    state,
    spec: quickLeadSpec,
    fields: QUICK_LEAD_FIELDS,
    pending,
    idPrefix,
  });

  if (state.status === "success") {
    return (
      <SuccessPanel title={thanksTitle(state.firstName)} headingLevel={headingLevel} className={className}>
        <p>
          {replyPhrase(state.email, replyWindow)}{" "}
          <span className="whitespace-nowrap">— {founder.firstName}</span>
        </p>
      </SuccessPanel>
    );
  }

  const v = state.values;
  const e = form.errors;
  const id = (field: string) => `${idPrefix}-${field}`;
  // Only a send failure names the email address; its link carries what was typed.
  const mailto = form.summary?.formError
    ? draftMailto({
        subject: `Website inquiry from ${v.name ?? "the contact form"}`,
        message: v.message,
        details: [
          ["Business or website", v.business],
          ["Name", v.name],
          ["Email", v.email],
          ["How you found me", optionLabel(foundViaOptions, v.found)],
        ],
      })
    : undefined;

  return (
    <form
      action={formAction}
      {...form.formProps}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : `Send ${founder.firstName} a message`}
      className={cx(s.form, className)}
    >
      <RenderedAt />
      <Honeypot idPrefix={idPrefix} />
      <EntryField />

      {form.summary ? (
        <ErrorSummary
          summaryRef={form.summaryRef}
          headingLevel={headingLevel}
          items={form.summaryItems}
          formError={form.summary.formError}
          mailtoHref={mailto}
        />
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
            id={id("email")}
            name="email"
            type="email"
            label="Email"
            required
            maxLength={FIELD_CAPS.email}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            defaultValue={v.email}
            error={e.email}
            after={<EmailSuggestion suggestion={form.suggestion} onApply={form.applySuggestion} />}
          />
        </div>
        <Field
          id={id("business")}
          name="business"
          label="Your business or website"
          maxLength={FIELD_CAPS.businessOrWebsite}
          autoComplete="organization"
          defaultValue={v.business}
          error={e.business}
        />
        <TextAreaField
          id={id("message")}
          name="message"
          label="What do you need?"
          maxLength={FIELD_CAPS.message}
          rows={4}
          defaultValue={v.message}
          error={e.message}
        />
        <ChoiceChips
          idBase={id("found")}
          name="found"
          legend="How did you find me?"
          options={foundViaOptions}
          defaultValue={v.found}
          error={e.found}
        />
      </div>

      <div className="mt-8 flex flex-col gap-5">
        <SubmitButton arrow className="w-full sm:w-auto sm:self-start">
          {sendLabel}
        </SubmitButton>
        <div className="flex flex-col gap-1.5 text-small text-fg-muted">
          <p>
            Want to share budget and timing too? <TextLink href="/contact">Use the full form</TextLink>.
          </p>
          <PrivacyNote />
        </div>
      </div>
    </form>
  );
}
