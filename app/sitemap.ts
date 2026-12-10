import type { MetadataRoute } from "next";
import { absoluteUrl } from "../lib/site-url";
import { visibleWork } from "../content/work";
import { meta } from "../content/meta";

/**
 * Real, indexable routes only (no #fragments, no noindex pages such as
 * /contact/sent or /emergency, no /ad/*, and none of the live demos under /demos/<slug>: those businesses do not exist). Work pages come from content, so a
 * client case study appears only while its consent flag is granted.
 * lastModified is a fixed content date (content/meta.ts), not "now".
 */
const STATIC_ROUTES = [
  "/",
  "/web-design-old-saybrook-ct",
  "/work",
  "/demos",
  "/pricing",
  "/ads",
  "/process",
  "/about",
  "/contact",
  "/privacy",
  "/colophon",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const workRoutes = visibleWork().map((w) => w.href);
  const routes = [...new Set([...STATIC_ROUTES, ...workRoutes])];
  return routes.map((path) => ({
    url: absoluteUrl(path),
    lastModified: meta.contentUpdatedOn,
  }));
}
