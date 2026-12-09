import { express, ongoing, tiers } from "@/content/pricing";
import { Eyebrow, Heading, Lede, LinkButton, Section, TextLink, cx } from "@/components/ui";
import { Check, Timer } from "@/components/ui/icons";

/**
 * Pricing (day): the three packages as cards (Express has its card in the
 * services section and its full offer on /pricing, which the last line
 * here links to). The recommended one is marked by its
 * "Recommended" label (the label carries the meaning) on an ink edge, and
 * its CTA is the ink pill; the others are ghost. From 1024px the three
 * cards share their rows (CSS subgrid, home.css), so the timelines, the
 * included lists and the CTAs line up across them.
 *
 * Spacing: a hairline divides it from How it works above, so the space is
 * split around the rule (pb-section-tight above it, pt-section-tight below;
 * components/README.md §2).
 */
export function PricingSection() {
  return (
    <Section tone="day" id="pricing" labelledBy="pricing-title" rhythm="none" className="pb-section-tight">
      <div className="border-t border-hairline pt-section-tight">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="max-w-[44rem]">
            <Eyebrow>Pricing</Eyebrow>
            <Heading id="pricing-title" className="mt-4">
              Plain prices. Fixed fees.
            </Heading>
            <Lede className="mt-5">
              These are starting prices. Your proposal lists every line item and the total, and you sign it before any
              work starts.
            </Lede>
          </div>
          <LinkButton href="/pricing" variant="ghost" arrow>
            Everything that&rsquo;s included
          </LinkButton>
        </div>

        <div className="hp-grid mt-stack" data-reveal="">
          {tiers.map((tier) => {
            const titleId = `home-tier-${tier.id}`;
            return (
              <article
                key={tier.id}
                aria-labelledby={titleId}
                className={cx("hp-tier panel", tier.recommended && "hp-tier-lit")}
              >
                <div className="hp-tier-head">
                  <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-2">
                    <h3 id={titleId} className="text-h3 font-semibold text-fg">
                      {tier.name}
                    </h3>
                    {tier.recommended ? <span className="hp-reco">Recommended</span> : null}
                  </div>
                  <p className="mt-5 flex flex-col">
                    <span className="label text-fg-muted">From</span>
                    <span className="mt-1 text-price font-semibold tabular-nums text-fg">{tier.priceLabel}</span>
                  </p>
                  <p className="mt-4 text-fg-muted">{tier.forWhom}</p>
                  <p className="label mt-5 flex items-center gap-2 text-fg-muted">
                    <Timer aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
                    {tier.timeline}
                  </p>
                </div>

                <ul role="list" className="hp-tier-list" aria-label={`What ${tier.name} includes`}>
                  {tier.inclusions.map((item) => (
                    <li key={item} className="flex gap-3 text-fg">
                      <Check aria-hidden="true" strokeWidth={2} className="mt-1 size-4 shrink-0 text-link" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="hp-tier-cta">
                  <LinkButton
                    href={`/contact?plan=${tier.id}`}
                    variant={tier.recommended ? "ink" : "ghost"}
                    size="lg"
                    block
                    arrow
                    aria-label={`Start with a free call: ${tier.name}`}
                  >
                    Start with a free call
                  </LinkButton>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-8 text-small text-fg-muted">
          Care plans from <strong className="font-semibold text-fg">{ongoing.carePlanLabel}</strong>
          <span className="px-2 text-fg-subtle" aria-hidden="true">
            ·
          </span>
          <span className="sr-only">. </span>
          Hosting typically <strong className="font-semibold text-fg">{ongoing.hostingLabel}</strong>, in your name
          <span className="px-2 text-fg-subtle" aria-hidden="true">
            ·
          </span>
          <span className="sr-only">. </span>
          You always own the code
          <span className="px-2 text-fg-subtle" aria-hidden="true">
            ·
          </span>
          <span className="sr-only">. </span>
          Only need one page?{" "}
          <TextLink href="/pricing#express" standalone={false}>
            {express.name} is a flat {express.priceLabel}
          </TextLink>
        </p>
      </div>
    </Section>
  );
}
