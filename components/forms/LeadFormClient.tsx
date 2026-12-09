"use client";

import { Suspense, useActionState, useEffect, type RefObject } from "react";
import { useSearchParams } from "next/navigation";
import { submitLead } from "@/app/(site)/contact/actions";
import { budgetOptions, industryOptions, timelineOptions } from "../../content/pricing";
import { foundViaOptions } from "../../content/found-via";
import { FIELD_CAPS, isOption, optionLabel, type Option } from "../../lib/lead-fields";
import { LEAD_FIELDS, initialLeadState, leadSpec } from "../../lib/form-specs/lead";
import { LifeBuoy } from "../ui/icons";
import { TextLink } from "../ui/LinkButton";
import { cx } from "../ui/cx";
import { listNumber } from "../ui/format";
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

function preselect(form: HTMLFormElement, name: string, value: string | null, options: readonly Option[]) {
  if (!value || !isOption(options, value)) return;
  const group = form.elements.namedItem(name);
  // Never override a choice the visitor (or a returned form) already made.
  if (group instanceof RadioNodeList && !group.value) group.value = value;
}

/**
 * ?plan=professional preselects the budget chip; ?industry=restaurant the
 * business type. Reading search params here (inside its own Suspense
 * boundary, rendering nothing) keeps /contact static: the form itself is
 * always in the server HTML.
 */
function PrefillFromQuery({ formRef }: { formRef: RefObject<HTMLFormElement | null> }) {
  const params = useSearchParams();
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    preselect(form, "budget", params.get("plan"), budgetOptions);
    preselect(form, "industry", params.get("industry"), industryOptions);
  }, [params, formRef]);
  return null;
}

export type LeadFormProps = {
  /** id of the heading that names the form (e.g. the page H1). */
  labelledBy?: string;
  idPrefix?: string;
  className?: string;
};

/**
 * The client island behind <LeadForm> (render that one: it passes in the
 * server-built strings). See LeadForm.tsx.
 */
export function LeadFormClient({
  labelledBy,
  idPrefix = "lead",
  className,
  replyWindow,
}: LeadFormProps & {
  /** “within 24 hours”, from content/site.ts (built on the server). */
  replyWindow: string;
}) {
  const [state, formAction, pending] = useActionState(submitLead, initialLeadState);
  const form = useFormController({ state, spec: leadSpec, fields: LEAD_FIELDS, pending, idPrefix });

  if (state.status === "success") {
    return (
      <SuccessPanel title={thanksTitle(state.firstName)} className={className}>
        <p>{replyPhrase(state.email, replyWindow)}</p>
        <p className="flex items-start gap-2 text-small">
          <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0 text-stop" />
          <span>
            If your site is down right now, use the <TextLink href="/emergency">emergency line</TextLink> instead.
          </span>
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
          ["Business", v.business],
          ["Current website", v.website],
          ["Business type", optionLabel(industryOptions, v.industry)],
          ["Rough budget", optionLabel(budgetOptions, v.budget)],
          ["When to start", optionLabel(timelineOptions, v.timeline)],
          ["Name", v.name],
          ["Email", v.email],
          ["Phone", v.phone],
          ["How you found me", optionLabel(foundViaOptions, v.found)],
        ],
      })
    : undefined;

  return (
    <form
      action={formAction}
      {...form.formProps}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : "Start a project"}
      className={cx(s.form, className)}
    >
      <RenderedAt />
      <Honeypot idPrefix={idPrefix} />
      <EntryField />
      <Suspense fallback={null}>
        <PrefillFromQuery formRef={form.formRef} />
      </Suspense>

      {form.summary ? (
        <ErrorSummary
          summaryRef={form.summaryRef}
          items={form.summaryItems}
          formError={form.summary.formError}
          mailtoHref={mailto}
        />
      ) : null}

      <div className={s.part}>
        <fieldset className={s.section}>
          <legend className={s.partLegend}>
            <span aria-hidden="true" className={cx("list-num", s.partNo)}>
              {listNumber(0)}
            </span>
            Your business
          </legend>
          <div className={s.stack}>
            <Field
              id={id("business")}
              name="business"
              label="Business name"
              required
              maxLength={FIELD_CAPS.business}
              autoComplete="organization"
              autoCapitalize="words"
              hint="If it doesn’t have a name yet, a few words about it is fine."
              defaultValue={v.business}
              error={e.business}
            />
            <Field
              id={id("website")}
              name="website"
              label="Current website"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={FIELD_CAPS.website}
              hint="If you have one. yourbusiness.com is fine, no need for https://."
              defaultValue={v.website}
              error={e.website}
            />
            <ChoiceChips
              idBase={id("industry")}
              name="industry"
              legend="What kind of business?"
              options={industryOptions}
              defaultValue={v.industry}
              error={e.industry}
            />
          </div>
        </fieldset>
      </div>

      <div className={s.part}>
        <fieldset className={s.section}>
          <legend className={s.partLegend}>
            <span aria-hidden="true" className={cx("list-num", s.partNo)}>
              {listNumber(1)}
            </span>
            The project
          </legend>
          <div className={s.stack}>
            <ChoiceChips
              idBase={id("budget")}
              name="budget"
              legend="Rough budget"
              hint="It just helps me suggest the right starting point."
              options={budgetOptions}
              defaultValue={v.budget}
              error={e.budget}
            />
            <ChoiceChips
              idBase={id("timeline")}
              name="timeline"
              legend="When would you like to start?"
              options={timelineOptions}
              defaultValue={v.timeline}
              error={e.timeline}
            />
            <TextAreaField
              id={id("message")}
              name="message"
              label="What do you need?"
              hint="A new site, a redesign, online booking, a menu you can update yourself: whatever’s on your mind."
              maxLength={FIELD_CAPS.message}
              rows={6}
              defaultValue={v.message}
              error={e.message}
            />
          </div>
        </fieldset>
      </div>

      <div className={s.part}>
        <fieldset className={s.section}>
          <legend className={s.partLegend}>
            <span aria-hidden="true" className={cx("list-num", s.partNo)}>
              {listNumber(2)}
            </span>
            How to reach you
          </legend>
          <div className={s.stack}>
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
              hint="I’ll reply to this address."
              defaultValue={v.email}
              error={e.email}
              after={<EmailSuggestion suggestion={form.suggestion} onApply={form.applySuggestion} />}
            />
            <Field
              id={id("phone")}
              name="phone"
              type="tel"
              label="Phone"
              width="medium"
              maxLength={FIELD_CAPS.phone}
              autoComplete="tel"
              hint="Only if you’d rather I call."
              defaultValue={v.phone}
              error={e.phone}
            />
            <ChoiceChips
              idBase={id("found")}
              name="found"
              legend="How did you find me?"
              hint="It tells me which of my listings are worth keeping."
              options={foundViaOptions}
              defaultValue={v.found}
              error={e.found}
            />
          </div>
        </fieldset>
      </div>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <SubmitButton arrow className="w-full sm:w-auto">
          {sendLabel}
        </SubmitButton>
        <PrivacyNote className="text-small text-fg-muted" />
      </div>
    </form>
  );
}
