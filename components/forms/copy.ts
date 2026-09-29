import "server-only";
import { claims, emergency } from "../../content/site";
import { callbackPhrase, replyPhrase } from "./phrases";

/**
 * Sentence fragments built from content/site.ts, so the forms, the success
 * panels and the /contact and /emergency pages never restate a fact by hand.
 *
 * Server only: site.ts carries each claim's provenance, which must not reach
 * a visitor's JavaScript. Client forms get these strings as props from their
 * server wrappers (QuickLeadForm.tsx, LeadForm.tsx, EmergencyForm.tsx) and
 * build the rest from ./phrases.ts.
 */

/** “within 24 hours”, from the owner-stated reply claim (“Replies within 24 hours”). */
export const replyWindow = claims.reply24h.text.replace(/^Replies\s+/i, "");

/** “I’ll reply to you@x.com within 24 hours with a few times for a call.” */
export function replyLine(email: string | null): string {
  return replyPhrase(email, replyWindow);
}

/** “If you don’t hear back within 15 minutes, call” (null when the owner has not promised a time). */
export const callbackLine: string | null = callbackPhrase(emergency.callbackMinutes);

/** “This form pages my phone right away, at any hour.” */
export const pagesLine = `This form pages my phone right away${emergency.anyHour ? ", at any hour" : ""}.`;

export { pagedTitle } from "./phrases";
