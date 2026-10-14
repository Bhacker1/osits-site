/**
 * "How did you find me?" on both lead forms (optional). The answer goes with
 * the message, next to the link note from lib/visit-source.ts, so Beni can
 * see which free listings bring in work. Labels stay short so two fit per row
 * on a phone. The values are what lib/leads.ts and the form specs check
 * against; the labels are what visitors read.
 */
export const foundViaOptions = [
  { value: "google", label: "Google search" },
  { value: "maps", label: "Google Maps" },
  { value: "ai", label: "An AI like ChatGPT" },
  { value: "social", label: "Social media" },
  { value: "print", label: "Flyer or card" },
  { value: "referral", label: "Friend or client" },
  { value: "news", label: "In the news" },
  { value: "other", label: "Somewhere else" },
] as const;
