/**
 * The last lab test of this site, shown on /colophon under "Last lab test".
 *
 * Fill this in only from a real run (for example Lighthouse in Chrome
 * DevTools, or PageSpeed Insights) and copy the numbers exactly as reported.
 * While it is null, /colophon renders no lab-test section at all.
 */

export type LabResults = {
  /** ISO date the test ran, e.g. "2026-09-22". */
  date: string;
  /** The tool and its version, e.g. "Lighthouse 12.8 (PageSpeed Insights)". */
  tool: string;
  /** The simulated device and network, e.g. "Mobile: emulated mid-range phone, slow 4G throttling". */
  device: string;
  /** Path of the page that was tested, e.g. "/". Optional. */
  page?: string;
  /** Category scores, 0–100, as reported. */
  scores: {
    performance: number;
    accessibility: number;
    bestPractices: number;
    seo: number;
  };
  metrics: {
    /** Largest Contentful Paint, in milliseconds. */
    lcp: number;
    /** Cumulative Layout Shift (unitless). */
    cls: number;
    /** Total Blocking Time, in milliseconds. */
    tbt: number;
  };
};

/**
 * Lighthouse 12.8.2 CLI, run 2026-12-09 against a production build
 * (`next build` + `next start`) of the redesigned site, served on the local
 * machine before deploying. Mobile form factor with DevTools throttling:
 * 150 ms RTT, ~1.6 Mbps down, 4× CPU slowdown. Three runs, all 99 / 100 /
 * 100 / 100; these are the middle run's metrics (LCP 1673–1683 ms across the
 * three), rounded up, never down. Re-run against the live site when the
 * domain is attached and replace these with its numbers.
 */
export const labResults: LabResults | null = {
  date: "2026-12-09",
  tool: "Lighthouse 12.8.2",
  device:
    "mobile emulation with slow-4G network throttling and a 4× slower CPU, against a production build of this site on my own machine, before deploying it",
  page: "/",
  scores: { performance: 99, accessibility: 100, bestPractices: 100, seo: 100 },
  metrics: { lcp: 1691, cls: 0, tbt: 24 },
};
