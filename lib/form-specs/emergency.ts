import {
  FIELD_CAPS,
  chain,
  emailFormat,
  idleState,
  maxLength,
  name,
  normalizeWebsite,
  phone,
  required,
  validateFields,
  website,
  type FormSpec,
  type FormState,
  type Validation,
} from "../lead-fields";

/** /emergency: pages Beni’s phone. Every field but email is required. */

/** In the order the form shows them (the error summary follows it). */
export const EMERGENCY_FIELDS = ["name", "phone", "website", "issue", "email", "confirm"] as const;
export type EmergencyField = (typeof EMERGENCY_FIELDS)[number];

export const emergencySpec: FormSpec<EmergencyField> = {
  name: { rule: name },
  phone: { rule: chain(required("Please add a phone number I can call you back on."), phone) },
  email: { rule: emailFormat, lowercase: true },
  website: { rule: website("Please add the address of the website that’s having trouble.") },
  issue: {
    rule: chain(
      required("Please tell me what’s happening, even in a few words."),
      maxLength(FIELD_CAPS.issue, "the description"),
    ),
    multiline: true,
  },
  confirm: {
    rule: required("Please confirm this is a real emergency. For anything else, use the contact form."),
  },
};

export type EmergencyData = {
  name: string;
  phone: string;
  email: string | null;
  website: string;
  issue: string;
};

export type EmergencyState = FormState<EmergencyField>;
export const initialEmergencyState: EmergencyState = idleState<EmergencyField>();

export function validateEmergency(
  values: Partial<Record<EmergencyField, string>>,
): Validation<EmergencyData, EmergencyField> {
  const fieldErrors = validateFields(emergencySpec, EMERGENCY_FIELDS, values);
  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  return {
    ok: true,
    data: {
      name: values.name!,
      phone: values.phone!,
      email: values.email ?? null,
      website: normalizeWebsite(values.website!)!,
      issue: values.issue!,
    },
  };
}
