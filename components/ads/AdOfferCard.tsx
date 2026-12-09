import { adTerms, type AdOffer } from "@/content/pricing";
import { site } from "@/content/site";
import { Check, ShieldCheck, Timer } from "@/components/ui/icons";
import { LinkButton, cx, toneClass } from "@/components/ui";
import { BuyButton } from "@/components/checkout/BuyButton";
import s from "./ads.module.css";

/**
 * One ad offer on /ads: a night card like ExpressOffer (lamp hairline along
 * the top, the shared ambient light, "Buy online" chip, flat price), two
 * side by side from 1024px. `id` is the offer id: Stripe's cancel_url lands
 * on it. `ready` is checkoutReady(), read at build time; without a key the
 * CTA is the usual free call.
 */
export function AdOfferCard({ offer, ready }: { offer: AdOffer; ready: boolean }) {
  const titleId = `${offer.id}-title`;
  return (
    <article id={offer.id} aria-labelledby={titleId} className={cx(toneClass("night"), s.offer)}>
      <div className="ambient" aria-hidden="true" />
      <span aria-hidden="true" className={s.offerEdge} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h3 id={titleId} className="text-h3 font-semibold text-fg">
          {offer.name}
        </h3>
        <span className="label inline-flex min-h-7 items-center rounded-full bg-lamp px-3 py-1 text-ink">
          {ready ? "Buy online" : "New"}
        </span>
      </div>
      <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-price font-semibold tabular-nums text-lit">{offer.priceLabel}</span>
        <span className="label text-fg-muted">Flat price, paid up front</span>
      </p>
      <p className="mt-4 text-body-l text-fg measure">{offer.forWhom}</p>
      {adTerms.timeline ? (
        <p className="label mt-5 flex items-center gap-2 text-fg-muted">
          <Timer aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-lit" />
          {adTerms.timeline}
        </p>
      ) : null}

      <div className="mt-7 border-t border-hairline pt-6">
        <h4 className="label text-fg-muted">What you get</h4>
        <ul role="list" className="mt-4 flex flex-col gap-2.5">
          {[...offer.inclusions, adTerms.revisions].map((item) => (
            <li key={item} className="flex gap-3 text-fg">
              <Check aria-hidden="true" strokeWidth={2} className="mt-1 size-4 shrink-0 text-lit" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* mt-auto: the buttons line up across the two cards. */}
      <div className="mt-auto flex flex-col gap-4 pt-8">
        {ready ? (
          <BuyButton offer={offer.id} label={`Buy now, ${offer.priceLabel}`} phone={site.phone} />
        ) : (
          <LinkButton href="/contact" variant="lamp" size="lg" block arrow>
            Start with a free call
          </LinkButton>
        )}
        <p className="text-small text-fg-muted">{adTerms.refund}</p>
        {ready ? (
          <p className="flex items-start gap-2 text-small text-fg-muted">
            <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0 text-lit" />
            <span>Secure checkout by Stripe. Your card details go to Stripe, never to this site.</span>
          </p>
        ) : null}
      </div>
    </article>
  );
}
