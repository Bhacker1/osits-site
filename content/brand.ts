/**
 * Client-safe brand constants: display strings only.
 *
 * Client components (the mobile menu's lockup, the forms) import this file,
 * never content/site.ts. site.ts carries each claim's provenance (verified vs
 * owner-stated, and where it came from), and none of that belongs in a
 * visitor's JavaScript. content/site.ts re-exports these values, so every
 * fact still lives in exactly one place.
 *
 * Nothing here may carry a status, a source or a confirmation date.
 */

export const brand = {
  name: "Old Saybrook IT Solutions",
  shortName: "Old Saybrook IT",
  tagline: "Websites for the shoreline, built to be found.",
  town: "Old Saybrook",
  stateAbbr: "CT",
  phone: {
    display: "(860) 510-8692",
    tel: "+18605108692",
    schema: "+1-860-510-8692",
    /** Owner to confirm the line takes texts (OWNER-CHECKLIST); the hero says "Call or text" only when true. */
    texts: false as boolean,
  },
  email: "beni@oldsaybrookitsolutions.com",
} as const;

/** The owner's name as shown on the site (site.ts → owner adds role and age). */
export const founder = {
  name: "Beni Misenti",
  firstName: "Beni",
} as const;
