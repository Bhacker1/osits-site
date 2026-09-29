import type { Metadata } from "next";
import { site } from "../content/site";
import { tiers } from "../content/pricing";
import { meta } from "../content/meta";

/**
 * Per-route metadata. The root layout sets title.template "%s · Old Saybrook IT",
 * so pass the bare title (concept-A §4.4) and the suffix is added for you.
 *
 * Next merges metadata shallowly: a page that sets openGraph replaces the
 * layout's openGraph entirely, including the file-based /opengraph-image.
 * That is why this helper always writes the OG/Twitter image explicitly.
 * If a route has its own opengraph-image.tsx, pass `ogImage: null` so the
 * file-based image is used instead.
 */

export type OgImage = { url: string; width?: number; height?: number; alt?: string; type?: string };

const fromPrice = [...tiers].sort((a, b) => a.fromPrice - b.fromPrice)[0]!.priceLabel;

/**
 * The site-wide card's alt text: what app/opengraph-image.tsx draws (name,
 * tagline, place, price floor). app/opengraph-image.tsx should export this
 * as its `alt` so the two can never drift.
 */
export const DEFAULT_OG_ALT = `${site.name}: ${site.tagline} Web design in ${site.town}, ${site.state}, with fixed prices from ${fromPrice}.`;

/** FNV-1a, 32-bit, base 36: a short, stable fingerprint for a cache-busting query. */
function fingerprint(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/**
 * The root app/opengraph-image.tsx card, for every route without its own.
 *
 * Why not Next's own hashed URL (`/opengraph-image?<hash>`, which only the
 * 404 page gets): Next does not expose it to code. The metadata image loader
 * computes it at build time from the .tsx file's source, and it is only
 * attached when a route leaves `openGraph.images` unset, which pageMetadata
 * can't do for nested routes (see above). It also would not change when the
 * card's content does: the price comes from content/pricing.ts, so editing a
 * price leaves the .tsx source, and its hash, untouched.
 *
 * Instead the query is a fingerprint of everything the card shows (the alt
 * text spells all of it out) plus meta.contentUpdatedOn, so Facebook,
 * LinkedIn and Slack fetch a fresh card whenever its text changes, or when
 * the date is bumped after a design change. The route ignores the query.
 */
export const DEFAULT_OG_IMAGE: OgImage = {
  url: `/opengraph-image?v=${fingerprint(`${DEFAULT_OG_ALT}|${meta.contentUpdatedOn}`)}`,
  width: 1200,
  height: 630,
  alt: DEFAULT_OG_ALT,
  type: "image/png",
};

export type PageMetadataInput = {
  /** Bare title, e.g. "Website pricing, fixed fee from $1,499". */
  title: string;
  description: string;
  /** Route path, e.g. "/pricing". Becomes the canonical URL and og:url. */
  path: string;
  /** Adds robots noindex (follow stays on). */
  noindex?: boolean;
  /** Image URL or object; null = let a route-level opengraph-image file apply. */
  ogImage?: string | OgImage | null;
  /** Use the title as-is, without the " · Old Saybrook IT" suffix (the home page). */
  absoluteTitle?: boolean;
  /** og:type — "website" (default) or "article"/"profile". */
  ogType?: "website" | "article" | "profile";
};

export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
  ogImage,
  absoluteTitle = false,
  ogType = "website",
}: PageMetadataInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} · ${site.shortName}`;
  const image: OgImage | undefined =
    ogImage === null ? undefined : typeof ogImage === "string" ? { url: ogImage } : (ogImage ?? DEFAULT_OG_IMAGE);

  const metadata: Metadata = {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: ogType,
      locale: meta.locale,
      siteName: site.name,
      url: path,
      title: fullTitle,
      description,
      ...(image && { images: [image] }),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(image && { images: [image] }),
    },
  };
  // Only set robots when overriding; an explicit undefined would wipe the
  // layout's robots defaults during Next's shallow merge.
  if (noindex) metadata.robots = { index: false, follow: true };
  return metadata;
}
