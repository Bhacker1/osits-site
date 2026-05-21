import { Nav } from "./_components/nav";
import { Hero } from "./_components/hero";
import { Industries } from "./_components/industries";
import { LoudMoment } from "./_components/loud-moment";
import { Testimonials } from "./_components/testimonials";
import { Pricing } from "./_components/pricing";
import { RiskReversal } from "./_components/risk-reversal";
import { Founder } from "./_components/founder";
import { FAQ } from "./_components/faq";
import { Contact } from "./_components/contact";
import { Footer } from "./_components/footer";
import { StickyCTA } from "./_components/sticky-cta";

export default function Page() {
  return (
    <>
      <Nav />
      <main className="overflow-x-clip">
        <Hero />
        <Industries />
        <LoudMoment />
        <Testimonials />
        <Founder />
        <Pricing />
        <RiskReversal />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <StickyCTA />
    </>
  );
}
