/**
 * Canonical site URL — used by metadata, sitemap.xml, robots.txt, JSON-LD
 * and OG images.
 *
 * Priority:
 *   1. NEXT_PUBLIC_SITE_URL — set this in Vercel once the custom domain is
 *      attached to the project (e.g. https://oldsaybrookitsolutions.com).
 *   2. VERCEL_PROJECT_PRODUCTION_URL — the production *.vercel.app URL.
 *   3. VERCEL_URL — preview deployments.
 *   4. http://localhost:3000 — local.
 *
 * Today oldsaybrookitsolutions.com only 301-forwards to the vercel.app URL,
 * so pointing canonicals at it would canonicalise to a redirect. Set
 * NEXT_PUBLIC_SITE_URL only after the domain is added in Vercel.
 */
function resolve(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export const SITE_URL: string = resolve();

/** Absolute URL for a site path ("/pricing" → "https://…/pricing"). */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
