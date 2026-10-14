import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import { SITE_URL, absoluteUrl } from "../lib/site-url";
import { graph, org, person, website } from "../lib/schema";
import { DEFAULT_OG_IMAGE } from "../lib/metadata";
import { owner, site } from "../content/site";
import { tiers } from "../content/pricing";
import { meta } from "../content/meta";
import { SiteHeader } from "../components/site/SiteHeader";
import { SiteFooter } from "../components/site/SiteFooter";
import { JsonLd } from "../components/ui/JsonLd";
import { EntryNote } from "../components/site/EntryNote";

const HOME_TITLE = `Web Design in ${site.town}, ${site.stateAbbr} | ${site.name}`;
// concept-A §4.4 (149 chars).
const DESCRIPTION = `Fast, easy-to-find websites for Connecticut shoreline businesses, designed and built by ${owner.name}. Fixed prices from ${tiers[0]!.priceLabel}, and you own the code.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: `%s · ${site.shortName}`,
  },
  description: DESCRIPTION,
  applicationName: site.name,
  authors: [{ name: owner.name, url: absoluteUrl("/about") }],
  creator: owner.name,
  publisher: site.legalName,
  // No canonical or og:url here on purpose: they would be inherited by any
  // route that forgets to set its own. Pages use lib/metadata.ts → pageMetadata().
  openGraph: {
    type: "website",
    locale: meta.locale,
    siteName: site.name,
    title: HOME_TITLE,
    description: DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  // Numbers are linked explicitly; stop iOS from guessing (prices, test counts).
  formatDetection: { telephone: false, email: false, address: false },
};

/**
 * Every route re-renders at most once a day (on the first request after 24h),
 * so things computed at render time stay current without a redeploy: the
 * footer's © year, and the availability line in "auto" mode (the home and
 * contact pages revalidate every 6h themselves; the lowest value wins).
 * Must be a literal for Next to read it.
 */
export const revalidate = 86400;

export const viewport: Viewport = {
  themeColor: "#050D18",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="night">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        {/* No tabIndex: the skip link's native #main jump moves the keyboard
            starting point on its own, and a focusable <main> would take focus
            on every click inside it. */}
        <main id="main">
          {children}
        </main>
        <SiteFooter />
        <JsonLd data={graph(org(), website(), person())} />
        <EntryNote />
      </body>
    </html>
  );
}
