import { Check, Timer } from "@/components/ui/icons";
import { tiers } from "@/content/pricing";
import { LinkButton, cx } from "@/components/ui";

/**
 * The three packages as one rate card (SPEC §4.5): a single container split
 * into columns by internal hairlines. The recommended package gets a 2px
 * lamp top edge, a warm lamp wash and a "Recommended" chip (the chip carries
 * the meaning; the light is decoration). Stacked in the same order below
 * 1024px, where each package spreads over two inner columns instead.
 *
 * From 1024px the columns share their rows (CSS subgrid): head, "Good for",
 * "Timeline", "Support", what's included, CTA. Each row takes the tallest
 * column's height, so the labels and hairlines line up across all three
 * even when one package's copy wraps to an extra line. Browsers without
 * subgrid lay each column out on its own, as before.
 *
 * Each column's id matches the Offer URLs in the OfferCatalog JSON-LD
 * (/pricing#essentials …).
 */

/** Rows each column spans at lg: head · good for · timeline · support · included · CTA. */
const LG_ROWS = "lg:grid-rows-[repeat(6,auto)]";

export function RateCard() {
  return (
    <div className="overflow-hidden rounded-card border border-hairline bg-surface shadow-card-day">
      <div className={cx("grid lg:grid-cols-3", LG_ROWS)}>
        {tiers.map((tier, i) => {
          const titleId = `tier-${tier.id}-title`;
          // The support period has its own row; keep it out of the list below.
          const inclusions = tier.inclusions.filter((item) => item !== tier.support);
          return (
            <article
              key={tier.id}
              id={tier.id}
              aria-labelledby={titleId}
              className={cx(
                "relative flex flex-col p-6 sm:p-8",
                "md:grid md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-10",
                "lg:row-span-6 lg:grid-cols-1 lg:grid-rows-subgrid lg:gap-y-0",
                i > 0 && "border-t border-hairline lg:border-l lg:border-t-0",
                tier.recommended && "rate-lit",
              )}
            >
              {tier.recommended ? <span className="rate-lamp" aria-hidden="true" /> : null}

              <div className="md:col-start-1 md:row-start-1">
                <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <h3 id={titleId} className="text-h3 font-semibold text-fg">
                    {tier.name}
                  </h3>
                  {tier.recommended ? <span className="rate-recommended">Recommended</span> : null}
                </div>
                <p className="mt-6 flex flex-col">
                  <span className="label text-fg-muted">From</span>
                  <span className="mt-1 text-price font-semibold tabular-nums text-fg">{tier.priceLabel}</span>
                </p>
                <p className="mt-4 text-fg-muted">{tier.forWhom}</p>
              </div>

              {/* md: the right-hand column. lg: dissolves, so the list and the
                  included block below become rows of the column's subgrid. */}
              <div className="md:col-start-2 md:row-span-2 md:row-start-1 lg:contents">
                {/* lg: a nested subgrid over three rows, so each of its rows
                    lines up with the same row in the other columns. */}
                <dl className="mt-6 divide-y divide-hairline border-y border-hairline text-small md:mt-0 lg:row-span-3 lg:mt-6 lg:grid lg:grid-rows-subgrid">
                  <div className="py-3">
                    <dt className="label text-fg-muted">Good for</dt>
                    <dd className="mt-1 text-fg">{tier.goodFor}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="label flex items-center gap-1.5 text-fg-muted">
                      <Timer aria-hidden="true" strokeWidth={1.75} className="size-4 self-center" />
                      Timeline
                    </dt>
                    <dd className="text-right text-fg">{tier.timeline}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="label text-fg-muted">Support</dt>
                    <dd className="text-right text-fg">{tier.support}</dd>
                  </div>
                </dl>

                <div>
                  <h4 className="label mt-6 text-fg-muted">What’s included</h4>
                  <ul role="list" className="mt-3 flex flex-col gap-2.5">
                    {inclusions.map((item) => (
                      <li key={item} className="flex gap-3 text-fg">
                        <Check aria-hidden="true" strokeWidth={1.75} className="mt-1 size-4 shrink-0 text-link" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-auto pt-8 md:col-start-1 md:row-start-2 md:self-end lg:row-start-6 lg:mt-0 lg:self-stretch">
                <LinkButton
                  href={`/contact?plan=${tier.id}`}
                  variant={tier.recommended ? "primary" : "ghost"}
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
    </div>
  );
}
