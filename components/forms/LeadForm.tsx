import { LeadFormClient, type LeadFormProps } from "./LeadFormClient";
import { replyWindow } from "./copy";

/**
 * /contact: one form, three fieldsets, all visible (concept-A §6.7). Posts to
 * the `submitLead` Server Action through useActionState, so it works without
 * JavaScript; with JS it validates inline and swaps to a success panel.
 *
 * A Server Component: it reads the owner-stated reply window from
 * content/site.ts here and hands the client island a plain string, so the
 * claims' provenance never ships to the browser.
 */
export function LeadForm(props: LeadFormProps) {
  return <LeadFormClient {...props} replyWindow={replyWindow} />;
}
