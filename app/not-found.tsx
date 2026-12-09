import type { Metadata } from "next";
import { LifeBuoy } from "@/components/ui/icons";
import { site } from "../content/site";
import { Mark } from "../components/brand/Mark";
import { Section } from "../components/ui/Section";
import { Eyebrow } from "../components/ui/Typography";
import { LinkButton, TextLink } from "../components/ui/LinkButton";

export const metadata: Metadata = {
  title: { absolute: `Page not found · ${site.shortName}` },
  robots: { index: false, follow: true },
};

/** 404: a still harbor with the beacon unlit, under the floating header. */
export default function NotFound() {
  return (
    <Section tone="abyss" labelledBy="nf-title" className="under-header relative isolate overflow-clip">
      <div className="ambient" aria-hidden="true" />
      <div className="relative flex min-h-[min(72svh,44rem)] flex-col justify-center py-8">
        <Mark size={96} lit={false} className="mb-10" />
        <Eyebrow>404</Eyebrow>
        <h1 id="nf-title" className="mt-4 text-display-l font-semibold text-fg">
          Nothing charted here.
        </h1>
        <p className="lede mt-5">That page doesn&rsquo;t exist, or it&rsquo;s moved. These will get you back to shore:</p>
        <ul className="mt-8 flex flex-wrap gap-3">
          <li>
            <LinkButton href="/" variant="ghost">
              Home
            </LinkButton>
          </li>
          <li>
            <LinkButton href="/work" variant="ghost">
              Work
            </LinkButton>
          </li>
          <li>
            <LinkButton href="/pricing" variant="ghost">
              Pricing
            </LinkButton>
          </li>
          <li>
            <LinkButton href="/contact" variant="lamp" arrow>
              Start a project
            </LinkButton>
          </li>
        </ul>
        <p className="mt-10 flex items-center gap-2 text-small text-fg-muted">
          <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-stop" />
          <span>
            If your own website is down, use the <TextLink href="/emergency">emergency line</TextLink>.
          </span>
        </p>
        {/* Static horizon ending in an unlit beacon ring: no sweep, no motion. */}
        <div aria-hidden="true" className="relative mt-16 h-px">
          <span className="absolute inset-0 bg-linear-to-r from-hairline-night/40 via-hairline-night to-fog/45" />
          <span className="absolute right-0 top-0 size-2.5 -translate-y-1/2 translate-x-1/2 rounded-full border-[1.5px] border-fog bg-abyss" />
        </div>
      </div>
    </Section>
  );
}
