import { EmergencyFormClient, type EmergencyFormProps } from "./EmergencyFormClient";
import { callbackLine } from "./copy";

/**
 * /emergency (concept-A §6.8): a single step. The page itself is the warning,
 * and a required checkbox confirms it’s a real emergency, so the flow is the
 * same with or without JavaScript. Posts to `submitEmergency`.
 *
 * A Server Component: it reads the owner-stated callback promise from
 * content/site.ts here and hands the client island a plain string, so the
 * claims' provenance never ships to the browser.
 */
export function EmergencyForm(props: EmergencyFormProps) {
  return <EmergencyFormClient {...props} callbackLine={callbackLine} />;
}
