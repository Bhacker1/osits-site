import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Fraunces } from "next/font/google";
import "./globals.css";
import { ScrollProvider } from "./_components/scroll-provider";
import { ScrollMorph } from "./_components/scroll-morph";
import { SITE_URL } from "../lib/site-url";

// Type system — committed entirely to Fraunces (variable transitional
// serif) for both display and body, paired with JetBrains Mono for
// labels. Inter is intentionally absent — the editorial / nautical-chart
// direction needs a serif that carries character at every size.
const fraunces = Fraunces({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_NAME = "Old Saybrook IT Solutions";
const SHORT_NAME = "Old Saybrook IT";
const TAGLINE = "AI-Native Web Development for Local Business";
// 140 chars — safely under Google's ~160 truncation point.
const DESCRIPTION =
  "Enterprise-grade websites for Connecticut shoreline businesses. AI-native, fixed-fee — built by Old Saybrook IT Solutions LLC.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    // 62 chars — fits Google's title limit.
    default: `${SHORT_NAME} — ${TAGLINE}`,
    template: `%s · ${SHORT_NAME}`,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Beni Misenti", url: SITE_URL }],
  creator: "Beni Misenti",
  publisher: SITE_NAME,
  keywords: [
    "web design Old Saybrook",
    "Connecticut web developer",
    "AI-assisted web development",
    "Next.js development agency",
    "shoreline Connecticut websites",
    "small business website design CT",
    "Old Saybrook IT Solutions",
  ],
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SHORT_NAME} — ${TAGLINE}`,
    description: DESCRIPTION,
    // /opengraph-image is auto-generated from app/opengraph-image.tsx
  },
  twitter: {
    card: "summary_large_image",
    title: `${SHORT_NAME} — ${TAGLINE}`,
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: true, email: true, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#ffffff" },
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["ProfessionalService", "LocalBusiness"],
  name: SITE_NAME,
  legalName: "Old Saybrook IT Solutions LLC",
  description: DESCRIPTION,
  url: SITE_URL,
  telephone: "+1-860-510-8692",
  email: "beni@oldsaybrookitsolutions.com",
  priceRange: "$$",
  founder: { "@type": "Person", name: "Beni Misenti" },
  areaServed: [
    { "@type": "City", name: "Old Saybrook" },
    { "@type": "AdministrativeArea", name: "Connecticut" },
    { "@type": "Country", name: "United States" },
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Old Saybrook",
    addressRegion: "CT",
    addressCountry: "US",
  },
  knowsAbout: [
    "Next.js",
    "React",
    "TypeScript",
    "AI-assisted software engineering",
    "Web performance",
    "SEO",
    "E-commerce",
  ],
  makesOffer: [
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Custom Website Development",
        description: "Custom marketing websites for local businesses and brands.",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${jetbrains.variable} ${fraunces.variable} antialiased`}
    >
      <body className="min-h-screen bg-ink-0 text-ink-900 font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ScrollProvider>
          <ScrollMorph />
          {children}
        </ScrollProvider>
      </body>
    </html>
  );
}
