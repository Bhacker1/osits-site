/**
 * Resolve the canonical site URL.
 *
 * Priority:
 *   1. NEXT_PUBLIC_SITE_URL — set this in Vercel env once you have a
 *      custom domain (e.g. https://oldsaybrookitsolutions.com).
 *   2. VERCEL_PROJECT_PRODUCTION_URL — the auto-assigned *.vercel.app
 *      production URL (e.g. osits-site.vercel.app).
 *   3. VERCEL_URL — preview deploy URL.
 *   4. http://localhost:3000 — local dev.
 *
 * Used by metadata, sitemap.xml, robots.txt, and any code that needs
 * an absolute URL for the deployment.
 */
export const SITE_URL: string =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");
