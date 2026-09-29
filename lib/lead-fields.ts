/**
 * Lead-form rules shared by the browser and the server: hidden field names,
 * caps, clean-up, formats, the rule builders, validation and the form-state
 * shape. Each form's own fields and messages live in lib/form-specs/
 * (lead.ts, quick-lead.ts, emergency.ts), so a page's JavaScript carries only
 * the form it shows.
 *
 * Nothing in here may import server-only code or content: the client forms
 * use these same rules for inline errors, and lib/leads.ts (server) runs them
 * again before anything is sent. Every message is written in plain words, in
 * the first person, and makes sense on its own (it is also shown in the
 * error summary at the top of the form).
 */

/* ------------------------------------------------------------ hidden fields */

/** Honeypot. Rendered visually hidden; a real person never fills it in. */
export const HONEYPOT_FIELD = "company_website";
/** When the form was ready in the browser (ms since epoch, browser clock). Empty without JS. */
export const RENDERED_AT_FIELD = "rendered_at";
/** When the form was sent (browser clock), so elapsed time never depends on clock skew. */
export const SENT_AT_FIELD = "sent_at";
/** "1" once the form is enhanced by JS; empty on a plain HTML post (which then redirects). */
export const ENHANCED_FIELD = "js";
/** Anything sent faster than this after the form was ready is treated as a bot. */
export const MIN_FILL_MS = 3_000;

/* --------------------------------------------------------------------- caps */

export const FIELD_CAPS = {
  name: 100,
  email: 254,
  business: 120,
  /** The home page's single "business or website" field. */
  businessOrWebsite: 200,
  website: 200,
  message: 1500,
  issue: 1000,
  phone: 40,
} as const;

/* ------------------------------------------------------------------ options */

export type Option = { readonly value: string; readonly label: string };

export function isOption<T extends string>(options: readonly { value: T }[], value: string): value is T {
  return options.some((o) => o.value === value);
}

export function optionLabel(options: readonly Option[], value: string | null | undefined): string | null {
  return options.find((o) => o.value === value)?.label ?? null;
}

/* ----------------------------------------------------------------- clean-up */

// C0 controls except tab/newline, DEL, zero-width space / word joiner / BOM,
// and bidi overrides (used to disguise text). ZWJ/ZWNJ stay: emoji and many
// scripts need them.
const STRIP = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​⁠﻿‪-‮⁦-⁩]/g;

/**
 * Normalise what a browser sent. Browsers submit textarea newlines as CRLF,
 * which would otherwise count twice against the caps.
 */
function cleanText(value: unknown, multiline = false): string {
  if (typeof value !== "string") return "";
  let s = value.replace(/\r\n?/g, "\n").replace(STRIP, "");
  s = multiline ? s.replace(/\n{4,}/g, "\n\n\n") : s.replace(/\s+/g, " ");
  return s.trim();
}

/* --------------------------------------------------------------- formats */

const LABEL = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?";
const TLD = "(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})";
const HOSTNAME = new RegExp(`^(?:${LABEL}\\.)+${TLD}$`, "i");
/** The site's one email check (browser and server). */
const EMAIL = new RegExp(`^[a-z0-9.!#$%&'*+/=?^_\`{|}~-]{1,64}@(?:${LABEL}\\.)+${TLD}$`, "i");

function isEmail(value: string): boolean {
  return value.length <= FIELD_CAPS.email && EMAIL.test(value);
}

/**
 * Accepts "yourbusiness.com", "www.yourbusiness.com/menu" or a full URL and
 * returns a canonical https?:// URL, or null if it isn't a public web address.
 */
export function normalizeWebsite(value: string): string | null {
  let s = value.trim();
  if (!s || /\s/.test(s)) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = `https://${s.replace(/^\/+/, "")}`;
  let url: URL;
  try {
    url = new URL(s);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  if (!HOSTNAME.test(url.hostname)) return null;
  const href = url.href;
  return url.pathname === "/" && !url.search && !url.hash ? href.replace(/\/$/, "") : href;
}

const PHONE_EXTENSION = /\s*(?:x|ext\.?|extension)\s*\d{1,6}$/i;

/** 7–15 digits (E.164 range), with the usual separators and an optional extension. */
function isPhone(value: string): boolean {
  const main = value.replace(PHONE_EXTENSION, "");
  if (!/^[+\d\s().\-/]+$/.test(main)) return false;
  const digits = main.replace(/\D/g, "").length;
  return digits >= 7 && digits <= 15;
}

const DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmail.co": "hotmail.com",
  "outlok.com": "outlook.com",
  "outlook.co": "outlook.com",
  "iclod.com": "icloud.com",
  "icoud.com": "icloud.com",
  "icloud.co": "icloud.com",
  "aol.co": "aol.com",
  "comcast.nte": "comcast.net",
  "sbcglobal.nte": "sbcglobal.net",
  "optonline.nte": "optonline.net",
};

/** A likely-typo suggestion for common mail domains ("gmial.com" → "gmail.com"). Never blocks sending. */
export function suggestEmail(value: string): string | null {
  const at = value.lastIndexOf("@");
  if (at < 1) return null;
  const local = value.slice(0, at);
  const domain = value.slice(at + 1).toLowerCase();
  const fixed = DOMAIN_TYPOS[domain] ?? (/\.(?:con|cmo|ocm)$/.test(domain) ? domain.replace(/\.[a-z]+$/, ".com") : null);
  return fixed && fixed !== domain ? `${local}@${fixed}` : null;
}

/** First word of a name, for “Got it, thanks Sam.” */
export function firstNameOf(name: string | undefined | null): string {
  return (name ?? "").trim().split(/\s+/)[0]?.slice(0, 40) ?? "";
}

/* -------------------------------------------------------------------- rules */

export type Rule = (value: string) => string | null;
type FieldSpec = { rule: Rule; multiline?: boolean; lowercase?: boolean };
export type FormSpec<F extends string> = Record<F, FieldSpec>;

const count = (n: number) => n.toLocaleString("en-US");

export const chain =
  (...rules: Rule[]): Rule =>
  (v) => {
    for (const rule of rules) {
      const error = rule(v);
      if (error) return error;
    }
    return null;
  };
export const required =
  (message: string): Rule =>
  (v) =>
    v ? null : message;
export const optional =
  (rule: Rule): Rule =>
  (v) =>
    v ? rule(v) : null;
export const maxLength =
  (max: number, what: string): Rule =>
  (v) =>
    v.length > max ? `Please keep ${what} to ${count(max)} characters or fewer.` : null;
export const oneOf =
  (options: readonly Option[]): Rule =>
  (v) =>
    options.some((o) => o.value === v) ? null : "Please choose one of the options listed.";

/** A complete email address (empty passes; wrap in `required` where it must be given). */
export const emailFormat: Rule = chain(maxLength(FIELD_CAPS.email, "the email address"), (v) =>
  !v || isEmail(v) ? null : "That email address doesn’t look complete. Check for a missing @ or dot.",
);
export const email: Rule = chain(required("Please add your email so I can reply."), emailFormat);
export const name: Rule = chain(required("Please add your name."), maxLength(FIELD_CAPS.name, "your name"));
export const message: Rule = optional(maxLength(FIELD_CAPS.message, "your message"));
export const website = (missing?: string): Rule =>
  chain(
    missing ? required(missing) : () => null,
    maxLength(FIELD_CAPS.website, "the web address"),
    (v) =>
      normalizeWebsite(v) ? null : "That doesn’t look like a web address. Something like yourbusiness.com works.",
  );
export const phone: Rule = chain(maxLength(FIELD_CAPS.phone, "the phone number"), (v) =>
  isPhone(v) ? null : "That phone number doesn’t look complete. Please include the area code.",
);

/* ---------------------------------------------------------------- validate */

export type FieldErrors<F extends string> = Partial<Record<F, string>>;
export type FieldValues<F extends string> = Partial<Record<F, string>>;
export type Validation<T, F extends string> = { ok: true; data: T } | { ok: false; fieldErrors: FieldErrors<F> };

/** Read and clean every field of a form, through a getter (FormData.get). */
export function readValues<F extends string>(
  spec: FormSpec<F>,
  fields: readonly F[],
  get: (name: string) => unknown,
): FieldValues<F> {
  const values: FieldValues<F> = {};
  for (const field of fields) {
    const { multiline, lowercase } = spec[field];
    const text = cleanText(get(field), multiline);
    if (text) values[field] = lowercase ? text.toLowerCase() : text;
  }
  return values;
}

/** One field's error for the value the person typed (cleaned the same way the server cleans it). */
export function checkField<F extends string>(spec: FormSpec<F>, field: F, raw: string): string | null {
  const { rule, multiline, lowercase } = spec[field];
  const text = cleanText(raw, multiline);
  return rule(lowercase ? text.toLowerCase() : text);
}

export function validateFields<F extends string>(
  spec: FormSpec<F>,
  fields: readonly F[],
  values: FieldValues<F>,
): FieldErrors<F> {
  const errors: FieldErrors<F> = {};
  for (const field of fields) {
    const error = spec[field].rule(values[field] ?? "");
    if (error) errors[field] = error;
  }
  return errors;
}

/* -------------------------------------------------------------- form state */

/**
 * What a Server Action hands back to useActionState. `values` repopulates
 * the form after an error (React resets uncontrolled forms after an action,
 * and a plain HTML post re-renders the page from this state).
 */
export type FormState<F extends string> = {
  status: "idle" | "error" | "success";
  fieldErrors: FieldErrors<F>;
  formError: string | null;
  values: FieldValues<F>;
  firstName: string | null;
  email: string | null;
  /** Emergency only: the callback number, for “I’ll call you back at …”. */
  phone: string | null;
};

export function idleState<F extends string>(): FormState<F> {
  return { status: "idle", fieldErrors: {}, formError: null, values: {}, firstName: null, email: null, phone: null };
}
