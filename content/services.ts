/**
 * What the studio sells, in one place. The header's Services menu, the home
 * page's services grid, the mobile menu and the footer all read this list.
 * Every price and promise is read from pricing.ts and site.ts, so nothing is
 * restated here: change a price there and it changes everywhere.
 *
 * Server only: client components receive the strings they need as props
 * (components/site/SiteHeader.tsx builds them).
 */

import { adOffers, express, ongoing, tiers } from "./pricing";
import { emergency } from "./site";

export type ServiceIcon = "site" | "express" | "ads" | "emergency";

export type Service = {
  id: "websites" | "express" | "ads" | "emergency";
  icon: ServiceIcon;
  href: string;
  name: string;
  /** One line, for menus. */
  note: string;
  /** A short paragraph, for the home page's card. */
  body: string;
  /** "From $1,499", "$500"… Omitted where there is no published price. */
  price?: string;
  priceNote?: string;
  cta: string;
};

const floor = [...tiers].sort((a, b) => a.fromPrice - b.fromPrice)[0]!;
const [staticAd, motionAd] = adOffers;
const anyHour = emergency.anyHour ? ", at any hour" : "";

export const services: Service[] = [
  {
    id: "websites",
    icon: "site",
    href: "/pricing#packages",
    name: "Custom websites",
    note: `Designed and built for your business. Fixed fee, from ${floor.priceLabel}.`,
    body: "A site designed around your business, not a template. You see a real mockup of your homepage before you sign anything, and the fee is fixed in writing.",
    price: `From ${floor.priceLabel}`,
    priceNote: "Fixed fee, in writing",
    cta: "Compare the packages",
  },
  {
    id: "express",
    icon: "express",
    href: "/pricing#express",
    name: express.name,
    note: `One finished page for ${express.priceLabel}${express.timeline ? `. ${express.timeline}.` : "."}`,
    body: express.forWhom,
    price: express.priceLabel,
    priceNote: express.timeline ?? "Flat price",
    cta: "What’s included",
  },
  {
    id: "ads",
    icon: "ads",
    href: "/ads",
    name: "Ads",
    note: `Made to order. Static sets ${staticAd.priceLabel}, motion ads ${motionAd.priceLabel}.`,
    body: "Made-to-order ads for your feeds: one design in five sizes, or a 15-second animated ad with music made for it. You run them from your own accounts.",
    price: `From ${staticAd.priceLabel}`,
    priceNote: `Motion ads ${motionAd.priceLabel}`,
    cta: "See the ads",
  },
  {
    id: "emergency",
    icon: "emergency",
    href: "/emergency",
    name: "Website emergency",
    note: `Site down or checkout broken? This line pages my phone${anyHour}.`,
    body: `A site that’s down, a broken checkout, exposed data or a security incident. The emergency line pages my phone${anyHour}.`,
    cta: "Open the emergency line",
  },
];

/** The three package names with their starting prices, for the websites card. */
export const packageFloors = tiers.map((t) => ({ id: t.id, name: t.name, price: t.priceLabel }));

/** After launch, in one line (the care plan's inclusions aren't published, so it stays a price). */
export const afterLaunch = {
  href: "/pricing#after-launch",
  name: "Care plans",
  note: `Optional, after launch. From ${ongoing.carePlanLabel}.`,
} as const;
