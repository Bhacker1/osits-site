import { QuickLeadFormClient, type QuickLeadFormProps } from "./QuickLeadFormClient";
import { replyWindow } from "./copy";

/**
 * The home page's quick form (concept-A §5.8): name, email, business or
 * website, and what you need. Posts to the `submitQuickLead` Server Action,
 * works without JavaScript (a plain post lands on /contact/sent), and swaps
 * to a success panel in place with JS.
 *
 * A Server Component: it reads the owner-stated reply window from
 * content/site.ts here and hands the client island a plain string, so the
 * claims' provenance never ships to the browser.
 *
 * No required props. Place it inside a section that has its own heading
 * (e.g. “The light’s on.”): pass that heading's id as `labelledBy`, and the
 * error summary / success headings render as h3 by default.
 */
export function QuickLeadForm(props: QuickLeadFormProps = {}) {
  return <QuickLeadFormClient {...props} replyWindow={replyWindow} />;
}
