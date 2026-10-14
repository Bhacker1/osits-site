import "server-only";
import { site } from "../content/site";
import { budgetOptions, industryOptions, timelineOptions } from "../content/pricing";
import { foundViaOptions } from "../content/found-via";
import { ENTRY_FIELD, describeEntry, parseEntry, type Entry } from "./visit-source";
import { CONTACT_LIMIT, EMERGENCY_LIMIT, discordSafe, postToDiscord, rateLimit } from "./api-guard";
import {
  ENHANCED_FIELD,
  HONEYPOT_FIELD,
  MIN_FILL_MS,
  RENDERED_AT_FIELD,
  SENT_AT_FIELD,
  firstNameOf,
  optionLabel,
  readValues,
  type FieldErrors,
  type FieldValues,
  type FormState,
} from "./lead-fields";
import { LEAD_FIELDS, leadSpec, validateLead, type LeadData, type LeadState } from "./form-specs/lead";
import {
  QUICK_LEAD_FIELDS,
  quickLeadSpec,
  validateQuickLead,
  type QuickLeadData,
  type QuickLeadState,
} from "./form-specs/quick-lead";
import {
  EMERGENCY_FIELDS,
  emergencySpec,
  validateEmergency,
  type EmergencyData,
  type EmergencyState,
} from "./form-specs/emergency";

/**
 * Leads, server side: bot checks, Discord payloads, delivery, and the whole
 * submission flow behind the Server Actions (app/contact/actions.ts,
 * app/emergency/actions.ts), which are the only entry points. Validation is
 * shared with the browser (lib/lead-fields.ts + lib/form-specs/*) and runs
 * again here.
 *
 * Delivery: DISCORD_BOOKING_WEBHOOK_URL for leads; DISCORD_EMERGENCY_WEBHOOK_URL
 * for emergencies, falling back to the booking hook. In development with no
 * webhook set, a submission is a logged dry run that succeeds; in production
 * it fails with a message that gives the email address and phone number.
 */

export type { LeadState, QuickLeadState, EmergencyState };

/* ------------------------------------------------------------------ copy */

// The lead forms turn the email address in these messages into a mailto:
// link that carries what the visitor typed (components/forms/mailto.ts).
const DRAFT = "(that link starts an email with what you wrote)";
const FAILED_CONTACT = `Something went wrong sending that, and it’s on my end. Your message is still here, so you can try again, or email ${site.email} ${DRAFT} or call ${site.phone.display}.`;
const UNCONFIGURED_CONTACT = `This form isn’t connected on my end right now, so your message didn’t reach me. Please email ${site.email} ${DRAFT} or call ${site.phone.display}. Sorry about that.`;
const LIMITED_CONTACT = `You’ve sent several messages in the last few minutes, so this form is paused for you briefly. Please try again shortly, or email ${site.email} ${DRAFT}.`;
const FAILED_EMERGENCY = `The alert didn’t go through. Please call ${site.phone.display} now.`;
const LIMITED_EMERGENCY = `This form has already paged me several times in the last hour. Please call ${site.phone.display} directly.`;

/* ------------------------------------------------------------- bot checks */

type BotVerdict = "honeypot" | "too-fast" | null;

function toMs(value: unknown): number | null {
  const n = typeof value === "string" || typeof value === "number" ? Number(value) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Honeypot filled in, or sent less than 3s after the form was ready. Both get
 * a fake success so bots learn nothing. Without JS there is no timestamp and
 * the time trap is skipped (the honeypot and rate limit still apply).
 * Elapsed time is measured on one clock (the browser's) when both stamps are
 * present, so a visitor whose clock is off is never mistaken for a bot.
 */
function botCheck(get: (name: string) => unknown): BotVerdict {
  const trap = get(HONEYPOT_FIELD);
  if (typeof trap === "string" && trap.trim() !== "") return "honeypot";
  const renderedAt = toMs(get(RENDERED_AT_FIELD));
  if (renderedAt === null) return null;
  const sentAt = toMs(get(SENT_AT_FIELD));
  const elapsed = (sentAt ?? Date.now()) - renderedAt;
  return elapsed >= 0 && elapsed < MIN_FILL_MS ? "too-fast" : null;
}

/* --------------------------------------------------------- Discord payload */

const LIMITS = {
  content: 2000,
  title: 256,
  description: 4096,
  fieldValue: 1024,
  footer: 2048,
  embedTotal: 6000,
} as const;
const TRUNCATED = "…(truncated)";

const COLOR = {
  lead: 0xffe6a8, // lamp
  quick: 0x7db9ec, // sound
  emergency: 0xc4302b, // port-fill
} as const;

type EmbedField = { name: string; value: string; inline?: boolean };
type Embed = {
  title: string;
  description: string;
  color: number;
  fields: EmbedField[];
  footer: { text: string };
  timestamp: string;
};
type DiscordPayload = {
  content: string;
  embeds: Embed[];
  allowed_mentions: { parse: Array<"everyone" | "users" | "roles"> };
};

/** Cap at `max` characters, marking the cut, without splitting a surrogate pair. */
function fitDiscord(text: string, max: number): string {
  if (text.length <= max) return text;
  let cut = Math.max(0, max - TRUNCATED.length);
  const code = text.charCodeAt(cut - 1);
  if (code >= 0xd800 && code <= 0xdbff) cut -= 1;
  return `${text.slice(0, cut)}${TRUNCATED}`;
}

/** Escape Discord markdown so a visitor's text is shown exactly as typed. */
function escapeMarkdown(text: string): string {
  return text
    .replace(/[\\*_~`|<>[\]]/g, "\\$&")
    .replace(/^([ \t]*)([#+-])(?=[ \t])/gm, "$1\\$2")
    .replace(/^([ \t]*)(\d+)\.(?=[ \t])/gm, "$1$2\\.");
}

/** Visitor free text: neutralise mentions and links (discordSafe), then markdown. */
function userText(text: string): string {
  return escapeMarkdown(discordSafe(text));
}

/**
 * Validated structured values (email, phone, web address) go in inline code:
 * Discord renders them literally (no links, no mentions, no markdown) and
 * they stay copy-pasteable, which a zero-width break inside "https://" would not.
 */
function code(text: string): string {
  return `\`${text.replace(/`/g, "ˋ")}\``;
}

function quote(text: string): string {
  return text
    .split("\n")
    .map((line) => `> ${line}`)
    .join("\n");
}

function field(name: string, value: string | null, inline = false): EmbedField {
  // Discord rejects empty field values.
  return { name, value: fitDiscord(value || "—", LIMITS.fieldValue), inline };
}

/** Enforce every Discord limit, trimming the description last if the embed is over 6,000 characters. */
function finalize(payload: DiscordPayload): DiscordPayload {
  const embeds = payload.embeds.map((embed) => {
    const title = fitDiscord(embed.title, LIMITS.title);
    const footer = { text: fitDiscord(embed.footer.text, LIMITS.footer) };
    const rest =
      title.length + footer.text.length + embed.fields.reduce((n, f) => n + f.name.length + f.value.length, 0);
    const room = Math.min(LIMITS.description, LIMITS.embedTotal - rest);
    return { ...embed, title, footer, description: fitDiscord(embed.description, room) };
  });
  return { ...payload, content: fitDiscord(payload.content, LIMITS.content), embeds };
}

type Source = "contact-page" | "home-page" | "emergency-page";
const SOURCE_LABEL: Record<Source, string> = {
  "contact-page": "contact page",
  "home-page": "home page quick form",
  "emergency-page": "emergency page",
};
const footer = (source: Source) => ({ text: `${site.customDomain} · ${SOURCE_LABEL[source]}` });

/**
 * Where the lead came from: what they picked under "How did you find me?",
 * and the link note the browser kept for this visit (lib/visit-source.ts),
 * shown literally in inline code. Both are left out when empty.
 */
function sourceFields(found: string | null, entry: Entry | null): EmbedField[] {
  const out: EmbedField[] = [];
  const picked = optionLabel(foundViaOptions, found);
  if (picked) out.push(field("Found me via", picked, true));
  if (entry) out.push(field("Arrived from", code(describeEntry(entry))));
  return out;
}

function leadPayload(d: LeadData, entry: Entry | null, source: Source = "contact-page"): DiscordPayload {
  return finalize({
    content: `**New project inquiry** from ${userText(d.name)} · ${userText(d.business)}`,
    embeds: [
      {
        title: userText(`${d.name} · ${d.business}`),
        description: d.message ? quote(userText(d.message)) : "_No message, just the details below._",
        color: COLOR.lead,
        fields: [
          field("Email", code(d.email)),
          field("Phone", d.phone && code(d.phone), true),
          field("Current website", d.website && code(d.website), true),
          field("Business type", optionLabel(industryOptions, d.industry), true),
          field("Budget", optionLabel(budgetOptions, d.budget), true),
          field("Start", optionLabel(timelineOptions, d.timeline), true),
          ...sourceFields(d.found, entry),
        ],
        footer: footer(source),
        timestamp: new Date().toISOString(),
      },
    ],
    allowed_mentions: { parse: [] },
  });
}

function quickLeadPayload(d: QuickLeadData, entry: Entry | null, source: Source = "home-page"): DiscordPayload {
  return finalize({
    content: `**New message** from ${userText(d.name)}${d.business ? ` · ${userText(d.business)}` : ""}`,
    embeds: [
      {
        title: userText(d.business ? `${d.name} · ${d.business}` : d.name),
        description: d.message ? quote(userText(d.message)) : "_No message, just a name and an email._",
        color: COLOR.quick,
        fields: [
          field("Email", code(d.email)),
          field("Business or website", d.business && userText(d.business)),
          ...sourceFields(d.found, entry),
        ],
        footer: footer(source),
        timestamp: new Date().toISOString(),
      },
    ],
    allowed_mentions: { parse: [] },
  });
}

/**
 * The emergency page's promise is that it wakes Beni up, so this one message
 * pings the channel with @here. That is the only mention allowed: visitor
 * text in `content` goes through discordSafe (which breaks @everyone/@here
 * and user/role mentions), everything else sits in the embed (embeds never
 * ping), and allowed_mentions permits nothing but everyone/here.
 */
function emergencyPayload(d: EmergencyData, source: Source = "emergency-page"): DiscordPayload {
  return finalize({
    content: `@here **Website emergency** from ${userText(d.name)}. Call back: ${code(d.phone)}`,
    embeds: [
      {
        title: userText(`Website emergency: ${d.name}`),
        description: quote(userText(d.issue)),
        color: COLOR.emergency,
        fields: [
          field("Call back at", code(d.phone), true),
          field("Email", d.email && code(d.email), true),
          field("Website", code(d.website)),
        ],
        footer: footer(source),
        timestamp: new Date().toISOString(),
      },
    ],
    allowed_mentions: { parse: ["everyone"] },
  });
}

/* ---------------------------------------------------------------- delivery */

type SendResult = { ok: true; dryRun: boolean } | { ok: false; error: string };

async function deliver(
  payload: DiscordPayload,
  channel: "booking" | "emergency",
  errors: { unconfigured: string; failed: string },
): Promise<SendResult> {
  const booking = process.env.DISCORD_BOOKING_WEBHOOK_URL;
  const url = channel === "emergency" ? process.env.DISCORD_EMERGENCY_WEBHOOK_URL || booking : booking;
  const envName = channel === "emergency" ? "DISCORD_EMERGENCY_WEBHOOK_URL (or DISCORD_BOOKING_WEBHOOK_URL)" : "DISCORD_BOOKING_WEBHOOK_URL";

  if (!url) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[leads] Dry run: ${envName} is not set, so nothing was sent. Payload:\n${JSON.stringify(payload, null, 2)}`);
      return { ok: true, dryRun: true };
    }
    console.error(`[leads] ${envName} is not set: this ${channel} submission could not be delivered.`);
    return { ok: false, error: errors.unconfigured };
  }

  const delivered = await postToDiscord(url, payload);
  return delivered ? { ok: true, dryRun: false } : { ok: false, error: errors.failed };
}

function sendLead(d: LeadData, entry: Entry | null, source: Source = "contact-page"): Promise<SendResult> {
  return deliver(leadPayload(d, entry, source), "booking", { unconfigured: UNCONFIGURED_CONTACT, failed: FAILED_CONTACT });
}

function sendQuickLead(d: QuickLeadData, entry: Entry | null, source: Source = "home-page"): Promise<SendResult> {
  return deliver(quickLeadPayload(d, entry, source), "booking", { unconfigured: UNCONFIGURED_CONTACT, failed: FAILED_CONTACT });
}

function sendEmergency(d: EmergencyData, source: Source = "emergency-page"): Promise<SendResult> {
  return deliver(emergencyPayload(d, source), "emergency", { unconfigured: FAILED_EMERGENCY, failed: FAILED_EMERGENCY });
}

/* -------------------------------------------------------- submission flows */

/** What a Server Action does next: return the state, or redirect a plain HTML post. */
type Outcome<S> = { state: S; redirectTo: string | null };

/** No-JS success pages (post/redirect/get, so a refresh never sends twice). */
const SENT_PATHS = { lead: "/contact/sent", emergency: "/emergency/sent" } as const;

function errorState<F extends string>(
  values: FieldValues<F>,
  fieldErrors: FieldErrors<F>,
  formError: string | null,
): FormState<F> {
  return { status: "error", fieldErrors, formError, values, firstName: null, email: null, phone: null };
}

function success<F extends string>(
  enhanced: boolean,
  sentPath: string,
  who: { name?: string | null; email?: string | null; phone?: string | null },
): Outcome<FormState<F>> {
  const state: FormState<F> = {
    status: "success",
    fieldErrors: {},
    formError: null,
    values: {},
    firstName: firstNameOf(who.name) || null,
    email: who.email ?? null,
    phone: who.phone ?? null,
  };
  return { state, redirectTo: enhanced ? null : sentPath };
}

function logBot(form: string, verdict: Exclude<BotVerdict, null>) {
  console.info(`[leads] ${form}: dropped a submission (${verdict}).`);
}

const fromFormData = (formData: FormData) => (name: string) => formData.get(name);

/** /contact full form (Server Action `submitLead`). */
export async function processLead(formData: FormData, ip: string): Promise<Outcome<LeadState>> {
  const get = fromFormData(formData);
  const enhanced = get(ENHANCED_FIELD) === "1";
  const values = readValues(leadSpec, LEAD_FIELDS, get);

  const bot = botCheck(get);
  if (bot) {
    logBot("lead", bot);
    return success(enhanced, SENT_PATHS.lead, values);
  }
  const result = validateLead(values);
  if (!result.ok) return { state: errorState(values, result.fieldErrors, null), redirectTo: null };
  if (!rateLimit(CONTACT_LIMIT, ip)) return { state: errorState(values, {}, LIMITED_CONTACT), redirectTo: null };

  const sent = await sendLead(result.data, parseEntry(get(ENTRY_FIELD)), "contact-page");
  if (!sent.ok) return { state: errorState(values, {}, sent.error), redirectTo: null };
  return success(enhanced, SENT_PATHS.lead, result.data);
}

/** Home page quick form (Server Action `submitQuickLead`). */
export async function processQuickLead(formData: FormData, ip: string): Promise<Outcome<QuickLeadState>> {
  const get = fromFormData(formData);
  const enhanced = get(ENHANCED_FIELD) === "1";
  const values = readValues(quickLeadSpec, QUICK_LEAD_FIELDS, get);

  const bot = botCheck(get);
  if (bot) {
    logBot("quick lead", bot);
    return success(enhanced, SENT_PATHS.lead, values);
  }
  const result = validateQuickLead(values);
  if (!result.ok) return { state: errorState(values, result.fieldErrors, null), redirectTo: null };
  if (!rateLimit(CONTACT_LIMIT, ip)) return { state: errorState(values, {}, LIMITED_CONTACT), redirectTo: null };

  const sent = await sendQuickLead(result.data, parseEntry(get(ENTRY_FIELD)), "home-page");
  if (!sent.ok) return { state: errorState(values, {}, sent.error), redirectTo: null };
  return success(enhanced, SENT_PATHS.lead, result.data);
}

/** /emergency (Server Action `submitEmergency`). */
export async function processEmergency(formData: FormData, ip: string): Promise<Outcome<EmergencyState>> {
  const get = fromFormData(formData);
  const enhanced = get(ENHANCED_FIELD) === "1";
  const values = readValues(emergencySpec, EMERGENCY_FIELDS, get);

  const bot = botCheck(get);
  if (bot) {
    logBot("emergency", bot);
    return success(enhanced, SENT_PATHS.emergency, values);
  }
  const result = validateEmergency(values);
  if (!result.ok) return { state: errorState(values, result.fieldErrors, null), redirectTo: null };
  if (!rateLimit(EMERGENCY_LIMIT, ip)) {
    return { state: errorState(values, {}, LIMITED_EMERGENCY), redirectTo: null };
  }

  const sent = await sendEmergency(result.data, "emergency-page");
  if (!sent.ok) return { state: errorState(values, {}, sent.error), redirectTo: null };
  return success(enhanced, SENT_PATHS.emergency, result.data);
}
