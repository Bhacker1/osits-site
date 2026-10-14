import { budgetOptions, industryOptions, timelineOptions } from "../../content/pricing";
import { foundViaOptions } from "../../content/found-via";
import {
  FIELD_CAPS,
  chain,
  email,
  idleState,
  isOption,
  maxLength,
  message,
  name,
  normalizeWebsite,
  oneOf,
  optional,
  phone,
  required,
  validateFields,
  website,
  type FormSpec,
  type FormState,
  type Validation,
} from "../lead-fields";

/** /contact: the full project form (three fieldsets). */

type Budget = (typeof budgetOptions)[number]["value"];
type Timeline = (typeof timelineOptions)[number]["value"];
type Industry = (typeof industryOptions)[number]["value"];
export type FoundVia = (typeof foundViaOptions)[number]["value"];

/** In the order the form shows them (the error summary follows it). */
export const LEAD_FIELDS = [
  "business",
  "website",
  "industry",
  "budget",
  "timeline",
  "message",
  "name",
  "email",
  "phone",
  "found",
] as const;
export type LeadField = (typeof LEAD_FIELDS)[number];

export const leadSpec: FormSpec<LeadField> = {
  business: {
    rule: chain(
      required("Please add your business name. If it doesn’t have one yet, a few words about it is fine."),
      maxLength(FIELD_CAPS.business, "the business name"),
    ),
  },
  website: { rule: optional(website()) },
  industry: { rule: optional(oneOf(industryOptions)) },
  budget: { rule: optional(oneOf(budgetOptions)) },
  timeline: { rule: optional(oneOf(timelineOptions)) },
  message: { rule: message, multiline: true },
  name: { rule: name },
  email: { rule: email, lowercase: true },
  phone: { rule: optional(phone) },
  found: { rule: optional(oneOf(foundViaOptions)) },
};

export type LeadData = {
  business: string;
  website: string | null;
  industry: Industry | null;
  budget: Budget | null;
  timeline: Timeline | null;
  message: string | null;
  name: string;
  email: string;
  phone: string | null;
  /** "How did you find me?" (optional). */
  found: FoundVia | null;
};

export type LeadState = FormState<LeadField>;
export const initialLeadState: LeadState = idleState<LeadField>();

const pick = <T extends string>(options: readonly { value: T }[], v: string | undefined): T | null =>
  v && isOption(options, v) ? v : null;

export function validateLead(values: Partial<Record<LeadField, string>>): Validation<LeadData, LeadField> {
  const fieldErrors = validateFields(leadSpec, LEAD_FIELDS, values);
  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  return {
    ok: true,
    data: {
      business: values.business!,
      website: values.website ? normalizeWebsite(values.website) : null,
      industry: pick(industryOptions, values.industry),
      budget: pick(budgetOptions, values.budget),
      timeline: pick(timelineOptions, values.timeline),
      message: values.message ?? null,
      name: values.name!,
      email: values.email!,
      phone: values.phone ?? null,
      found: pick(foundViaOptions, values.found),
    },
  };
}
