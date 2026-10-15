/**
 * Typed schema.org JSON-LD builders. Server-rendered through
 * components/ui/JsonLd.tsx. Every fact comes from content/*.ts.
 *
 * Rules (concept-A §4.5): one @graph per page; no aggregateRating or review
 * (there are none); no street address; no birthDate/age; sameAs stays []
 * until real listings exist. FAQPage only where every question and answer is
 * visible on the page (/web-design-old-saybrook-ct): Google stopped showing
 * FAQ rich results for most sites in 2023, but Bing, which ChatGPT search
 * draws on, and AI answer engines still read it.
 */
import { absoluteUrl, SITE_URL } from "./site-url";
import { owner, serviceArea, site } from "../content/site";
import { summary } from "../content/local";
import { adOffers, express, ongoing, tiers, type Tier } from "../content/pricing";
import type { AdExample } from "../content/ads";
import { meta } from "../content/meta";
import { DEFAULT_OG_IMAGE } from "./metadata";

export type JsonLdNode = {
  "@type": string | string[];
  "@id"?: string;
  [key: string]: unknown;
};

export type JsonLdGraph = {
  "@context": "https://schema.org";
  "@graph": JsonLdNode[];
};

type Ref = { "@id": string };

export const ORG_ID = absoluteUrl("/#org");
export const WEBSITE_ID = absoluteUrl("/#website");
export const PERSON_ID = absoluteUrl("/#beni");
export const CATALOG_ID = absoluteUrl("/pricing#catalog");

const ref = (id: string): Ref => ({ "@id": id });

/** Wrap nodes in a single @graph document. */
export function graph(...nodes: JsonLdNode[]): JsonLdGraph {
  return { "@context": "https://schema.org", "@graph": nodes };
}

const priceRange = `${tiers[0]!.priceLabel}–${tiers[tiers.length - 1]!.priceLabel}+`;

/** The towns served in person (content/site.ts), then the state for remote work. */
function areaServed(): JsonLdNode[] {
  const state = { "@type": "State", name: site.state };
  return [
    ...serviceArea.towns.map((name) => ({ "@type": "City", name, containedInPlace: state })),
    { "@type": "State", name: site.state },
  ];
}

export function org(): JsonLdNode {
  return {
    "@type": "ProfessionalService",
    "@id": ORG_ID,
    name: site.name,
    legalName: site.legalName,
    url: SITE_URL,
    telephone: site.phone.schema,
    email: site.email,
    // The brand mark, from app/apple-icon.tsx (Google asks for ≥ 112px).
    logo: {
      "@type": "ImageObject",
      "@id": absoluteUrl("/#logo"),
      url: absoluteUrl("/apple-icon"),
      contentUrl: absoluteUrl("/apple-icon"),
      width: 180,
      height: 180,
      caption: site.name,
    },
    image: absoluteUrl(DEFAULT_OG_IMAGE.url),
    foundingDate: String(meta.foundingYear),
    founder: ref(PERSON_ID),
    // Locality only: the street address is deliberately never published.
    address: {
      "@type": "PostalAddress",
      addressLocality: site.town,
      addressRegion: site.stateAbbr,
      postalCode: site.postalCode,
      addressCountry: "US",
    },
    areaServed: areaServed(),
    description: summary,
    slogan: site.tagline,
    priceRange,
    knowsAbout: [
      "Web design",
      "Web development",
      "Website redesign",
      "Small business websites",
      "E-commerce websites",
      "Next.js",
      "React",
      "TypeScript",
      "Local SEO",
      "Structured data",
      "AI search optimization",
      "Website performance",
    ],
    sameAs: [],
    hasOfferCatalog: ref(CATALOG_ID),
  };
}

export function website(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: site.name,
    // Google's site-name system reads these: the short name used in titles
    // and the header, and the acronym the owner used on the previous site.
    alternateName: [site.shortName, site.acronym],
    inLanguage: meta.language,
    publisher: ref(ORG_ID),
  };
}

export function person(): JsonLdNode {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: owner.name,
    jobTitle: owner.role,
    worksFor: ref(ORG_ID),
    url: absoluteUrl("/about"),
    image: absoluteUrl("/img/beni-portrait-2.jpg"),
  };
}

type PageInput = { path: string; name: string; description?: string };

/** A WebPage node. `about` defaults to the studio. */
export function webPage({ path, name, description, about = ORG_ID }: PageInput & { about?: string }): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    ...(description && { description }),
    inLanguage: meta.language,
    isPartOf: ref(WEBSITE_ID),
    about: ref(about),
  };
}

/** Breadcrumbs for every non-home page. Items in order, home first is added for you. */
export function breadcrumbList(items: { name: string; path: string }[]): JsonLdNode {
  const all = [{ name: "Home", path: "/" }, ...items];
  const last = absoluteUrl(items[items.length - 1]?.path ?? "/");
  return {
    "@type": "BreadcrumbList",
    "@id": `${last}#breadcrumb`,
    itemListElement: all.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** /pricing — Express, the three packages and the care plan, from content/pricing.ts. */
export function offerCatalog(list: readonly Tier[] = tiers): JsonLdNode {
  const offers: JsonLdNode[] = list.map((t) => ({
    "@type": "Offer",
    name: t.name,
    url: absoluteUrl(`/pricing#${t.id}`),
    priceCurrency: "USD",
    priceSpecification: {
      "@type": "PriceSpecification",
      minPrice: t.fromPrice,
      priceCurrency: "USD",
    },
    itemOffered: {
      "@type": "Service",
      name: `${t.name} website`,
      description: t.forWhom,
      provider: ref(ORG_ID),
      areaServed: { "@type": "AdministrativeArea", name: site.state },
    },
  }));
  // Express is a flat price, so it gets `price`, not a minimum.
  offers.unshift({
    "@type": "Offer",
    name: express.name,
    url: absoluteUrl(`/pricing#${express.id}`),
    price: express.price,
    priceCurrency: "USD",
    itemOffered: {
      "@type": "Service",
      name: express.checkoutName,
      description: express.forWhom,
      provider: ref(ORG_ID),
    },
  });
  offers.push({
    "@type": "Offer",
    name: "Care plan",
    url: absoluteUrl("/pricing"),
    priceCurrency: "USD",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      minPrice: ongoing.carePlanFrom,
      priceCurrency: "USD",
      unitCode: "MON",
    },
    itemOffered: { "@type": "Service", name: "Website care plan", provider: ref(ORG_ID) },
  });
  return {
    "@type": "OfferCatalog",
    "@id": CATALOG_ID,
    name: "Website packages",
    itemListElement: offers,
  };
}

/** The ads sold on /ads: flat prices, bought online. */
export function adOfferCatalog(): JsonLdNode {
  return {
    "@type": "OfferCatalog",
    "@id": absoluteUrl("/ads#catalog"),
    name: "Ads",
    itemListElement: adOffers.map((o) => ({
      "@type": "Offer",
      name: o.name,
      url: absoluteUrl(`/ads#${o.id}`),
      price: o.price,
      priceCurrency: "USD",
      itemOffered: {
        "@type": "Service",
        name: o.checkoutName,
        description: o.forWhom,
        serviceType: "Advertising design",
        provider: ref(ORG_ID),
      },
    })),
  };
}

/** An example ad shown on a page, with its file, poster and length. */
export function videoObject(path: string, v: AdExample): JsonLdNode {
  const pageUrl = absoluteUrl(path);
  return {
    "@type": "VideoObject",
    "@id": `${pageUrl}#video-${v.slug}`,
    name: `${v.title}, an ad for ${site.name}`,
    description: v.idea,
    contentUrl: absoluteUrl(v.src),
    thumbnailUrl: absoluteUrl(v.poster),
    uploadDate: v.created,
    duration: `PT${v.duration}S`,
    width: v.width,
    height: v.height,
    creator: ref(ORG_ID),
    mainEntityOfPage: pageUrl,
  };
}

type CreativeWorkInput = PageInput & {
  /** Canonical URL of the work itself (a client's live site), if any. */
  workUrl?: string;
  additionalType?: string;
  dateCreated?: string;
  dateModified?: string;
  /** e.g. "Concept" or "Personal project" for lab items. */
  status?: string;
  /** What the work is about, e.g. { "@type": "LocalBusiness", name: "…" }. */
  about?: JsonLdNode;
  keywords?: string[];
};

export function creativeWork(input: CreativeWorkInput): JsonLdNode {
  const pageUrl = absoluteUrl(input.path);
  return {
    "@type": "CreativeWork",
    "@id": `${pageUrl}#work`,
    name: input.name,
    ...(input.description && { description: input.description }),
    url: input.workUrl ?? pageUrl,
    mainEntityOfPage: pageUrl,
    creator: ref(ORG_ID),
    ...(input.additionalType && { additionalType: input.additionalType }),
    ...(input.dateCreated && { dateCreated: input.dateCreated }),
    ...(input.dateModified && { dateModified: input.dateModified }),
    ...(input.status && { creativeWorkStatus: input.status }),
    ...(input.about && { about: input.about }),
    ...(input.keywords && { keywords: input.keywords.join(", ") }),
  };
}

/** Own products. No offers or price until it is actually on sale. */
export function softwareApplication(
  input: PageInput & { operatingSystem: string; applicationCategory: string },
): JsonLdNode {
  const pageUrl = absoluteUrl(input.path);
  return {
    "@type": "SoftwareApplication",
    "@id": `${pageUrl}#app`,
    name: input.name,
    ...(input.description && { description: input.description }),
    url: pageUrl,
    operatingSystem: input.operatingSystem,
    applicationCategory: input.applicationCategory,
    creator: ref(ORG_ID),
  };
}

export function contactPage({ path, name, description }: PageInput): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": "ContactPage",
    "@id": `${url}#webpage`,
    url,
    name,
    ...(description && { description }),
    inLanguage: meta.language,
    isPartOf: ref(WEBSITE_ID),
    about: ref(ORG_ID),
  };
}

export function profilePage({ path, name, description }: PageInput): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": "ProfilePage",
    "@id": `${url}#webpage`,
    url,
    name,
    ...(description && { description }),
    inLanguage: meta.language,
    isPartOf: ref(WEBSITE_ID),
    mainEntity: ref(PERSON_ID),
  };
}

/** A service offered in a place (the local page). Prices come from the catalog. */
export function service({ path, name, description }: PageInput): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    ...(description && { description }),
    serviceType: "Web design",
    url,
    provider: ref(ORG_ID),
    areaServed: areaServed(),
    hasOfferCatalog: ref(CATALOG_ID),
  };
}

/** FAQPage. Only for questions and answers shown word for word on the page. */
export function faqPage(path: string, items: readonly { q: string; a: string }[]): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    isPartOf: ref(WEBSITE_ID),
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
