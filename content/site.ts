/**
 * The studio's facts — the ONLY place business facts live.
 *
 * Every string a visitor can read about the business comes from here (or
 * from pricing.ts / work.ts). Claims are tagged by where they come from:
 *   - "verified":      independently checked (source noted)
 *   - "owner-stated":  published by the owner on the previous site; the
 *                      owner must re-confirm (see OWNER-CHECKLIST.md)
 * scripts/honesty-check.mjs prints every owner-stated claim on each build.
 *
 * Server only in practice: client components import content/brand.ts instead,
 * so the provenance below never reaches a visitor's browser.
 */

import { brand, founder } from "./brand";

export { brand, founder };

/**
 * name, shortName, tagline, town, stateAbbr, phone and email live in
 * content/brand.ts (client-safe, no provenance) and are spread in here, so
 * `site.name` etc. keep working and each fact is still written once.
 */
export const site = {
  ...brand,
  legalName: "Old Saybrook IT Solutions LLC",
  /** Short form the owner used on the previous site (its large "OSITS" wordmark). */
  acronym: "OSITS",
  descriptor: "Web design · Old Saybrook, Connecticut",
  state: "Connecticut",
  postalCode: "06475",
  // The street address is deliberately never published.
  customDomain: "oldsaybrookitsolutions.com",
} as const;

export const owner = {
  ...founder,
  role: "Founder",
  /** Shown on /about. The honesty check fails the build when ageConfirmedOn is > 330 days old. */
  age: 17,
  ageConfirmedOn: "2026-12-09",
} as const;

export type ClaimStatus = "verified" | "owner-stated";

export const claims = {
  llc: {
    text: "Registered Connecticut LLC, established 2024",
    status: "verified" as ClaimStatus,
    source: "CT business registry record (incorporated 2024-09-29)",
  },
  insured: {
    text: "Carries liability insurance",
    status: "owner-stated" as ClaimStatus,
    source: "Previous site FAQ + contact header",
  },
  yearsCoding: {
    text: "5+ years writing code",
    status: "owner-stated" as ClaimStatus,
    source: "Previous site founder stats",
  },
  reply24h: {
    text: "Replies within 24 hours",
    status: "owner-stated" as ClaimStatus,
    source: "Previous site contact section + FAQ",
  },
  emergencyAnyHour: {
    text: "Emergency form pages Beni’s phone regardless of the hour",
    status: "owner-stated" as ClaimStatus,
    source: "Previous site emergency modal",
  },
  emergencyCallback15: {
    text: "If no call back within 15 minutes, call directly",
    status: "owner-stated" as ClaimStatus,
    source: "Previous site emergency confirmation",
  },
} as const;

/**
 * Availability line. Modes:
 *  - "open":   "Taking new projects" (default — makes no start-date promise)
 *  - "auto":   "Now booking {Month} starts", computed from today + lead time
 *  - "paused": "Not taking new projects right now"
 * Switch to "auto" only once you're happy to promise a start month.
 */
export const availability: { mode: "open" | "auto" | "paused"; leadTimeDays: number } = {
  mode: "open",
  leadTimeDays: 14,
};

/** Emergency line promises, from the owner's previous site. Flip if they change. */
export const emergency = {
  anyHour: true,
  callbackMinutes: 15 as number | null,
  situations: [
    "Your website is completely down",
    "Checkout or payments are broken right now",
    "Customer data may be exposed",
    "There’s an active security incident",
  ],
} as const;

/**
 * Optional credits — render only when set. The shoreline photo is off the
 * site (2026-09-29, license unconfirmed; the file is in withheld/, unserved),
 * so its credit renders nowhere until a photo the owner took replaces it.
 */
export const credits: { shorelinePhoto: string | null; portraits: string | null } = {
  shorelinePhoto: null,
  portraits: null,
};

export const serviceArea = {
  inPerson: "the Connecticut shoreline",
  remote: true,
  /**
   * Towns where the owner meets clients in person, nearest first. Rendered on
   * /web-design-old-saybrook-ct, in llms.txt and as areaServed in the JSON-LD.
   * OWNER-CHECKLIST: confirm this is the list you're happy to drive to.
   * Keep it to towns you actually serve: a list padded for search reads as spam.
   */
  towns: [
    "Old Saybrook",
    "Westbrook",
    "Essex",
    "Old Lyme",
    "Deep River",
    "Lyme",
    "Clinton",
    "Chester",
    "Killingworth",
    "East Lyme",
    "Madison",
  ],
} as const;

/**
 * The header's plain links. "Services" sits after Live demos as a
 * menu of its own (content/services.ts): websites, Express, ads and the
 * emergency line, each with its price. The footer lists every page.
 */
export const nav = [
  { href: "/work", label: "Work" },
  { href: "/demos", label: "Live demos" },
  { href: "/pricing", label: "Pricing" },
  { href: "/process", label: "Process" },
  { href: "/about", label: "About" },
] as const;
