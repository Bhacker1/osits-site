import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site-url";

/**
 * concept-A §4.5: everything public is crawlable; form endpoints and the ad
 * image routes are not. AI crawlers get an explicit group (a crawler that
 * matches a named group ignores "*", so the disallows are repeated).
 *
 * The owner wants the studio to be known to AI assistants (2026-09-29), so
 * the training crawlers are welcome too: what a model learned in training is
 * what it says when it answers without searching.
 */
const DISALLOW = ["/api/", "/ad/"];
const AI_BOTS = [
  // Search and user-triggered fetches (ChatGPT search, Claude, Perplexity)
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  // Training (ChatGPT, Claude, Gemini, Apple Intelligence, Common Crawl)
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOW },
      { userAgent: AI_BOTS, allow: "/", disallow: DISALLOW },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
