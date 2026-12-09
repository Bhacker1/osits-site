"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ipFromHeaders } from "@/lib/api-guard";
import { processEmergency, type EmergencyState } from "@/lib/leads";

/**
 * /emergency: pages Beni’s phone. Works without JavaScript (a plain post
 * redirects to /emergency/sent); with JS the form swaps to "Beni has been
 * paged." in place. Rate limit: 3 an hour per IP.
 */
export async function submitEmergency(_prev: EmergencyState, formData: FormData): Promise<EmergencyState> {
  const { state, redirectTo } = await processEmergency(formData, ipFromHeaders(await headers()));
  if (redirectTo) redirect(redirectTo);
  return state;
}
