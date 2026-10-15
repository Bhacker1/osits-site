/**
 * Site-level constants that are not business claims (added by the
 * Foundation agent; the other content files stay the source of facts).
 */
export const meta = {
  /** Year the LLC was registered — matches claims.llc in site.ts (CT registry, 2024-09-29). */
  foundingYear: 2024,
  /**
   * Last date the page content changed. Used as sitemap.xml lastModified so
   * the sitemap does not claim every page changed on every request.
   * Bump it when you edit copy.
   */
  contentUpdatedOn: "2026-10-15",
  locale: "en_US",
  language: "en-US",
} as const;
