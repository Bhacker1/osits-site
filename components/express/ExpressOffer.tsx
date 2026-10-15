import { express } from "@/content/pricing";
import { site } from "@/content/site";
import { checkoutReady } from "@/lib/stripe";
import { Check, ShieldCheck, Timer } from "@/components/ui/icons";
import { LinkButton, cx, toneClass } from "@/components/ui";
import { BuyButton } from "@/components/checkout/BuyButton";

/**
 * The Express offer: the one thing on the site you can buy outright. A night
 * card on the day pricing sections, so it stands apart from the three
 * "from" packages (which start with a call): lamp top edge, "Buy online"
 * chip, flat price, and a Buy button that goes straight to Stripe Checkout,
 * then "or" and a link to /contact for bigger projects.
 *
 * Rendered with id="express" on /pricing (above the rate card; Stripe's
 * cancel_url target) and on the home page's pricing section (the hero's
 * "What's included" link).
 *
 * checkoutReady() is read at build time, so the button only appears in a
 * deployment that has STRIPE_SECRET_KEY. Without it, the CTA is the usual
 * free call, and nothing else on the card changes.
 */
export function ExpressOffer({ id, titleId }: { id?: string; titleId: string }) {
  const ready = checkoutReady();
  return (
    <article
      id={id}
      aria-labelledby={titleId}
      className={cx(toneClass("night"), "relative overflow-hidden rounded-media shadow-card-day")}
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-lamp" />
      <div className="grid gap-x-6 gap-y-8 p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
        <div className="lg:col-span-5 lg:row-start-1">
          <span className="label inline-flex min-h-7 items-center rounded-chip bg-lamp px-2.5 py-1 text-ink">
            {ready ? "Buy online" : "New"}
          </span>
          <h3 id={titleId} className="mt-5 text-h3 font-semibold text-fg">
            {express.name}
          </h3>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-price font-semibold tabular-nums text-lit">{express.priceLabel}</span>
            <span className="label text-fg-muted">Flat price, paid up front</span>
          </p>
          <p className="mt-4 text-body-l text-fg measure">{express.forWhom}</p>
          {express.timeline ? (
            <p className="label mt-5 flex items-center gap-2 text-fg-muted">
              <Timer aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
              {express.timeline}
            </p>
          ) : null}
        </div>

        {/* Second in the source, so on a phone the button sits right under
            the price; from lg it is placed in the third column. */}
        <div className="flex flex-col gap-4 sm:max-w-[24rem] lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:max-w-none lg:justify-end">
          {ready ? (
            <>
              <BuyButton offer={express.id} label={`Buy now, ${express.priceLabel}`} phone={site.phone} />
              <p className="flex items-center gap-3 text-small text-fg-muted">
                <span aria-hidden="true" className="h-px flex-1 bg-hairline" />
                or
                <span aria-hidden="true" className="h-px flex-1 bg-hairline" />
              </p>
              {/* In the narrow lg column the label is wider than the button (1024–1279), so it wraps there. */}
              <LinkButton href="/contact" variant="ghost" size="lg" block arrow className="lg:max-xl:whitespace-normal lg:max-xl:py-2.5 lg:max-xl:text-center">
                Bigger project? Let&rsquo;s talk
              </LinkButton>
            </>
          ) : (
            <LinkButton href="/contact" variant="lamp" size="lg" block arrow>
              Start with a free call
            </LinkButton>
          )}
          <p className="text-small text-fg-muted">{express.refund}</p>
          {ready ? (
            <p className="flex items-start gap-2 text-small text-fg-muted">
              <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0 text-lit" />
              <span>Secure checkout by Stripe. Your card details go to Stripe, never to this site.</span>
            </p>
          ) : null}
        </div>

        <div className="lg:col-span-4 lg:col-start-6 lg:row-start-1">
          <h4 className="label text-fg-muted">What you get</h4>
          <ul role="list" className="mt-3 flex flex-col gap-2.5">
            {express.inclusions.map((item) => (
              <li key={item} className="flex gap-3 text-fg">
                <Check aria-hidden="true" strokeWidth={1.75} className="mt-1 size-4 shrink-0 text-lit" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-small text-fg-muted">{express.notIncluded}</p>
        </div>
      </div>
    </article>
  );
}
