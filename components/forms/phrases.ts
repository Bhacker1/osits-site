import { brand, founder } from "../../content/brand";

/**
 * Client-safe sentence builders for the forms and their success panels.
 * Imports only content/brand.ts (display strings, no provenance), so a form's
 * JavaScript never carries content/site.ts. Anything that depends on an
 * owner-stated claim (the reply window, the emergency promises) is built on
 * the server in ./copy.ts and handed to the client form as a prop.
 */

/** “Got it, thanks, Sam.” */
export function thanksTitle(firstName: string | null): string {
  return firstName ? `Got it, thanks, ${firstName}.` : "Got it, thanks.";
}

/** “I’ll reply to you@x.com within 24 hours with a few times for a call.” */
export function replyPhrase(email: string | null, replyWindow: string): string {
  return `I’ll reply to ${email ?? "you"} ${replyWindow} with a few times for a call.`;
}

/** “If you don’t hear back within 15 minutes, call” (null when no time is promised). */
export function callbackPhrase(minutes: number | null): string | null {
  return minutes === null ? null : `If you don’t hear back within ${minutes} minutes, call`;
}

export const sendLabel = `Send to ${founder.firstName}`;
export const pageLabel = `Page ${founder.firstName} now`;
export const pagedTitle = `${founder.firstName} has been paged.`;
export const callLabel = `Call ${brand.phone.display}`;
