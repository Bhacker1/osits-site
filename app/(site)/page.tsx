import { owner, site } from "@/content/site";
import { express, tiers } from "@/content/pricing";
import { pageMetadata } from "@/lib/metadata";
import { graph, webPage } from "@/lib/schema";
import { JsonLd } from "@/components/ui";
import { HeroScene } from "./_home/HeroScene";
import { ServicesSection } from "./_home/ServicesSection";
import { WorkSection } from "./_home/WorkSection";
import { DemosSection } from "./_home/DemosSection";
import { HowItWorks } from "./_home/HowItWorks";
import { PricingSection } from "./_home/PricingSection";
import { FaqSection } from "./_home/FaqSection";
import { FounderSection } from "./_home/FounderSection";
import { ContactSection } from "./_home/ContactSection";
import "./_home/home.css";

/* The availability line is computed from the date (lib/availability.ts):
   re-render every 6 hours so it can never go stale. Must be a literal. */
export const revalidate = 21600;

const packagesFloor = [...tiers].sort((a, b) => a.fromPrice - b.fromPrice)[0]!;
// Express ($500) is the lowest fixed price, as the hero says.
const floor = express.price < packagesFloor.fromPrice ? { priceLabel: express.priceLabel } : packagesFloor;

// concept-A §4.4 (58 / 149 characters).
const TITLE = `Web Design in ${site.town}, ${site.stateAbbr} | ${site.name}`;
const DESCRIPTION = `Fast, easy-to-find websites for Connecticut shoreline businesses, designed and built by ${owner.name}. Fixed prices from ${floor.priceLabel}, and you own the code.`;

export const metadata = pageMetadata({
  title: TITLE,
  absoluteTitle: true,
  description: DESCRIPTION,
  path: "/",
});

/**
 * Home: night (hero, services, work, live demos) → day (process, pricing, questions) →
 * dusk (founder) → night (contact). The hero slides up under the floating
 * header (.under-header), so its light runs to the top of the window.
 */
export default function HomePage() {
  return (
    <>
      <JsonLd data={graph(webPage({ path: "/", name: TITLE, description: DESCRIPTION }))} />
      <HeroScene />
      <ServicesSection />
      <WorkSection />
      <DemosSection />
      <HowItWorks />
      <PricingSection />
      <FaqSection />
      <FounderSection />
      <ContactSection />
    </>
  );
}
