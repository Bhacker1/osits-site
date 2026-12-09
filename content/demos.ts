/**
 * The live demos: three working simulations of websites for businesses that
 * do not exist. Each one is a whole site at its own address, with a customer
 * side and an owner side, built to one of the three packages.
 *
 * The businesses, their town (Port Wren), their people, prices and phone
 * numbers are all invented; the names were checked against real businesses
 * on 2026-12-09. Everything a studio page says about a demo comes from
 * here. What a demo's own pages say lives with the demo, in
 * app/(sims)/demos/<slug>/.
 */
import { tierById, type TierId } from "./pricing";

export type DemoAccent = { label: string; value: string; ink: string };

export type Demo = {
  slug: string;
  /** The made-up business. */
  name: string;
  /** Completes "… is ___ I invented": "an oyster farm". */
  kind: string;
  /** One line for cards: what the business is. */
  line: string;
  tierId: TierId;
  /** What a visitor can do on the customer side. */
  customer: string[];
  /** What the same visit looks like from the owner's side. */
  owner: string[];
  /** Colours a visitor can swap in with their own name. */
  accents: DemoAccent[];
};

/** The made-up town all three businesses share. Not a real place. */
export const demoTown = "Port Wren";

export const demos: Demo[] = [
  {
    slug: "salt-hay",
    name: "Salt Hay Oyster Co.",
    kind: "an oyster farm",
    line: "An oyster farm that sells straight off its own dock.",
    tierId: "custom",
    customer: [
      "Shop the day’s harvest and fill a cart",
      "Pick a dock pickup window or a delivery day",
      "Check out and get an order number",
    ],
    owner: [
      "The order lands on the morning harvest sheet",
      "Hand orders over and mark them done",
      "Set tonight’s stock; the shop updates at once",
    ],
    accents: [
      { label: "Brine", value: "#1f5673", ink: "#ffffff" },
      { label: "Hay", value: "#855610", ink: "#ffffff" },
      { label: "Shell", value: "#8c3f4a", ink: "#ffffff" },
      { label: "Slate", value: "#33415c", ink: "#ffffff" },
    ],
  },
  {
    slug: "slack-tide",
    name: "Slack Tide Bouldering",
    kind: "a climbing gym",
    line: "A bouldering gym with classes, passes and a wall that changes every week.",
    tierId: "professional",
    customer: [
      "Book a seat in a class and watch the count change",
      "Buy a day pass and sign the waiver",
      "See which walls were reset this week",
    ],
    owner: [
      "The booking shows on the front desk and the class list",
      "Check climbers in; waivers are on file",
      "Edit the wall board and the notice yourself",
    ],
    accents: [
      { label: "Teal", value: "#0f766e", ink: "#ffffff" },
      { label: "Cobalt", value: "#2647c8", ink: "#ffffff" },
      { label: "Chalk", value: "#f2c230", ink: "#14161a" },
      { label: "Plum", value: "#6d3fa0", ink: "#ffffff" },
    ],
  },
  {
    slug: "burr-and-bevel",
    name: "Burr & Bevel",
    kind: "a knife and tool sharpening van",
    line: "A sharpening van that works a weekly route through five towns.",
    tierId: "essentials",
    customer: [
      "Count up your knives and tools for a price",
      "See where the van stops this week",
      "Send the request with your stop picked",
    ],
    owner: [
      "The request arrives with every item and the total",
      "Mark it replied or done",
      "Nothing to log into: it is a plain, fast site",
    ],
    accents: [
      { label: "Steel", value: "#2f5c8a", ink: "#ffffff" },
      { label: "Forest", value: "#2e6b4a", ink: "#ffffff" },
      { label: "Oxblood", value: "#7d2a2a", ink: "#ffffff" },
      { label: "Graphite", value: "#2b2f33", ink: "#ffffff" },
    ],
  },
];

export function demoBySlug(slug: string): Demo | undefined {
  return demos.find((d) => d.slug === slug);
}

export function demoHref(demo: Pick<Demo, "slug">, side: "customer" | "owner" = "customer"): string {
  return side === "owner" ? `/demos/${demo.slug}/owner` : `/demos/${demo.slug}`;
}

/** The package a demo was built to, from content/pricing.ts. */
export function demoTier(demo: Pick<Demo, "tierId">): { name: string; priceLabel: string } {
  const tier = tierById(demo.tierId);
  if (!tier) throw new Error(`Unknown tier "${demo.tierId}" for a demo.`);
  return { name: tier.name, priceLabel: tier.priceLabel };
}

/**
 * What the simulation kit needs (app/(sims)/demos/_kit/types.ts → SimInfo).
 * Plain JSON: it crosses from a server layout into the client provider.
 */
export function simInfo(slug: string) {
  const demo = demoBySlug(slug);
  if (!demo) throw new Error(`No demo with the slug "${slug}".`);
  return {
    slug: demo.slug,
    base: demoHref(demo),
    name: demo.name,
    kind: demo.kind,
    tier: demoTier(demo),
    accents: demo.accents,
  };
}
