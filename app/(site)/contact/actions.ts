"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ipFromHeaders } from "@/lib/api-guard";
import { processLead, processQuickLead, type LeadState, type QuickLeadState } from "@/lib/leads";

/**
 * Lead forms. Both work without JavaScript: a plain HTML post runs the same
 * action, re-renders the page with errors, or redirects to /contact/sent on
 * success. With JS, useActionState gets the state back and the form swaps to
 * its success panel in place. These actions are the only way a lead gets in
 * (there are no JSON endpoints); lib/leads.ts runs the bot checks, the rate
 * limit and the same validation the browser ran.
 */

/** /contact: the full project form (three fieldsets). */
export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  const { state, redirectTo } = await processLead(formData, ipFromHeaders(await headers()));
  if (redirectTo) redirect(redirectTo);
  return state;
}

/** Home page: name, email, business or website, message. */
export async function submitQuickLead(_prev: QuickLeadState, formData: FormData): Promise<QuickLeadState> {
  const { state, redirectTo } = await processQuickLead(formData, ipFromHeaders(await headers()));
  if (redirectTo) redirect(redirectTo);
  return state;
}
