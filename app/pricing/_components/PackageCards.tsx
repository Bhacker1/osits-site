import { Check, Timer } from "@/components/ui/icons";
import { tiers } from "@/content/pricing";
import { LinkButton, cx } from "@/components/ui";

/**
 * The three packages as three panels, like the home page's (PricingSection),
 * with more detail: "Good for", the timeline and the support period sit in
 * a facts list above what's included. The recommended one has an ink edge,
 * a warm wash and the "Recommended" pill (the pill carries the meaning), and
 * its CTA is the ink pill; the others are ghost.
 *
 * From 1024px the panels share their rows (CSS subgrid, pricing.css), so the
 * prices, facts, lists and CTAs line up across all three. 768–1023px: each
 * panel spreads over two inner columns. Below that they simply stack.
 *
 * Each panel's id is the tier id: the OfferCatalog JSON-LD and the concept
 * labs link to /pricing#essentials, #professional and #custom.
 */
export function PackageCards() {
  return (
    <div className="pp-grid">
      {tiers.map((tier) => {
        const titleId = `tier-${tier.id}-title`;
        // The support period has its own row in the facts; keep it out of the list.
        const inclusions = tier.inclusions.filter((item) => item !== tier.support);
        return (
          <article
            key={tier.id}
            id={tier.id}
            aria-labelledby={titleId}
            className={cx("pp-tier panel", tier.recommended && "pp-tier-lit")}
          >
            <div className="pp-head">
              <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <h3 id={titleId} className="text-h3 font-semibold text-fg">
                  {tier.name}
                </h3>
                {tier.recommended ? <span className="pp-reco">Recommended</span> : null}
              </div>
              <p className="mt-5 flex flex-col">
                <span className="label text-fg-muted">From</span>
                <span className="mt-1 text-price font-semibold tabular-nums text-fg">{tier.priceLabel}</span>
              </p>
              <p className="mt-4 text-fg-muted">{tier.forWhom}</p>
            </div>

            <dl className="pp-facts">
              <div>
                <dt className="label text-fg-subtle">Good for</dt>
                <dd className="mt-1 text-fg">{tier.goodFor}</dd>
              </div>
              <div className="pp-fact-row">
                <dt className="label flex items-center gap-1.5 text-fg-subtle">
                  <Timer aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
                  Timeline
                </dt>
                <dd className="text-right text-fg">{tier.timeline}</dd>
              </div>
              <div className="pp-fact-row">
                <dt className="label text-fg-subtle">Support</dt>
                <dd className="text-right text-fg">{tier.support}</dd>
              </div>
            </dl>

            <div className="pp-included">
              <h4 className="label text-fg-subtle">What&rsquo;s included</h4>
              <ul role="list" className="mt-3 flex flex-col gap-2.5">
                {inclusions.map((item) => (
                  <li key={item} className="flex gap-3 text-fg">
                    <Check aria-hidden="true" strokeWidth={2} className="mt-1 size-4 shrink-0 text-link" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pp-cta">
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
  );
}
