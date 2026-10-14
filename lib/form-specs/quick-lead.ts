import { foundViaOptions } from "../../content/found-via";
import {
  FIELD_CAPS,
  email,
  idleState,
  isOption,
  maxLength,
  message,
  name,
  oneOf,
  optional,
  validateFields,
  type FormSpec,
  type FormState,
  type Validation,
} from "../lead-fields";

/**
 * The home page's quick form: name, email, business or website, message,
 * and an optional "How did you find me?". Imports nothing but the shared
 * rules and those few options, so the home page's JavaScript carries this
 * form and no other.
 */

export const QUICK_LEAD_FIELDS = ["name", "email", "business", "message", "found"] as const;
export type QuickLeadField = (typeof QUICK_LEAD_FIELDS)[number];

export const quickLeadSpec: FormSpec<QuickLeadField> = {
  name: { rule: name },
  email: { rule: email, lowercase: true },
  business: { rule: optional(maxLength(FIELD_CAPS.businessOrWebsite, "this")) },
  message: { rule: message, multiline: true },
  found: { rule: optional(oneOf(foundViaOptions)) },
};

export type QuickLeadData = {
  name: string;
  email: string;
  /** “Your business or website”, free text. */
  business: string | null;
  message: string | null;
  /** "How did you find me?" (optional). */
  found: (typeof foundViaOptions)[number]["value"] | null;
};

export type QuickLeadState = FormState<QuickLeadField>;
export const initialQuickLeadState: QuickLeadState = idleState<QuickLeadField>();

export function validateQuickLead(
  values: Partial<Record<QuickLeadField, string>>,
): Validation<QuickLeadData, QuickLeadField> {
  const fieldErrors = validateFields(quickLeadSpec, QUICK_LEAD_FIELDS, values);
  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  return {
    ok: true,
    data: {
      name: values.name!,
      email: values.email!,
      business: values.business ?? null,
      message: values.message ?? null,
      found: values.found && isOption(foundViaOptions, values.found) ? values.found : null,
    },
  };
}
