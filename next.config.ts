import type { NextConfig } from "next";
import path from "node:path";

const isDev = process.env.NODE_ENV === "development";
// Vercel injects its feedback toolbar (vercel.live) on preview deployments
// only. Allow it there so previews stay usable; production stays strict.
const isPreview = process.env.VERCEL_ENV === "preview";
const vercelLive = isPreview ? " https://vercel.live" : "";
// HTTPS-only directives go out only from Vercel, which always serves HTTPS.
// On a local `next start` (plain http://localhost) Safari honours
// upgrade-insecure-requests for localhost and rewrites every asset request
// to https://localhost, which doesn't exist, so the page renders unstyled.
const onVercel = process.env.VERCEL === "1";

// Static-friendly CSP (no nonces — nonces would force every page to render
// dynamically). Next's inline RSC bootstrap needs 'unsafe-inline' for
// scripts; everything else is locked to this origin.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${vercelLive}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  `connect-src 'self'${vercelLive}`,
  `frame-src 'self'${vercelLive}`,
  "object-src 'none'",
  "base-uri 'self'",
  // Stripe Checkout: a no-JS post to the Express Buy button gets a 303 to
  // Stripe's hosted page, and form-action also governs that redirect.
  "form-action 'self' https://checkout.stripe.com",
  "frame-ancestors 'none'",
  ...(onVercel ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  ...(onVercel
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];

// Once NEXT_PUBLIC_SITE_URL names the custom domain, the old vercel.app
// address 308s to it, so search engines consolidate everything on one host.
// Only the production alias: preview URLs (osits-site-git-…) keep working.
const VERCEL_APP_HOST = "osits-site.vercel.app";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
const hostRedirects =
  siteUrl && new URL(siteUrl).host !== VERCEL_APP_HOST
    ? [
        {
          source: "/:path*",
          has: [{ type: "host" as const, value: VERCEL_APP_HOST }],
          destination: `${siteUrl}/:path*`,
          permanent: true,
        },
      ]
    : [];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80],
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  async redirects() {
    return [
      ...hostRedirects,
      // Old single-page anchors and retired pages (SPEC §3). 308s.
      { source: "/founder", destination: "/about", permanent: true },
      { source: "/testimonials", destination: "/work", permanent: true },
      { source: "/industries", destination: "/work", permanent: true },
      { source: "/faq", destination: "/#faq", permanent: true },
      { source: "/lab", destination: "/work#concept-lab", permanent: true },
      // The first two lab projects were replaced on 2026-10-15 (SPEC: concept lab v2).
      { source: "/lab/the-tidemark", destination: "/lab/the-lanthorn", permanent: true },
      { source: "/lab/the-decade", destination: "/lab/brinewood", permanent: true },
      // The default Next.js favicon.ico is gone; legacy /favicon.ico requests
      // get the generated brand icon. Temporary, so a real .ico can replace it.
      { source: "/favicon.ico", destination: "/icon", permanent: false },
    ];
  },
};

export default nextConfig;
