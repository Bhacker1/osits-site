/**
 * Single source for prices: home rate card, /pricing, Offer schema, the
 * lead form's budget chips, and the package finder. Numbers are the
 * owner's published prices — never invent new ones here.
 */

export type TierId = "essentials" | "professional" | "custom";

export type Tier = {
  id: TierId;
  name: string;
  fromPrice: number;
  priceLabel: string;
  forWhom: string;
  goodFor: string;
  timeline: string;
  support: string;
  inclusions: string[];
  recommended?: boolean;
};

export const tiers: Tier[] = [
  {
    id: "essentials",
    name: "Essentials",
    fromPrice: 1499,
    priceLabel: "$1,499",
    forWhom: "For a small business that needs a clean, fast site.",
    goodFor: "Restaurants, trades and service businesses that need a proper site.",
    timeline: "Typically 2–3 weeks",
    support: "30 days of support after launch",
    inclusions: [
      "Up to 5 custom pages",
      "Mobile-first design",
      "Contact form and map",
      "Local SEO and schema markup",
      "Fast edge hosting, set up for you",
      "30 days of support after launch",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    fromPrice: 3499,
    priceLabel: "$3,499",
    forWhom: "For a business that wants to edit its own site and take bookings or payments.",
    goodFor: "Businesses that take bookings or want to edit their own site.",
    timeline: "Typically 4–6 weeks",
    support: "90 days of support after launch",
    recommended: true,
    inclusions: [
      "Up to 15 pages",
      "Edit it yourself with a content editor (Sanity or Payload)",
      "Booking, payments or email-automation integration",
      "Custom motion",
      "Full SEO and AI-search optimization",
      "Analytics and a monthly report",
      "90 days of support after launch",
    ],
  },
  {
    id: "custom",
    name: "Custom",
    fromPrice: 9500,
    priceLabel: "$9,500",
    forWhom: "For when the website is the business: web apps, online stores and multi-site setups.",
    goodFor: "Online stores, member logins, dashboards and anything app-like.",
    timeline: "Typically 8+ weeks",
    support: "12 months of priority support",
    inclusions: [
      "Web apps and e-commerce",
      // Owner-sourced: the previous site's FAQ said Professional and Custom
      // builds come with the content editor. Whether Custom includes
      // everything else in Professional is on OWNER-CHECKLIST.md.
      "Edit it yourself with a content editor (Sanity or Payload)",
      "Multi-site setups",
      "Logins, accounts and dashboards",
      "Payments (Stripe, Square or custom)",
      "A staging site and automated deploys (CI/CD)",
      "12 months of priority support",
    ],
  },
];

/**
 * Express: the one thing a visitor can buy online (Stripe Checkout, see
 * lib/stripe.ts). A flat price paid up front, not a "from" price, so it is
 * kept out of `tiers` and the package finder. Price, scope lines, refund
 * line and the 24-hour turnaround confirmed by the owner 2026-10-13
 * (OWNER-CHECKLIST.md §5). Set `timeline` to null to drop the promise; the
 * card then renders no turnaround.
 */
export const express = {
  id: "express",
  name: "Express",
  price: 500,
  priceLabel: "$500",
  forWhom: "A finished website for simple or urgent projects. One page, a flat price, paid online.",
  timeline: "Live within 24 hours of getting your content" as string | null,
  inclusions: [
    "One page, designed and built for your business",
    "Written from the text, logo and photos you send",
    "Mobile-first and fast",
    "Tap-to-call, email and directions",
    "Set up on hosting in your name",
    "You own the code",
  ],
  notIncluded: "More pages, a content editor, bookings or payments start at Essentials.",
  refund: "Before I start, I check your project fits. If it doesn’t, I refund you in full.",
  /** What the card statement and the Stripe product say. */
  checkoutName: "Express website (one page)",
} as const;

/**
 * Ads: made-to-order ad creative, bought online like Express (Stripe
 * Checkout) and shown on /ads. Flat prices paid up front. Prices, scope, the
 * 3-day first cut and two rounds of changes chosen by the owner 2026-10-15
 * (OWNER-CHECKLIST.md §6). The buyer runs the ads from their own accounts,
 * so ad spend is never included.
 */
export const adOffers = [
  {
    id: "ad-static",
    name: "Static ad set",
    price: 150,
    priceLabel: "$150",
    forWhom: "One ad design for your business, sized for feeds, stories and link shares.",
    inclusions: [
      "One ad design, made for your business",
      "Five sizes: 1080×1080, 1080×1350, 1080×1920, 1200×628 and 1200×1200",
      "Written from the offer, logo and photos you send",
      "PNG files, ready to post or run",
    ],
    checkoutName: "Static ad set (one design, five sizes)",
  },
  {
    id: "ad-motion",
    name: "Motion ad",
    price: 450,
    priceLabel: "$450",
    forWhom: "A 15-second animated ad for Reels, Stories, TikTok and Shorts, with music made for it.",
    inclusions: [
      "A 15-second animated ad, vertical (1080×1920)",
      "Original music and sound design, made for your ad",
      "A cover image for the feed",
      "Written from the offer, logo and photos you send",
      "An MP4 file, ready to post or run",
    ],
    checkoutName: "Motion ad (15 seconds, vertical)",
  },
] as const;

export type AdOffer = (typeof adOffers)[number];

/** What both ad offers share. Set `timeline` to null to drop the promise. */
export const adTerms = {
  timeline: "First cut within 3 days of getting your content" as string | null,
  revisions: "Two rounds of changes",
  refund: "Before I start, I check your ad fits. If it doesn’t, I refund you in full.",
  adSpend: "Ad spend isn’t included: you post or run the ad from your own accounts, and the platform bills you directly.",
  bigger: "Longer, widescreen or multi-ad campaigns are quoted on a free call.",
} as const;

/** Everything Stripe Checkout can sell. `metadata[offer]` on a session is one of these ids. */
export const buyable = [express, ...adOffers] as const;
export type BuyableId = (typeof buyable)[number]["id"];

export function buyableById(id: unknown): (typeof buyable)[number] | undefined {
  return buyable.find((o) => o.id === id);
}

export const ongoing = {
  carePlanFrom: 199,
  carePlanLabel: "$199/month",
  hostingLabel: "$0–20/month",
  /** Care-plan inclusions: owner has not supplied these yet — render nothing while empty. */
  carePlanInclusions: [] as string[],
} as const;

export const guarantees = [
  {
    id: "mockup",
    title: "A free call and a real mockup first.",
    body: "A 30-minute call and a real mockup of your homepage before you sign anything. If you don’t love it, walk away.",
  },
  {
    id: "fixed",
    title: "Fixed fee, in writing.",
    body: "A flat fee with every line item, signed before work starts. No surprise change orders.",
  },
  {
    id: "satisfaction",
    title: "30-day satisfaction guarantee.",
    // Wording spelled out for the owner to confirm (OWNER-CHECKLIST.md):
    // who asks, by when, what is refunded, and where its amount is written.
    body: "If, within 30 days of launch, you tell me your new site isn’t materially better than what you had, I refund the final milestone. Its amount is in your proposal.",
  },
] as const;

/** "$1,499" → "$1,500": budget ranges read in round hundreds. */
function roughly(price: number): string {
  return `$${(Math.round(price / 100) * 100).toLocaleString("en-US")}`;
}

function roughlyFrom(id: TierId): string {
  const tier = tiers.find((t) => t.id === id);
  if (!tier) throw new Error(`content/pricing.ts: missing tier "${id}"`);
  return roughly(tier.fromPrice);
}

const essentialsFrom = roughlyFrom("essentials");
const professionalFrom = roughlyFrom("professional");
const customFrom = roughlyFrom("custom");

/**
 * Lead-form budget chips, mapped to tiers so ?plan= can preselect one. The
 * ranges run from one package's starting price to the next, so every budget
 * from Essentials up has an option (no gaps). "About" on the first: the
 * prices are rounded to the nearest hundred ($1,499 reads as $1,500). The
 * values are the tier ids: the forms, lib/lead-fields.ts and ?plan= depend
 * on them.
 */
export const budgetOptions = [
  { value: "essentials", label: `About ${essentialsFrom}–${professionalFrom} (Essentials)` },
  { value: "professional", label: `${professionalFrom}–${customFrom} (Professional)` },
  { value: "custom", label: `${customFrom} and up (Custom)` },
  { value: "unsure", label: "Not sure yet" },
] as const;

export const timelineOptions = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-3", label: "In 1–3 months" },
  { value: "3-6", label: "In 3–6 months" },
  { value: "exploring", label: "Just exploring" },
] as const;

export const industryOptions = [
  { value: "restaurant", label: "Restaurant or hospitality" },
  { value: "marine", label: "Marina, charter or marine" },
  { value: "wellness", label: "Health and wellness" },
  { value: "trades", label: "Trades or contractor" },
  { value: "professional", label: "Professional services" },
  { value: "retail", label: "Shop or e-commerce" },
  { value: "other", label: "Something else" },
] as const;

/**
 * A line-item estimate builder is deliberately not built: the owner has not
 * published a rate card. Keep this null until he does.
 */
export const RATE_CARD = null;

export function tierById(id: string | undefined | null): Tier | undefined {
  return tiers.find((t) => t.id === id);
}
