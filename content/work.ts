/**
 * Everything shown as "work". Every item says exactly what it is:
 *   client   — a real client's site (needs the client's consent to show)
 *   product  — something the owner builds and runs himself
 *   concept  — a site for a business that does not exist
 *   personal — a side project
 *
 * Proof slots (testimonial, metrics) are typed so nothing can be added
 * without a source and a date, and render nothing while empty.
 */

export type WorkKind = "client" | "product" | "concept" | "personal";

export type Metric = { label: string; value: string; source: string; measuredOn: string };
export type Testimonial = { quote: string; name: string; role: string; permissionOn: string };

export type Shot = {
  /** key into the page's static image imports */
  id: string;
  alt: string;
  caption: string;
  capturedOn: string;
  /** The page's real address, shown in the browser bar. Omitted when there is nothing to show yet. */
  url?: string;
  /** Text for the browser bar when there is no URL to show, e.g. "LeadForge store · pre-launch". */
  barLabel?: string;
};

export type ChangelogEntry = { date: string; label: string; text: string };

export type WorkItem = {
  slug: string;
  kind: WorkKind;
  title: string;
  /** short line for cards */
  summary: string;
  /** meta row: industry · town · year · stack */
  meta: string[];
  href: string;
  /** Client work: rendered only when consent.granted is true. */
  consent?: { granted: boolean; note: string };
  /**
   * Ship blockers on the client's own site. While a gate is false the case
   * study leaves out whatever depends on it (see WHW_GATES below).
   */
  gates?: { canonicalFixed: boolean };
  externalUrl?: string;
  externalLabel?: string;
  status?: "live" | "pre-launch" | "archived";
  disclaimer?: string;
  showOnHome: boolean;
  testimonial?: Testimonial;
  metrics?: Metric[];
};

export const KIND_LABEL: Record<WorkKind, string> = {
  client: "Client work",
  product: "My product",
  concept: "Concept · fictional business",
  personal: "Personal project",
};

/** Glyphs keep the kind readable in grayscale and forced-colors modes. */
export const KIND_GLYPH: Record<WorkKind, string> = {
  client: "●",
  product: "■",
  concept: "◌",
  personal: "◌",
};

/**
 * Whole Health Wellness: where her site can be linked today.
 *
 * Her domain, whole-health-wellness.com, is a GoDaddy masked forward: the
 * root is a <frameset> around the Vercel deployment and every deeper path
 * returns 404. Her site also still points its canonical URLs, sitemap,
 * robots.txt and structured data at wholehealthwellness.com, which is a
 * different business in Virginia (the fallback in her repo's src/lib/site.ts).
 *
 * canonicalFixed stays false until her site's canonicals point at her own
 * site (OWNER-CHECKLIST: attach the domain in Vercel, then set
 * NEXT_PUBLIC_SITE_URL, then `curl -s https://whole-health-wellness.com/ |
 * grep canonical` and `curl -I https://whole-health-wellness.com/services`).
 * While it is false:
 *   - every link, browser bar and schema url uses the deployment's own
 *     address, where every page answers;
 *   - the case study doesn't present her search setup as a highlight.
 */
const WHW_GATES = { canonicalFixed: false } satisfies NonNullable<WorkItem["gates"]>;
const WHW_DOMAIN_URL = "https://whole-health-wellness.com";
const WHW_DEPLOYMENT_URL = "https://whole-health-wellness.vercel.app";
const WHW_URL = WHW_GATES.canonicalFixed ? WHW_DOMAIN_URL : WHW_DEPLOYMENT_URL;

export const work: WorkItem[] = [
  {
    slug: "whole-health-wellness",
    kind: "client",
    title: "Whole Health Wellness",
    summary: "A 20-page site for an Old Saybrook counseling and personal-training practice.",
    meta: ["Health & wellness", "Old Saybrook, CT", "2026", "Next.js 16"],
    href: "/work/whole-health-wellness",
    consent: {
      // Owner confirmed on 2026-09-29 that he has Jennifer Higgins' written
      // OK to be named and shown, including her brand-shoot photos in screenshots.
      granted: true,
      note: "Client’s written consent confirmed by the owner, 2026-09-29.",
    },
    gates: WHW_GATES,
    externalUrl: WHW_URL,
    externalLabel: WHW_URL.replace(/^https:\/\//, ""),
    status: "live",
    showOnHome: true,
  },
  {
    slug: "the-tidemark",
    kind: "concept",
    title: "The Tidemark",
    summary:
      "A restaurant website you can click through: menu, reservations, hours and map. The restaurant is made up; the website works.",
    meta: ["Concept", "Restaurant", "Next.js · React · Motion"],
    href: "/lab/the-tidemark",
    disclaimer:
      "This is not a real restaurant. The Tidemark, its chef, menu and press quotes were invented for this demo, and the address and phone number are placeholders.",
    showOnHome: true,
  },
  {
    slug: "the-decade",
    kind: "personal",
    title: "THE DECADE",
    summary: "An interactive scroll through technology from 2000 to 2010.",
    meta: ["Personal project", "Vite · React 19 · GSAP"],
    href: "/lab/the-decade",
    externalUrl: "https://the-decade-2000s.vercel.app",
    externalLabel: "the-decade-2000s.vercel.app",
    disclaimer: "A personal project. Not affiliated with Apple or any company it mentions.",
    status: "live",
    showOnHome: true,
  },
  {
    slug: "the-lanthorn",
    kind: "concept",
    title: "The Lanthorn",
    summary:
      "A boutique inn you can walk through in 3D, lit by the real sun over Old Saybrook right now, with rooms you can pick and book. The inn is made up; the website works.",
    meta: ["Concept", "Inn", "Next.js · React · three.js"],
    href: "/lab/the-lanthorn",
    disclaimer:
      "This is not a real inn. The Lanthorn, its rooms, rates and availability were invented for this demo, and its address and phone number are placeholders. The light is real: it is calculated for Old Saybrook at the moment you visit.",
    showOnHome: true,
  },
  {
    slug: "brinewood",
    kind: "concept",
    title: "Brinewood Boardworks",
    summary:
      "A store where you design a wood paddleboard in real-time 3D, watch the price change as you build, and check out. The workshop is made up; the store works.",
    meta: ["Concept", "Online store", "Next.js · React · three.js"],
    href: "/lab/brinewood",
    disclaimer:
      "This is not a real business. Brinewood Boardworks, its boards, prices and lead times were invented for this demo. Nothing can be bought, and no payment details are taken.",
    showOnHome: true,
  },
  {
    slug: "leadforge",
    kind: "product",
    title: "LeadForge",
    summary:
      "A Mac app and the online store that will sell it: Stripe checkout, and license keys the app verifies itself.",
    meta: ["My product", "macOS app + Next.js store", "Pre-launch"],
    href: "/work/leadforge",
    // No outbound link until the store is taking orders.
    status: "pre-launch",
    showOnHome: false,
  },
];

export function visibleWork(): WorkItem[] {
  return work.filter((w) => w.kind !== "client" || w.consent?.granted === true);
}

export function workBySlug(slug: string): WorkItem | undefined {
  const item = work.find((w) => w.slug === slug);
  if (!item) return undefined;
  if (item.kind === "client" && item.consent?.granted !== true) return undefined;
  return item;
}

/** Facts for the Whole Health Wellness case study (from the project repo + live site). */
export const whw = {
  client: "Jennifer Higgins, Whole Health Wellness",
  practice: "Integrative mental-health counseling and personal training",
  where: "Old Saybrook, Connecticut",
  when: "May 31 – September 19, 2026",
  // 14 commits that changed the site; a 15th (7ed5d0e, June 12) only retriggered a deployment.
  updates: 14,
  stack: ["Next.js 16 (App Router)", "React 19", "TypeScript", "Tailwind CSS v4", "Motion"],
  pages: 20,
  seo: ["Structured data (LocalBusiness, Person, FAQPage)", "Sitemap", "Rules for AI search crawlers", "llms.txt"],
  sitemapTree: [
    { label: "Home" },
    { label: "About" },
    { label: "Services", children: ["Counseling", "Eating-disorder treatment", "Athletic-performance counseling"] },
    // The trainer pages aren't named here (SPEC §5: don't say whose claims were withheld).
    { label: "Personal training", children: ["Jennifer", "Second trainer"] },
    { label: "Testimonials" },
    { label: "Media" },
    { label: "Journal", children: ["6 posts"] },
    { label: "Supplements" },
    { label: "Contact" },
  ],
  // Every entry is backed by a commit in the project's history (git log, 2026-05-31 → 2026-09-19).
  changelog: [
    { date: "2026-05-31", label: "May 31", text: "Launched the production site. Redesigned the home page around Jennifer with a calm, editorial look suited to a private practice, and added her headshot to the home and About pages." },
    // The launch had placeholders ("[ADD PHONE]"), never made-up details. The same day's
    // search setup is only listed once her canonical URLs point at her own site.
    {
      date: "2026-06-01",
      label: "June 1",
      text: WHW_GATES.canonicalFixed
        ? "Added her phone and email. Set up search for both traditional search engines and AI answer engines: structured data, a sitemap and crawler rules."
        : "Added her phone and email.",
    },
    { date: "2026-06-12", label: "June 12", text: "Built the supplements page for her Thorne affiliate account, with FTC and FDA disclosures, and replaced placeholder images with her own photos." },
    { date: "2026-06-16", label: "June 16", text: "Added a journal with six posts and refined the services copy." },
    { date: "2026-07-22", label: "July 22", text: "Swapped the remaining stock photos for images from her brand shoot." },
    { date: "2026-08-25", label: "August 25", text: "Added her social profiles and the latest podcast episode to the media page." },
    { date: "2026-09-18", label: "September 18–19", text: "Added personal-training pages for Jennifer and a second trainer, both generated from one content file, and gave personal training equal footing with counseling across the site." },
  ] satisfies ChangelogEntry[],
  testimonial: undefined as Testimonial | undefined,
  metrics: [] as Metric[],
} as const;

/** LeadForge facts (from the owner's product repos). */
export const leadforge = {
  app: { lines: "about 65,000 lines", tests: "1,192 automated tests" },
  store: { pages: 27, apiRoutes: 16, tests: "181 automated tests" },
  payments: "Stripe checkout",
  licensing: "License keys minted on the server in TypeScript and verified by the Mac app’s own Swift code",
  status: "Pre-launch — not on sale yet",
} as const;
