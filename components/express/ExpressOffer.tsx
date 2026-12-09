import { express } from "@/content/pricing";
import { site } from "@/content/site";
import { checkoutReady } from "@/lib/stripe";
import { Check, ShieldCheck, Timer } from "@/components/ui/icons";
import { LinkButton, cx, toneClass } from "@/components/ui";
import { BuyButton } from "@/components/checkout/BuyButton";

/**
 * The Express offer: the one website you can buy outright. A night card on
 * the day pricing sections, so it stands apart from the three "from"
 * packages (which start with a call): lamp hairline along the top, the
 * shared ambient light, a "Buy online" chip, and the flat price in a glass
 * box with the Buy button, then "or" and a link to /contact for bigger
 * projects. Styles: app/pricing/_components/pricing.css (.pp-night).
 *
 * Rendered with id="express" on /pricing (Stripe's cancel_url target, and
 * where the home page's Express card and the hero's "What's included" link
 * go).
 *
 * Source order is intro → price box → what you get, so on a phone the
 * button sits right under the pitch; from 1024px the price box takes the
 * right-hand column beside both.
 *
 * checkoutReady() is read at build time, so the button only appears in a
 * deployment that has STRIPE_SECRET_KEY. Without it, the CTA is the usual
 * free call, and nothing else on the card changes.
 */
export function ExpressOffer({ id, titleId }: { id?: string; titleId: string }) {
  const ready = checkoutReady();
  return (
    <article id={id} aria-labelledby={titleId} className={cx(toneClass("night"), "pp-night")}>
      <div className="ambient" aria-hidden="true" />
      <span aria-hidden="true" className="pp-night-edge" />
      <div className="grid gap-x-12 gap-y-8 p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
        <div className="lg:col-span-7">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="label inline-flex min-h-7 items-center rounded-full bg-lamp px-3 py-1 text-ink">
              {ready ? "Buy online" : "New"}
            </span>
            {express.timeline ? (
              <span className="label inline-flex items-center gap-2 text-fg-muted">
                <Timer aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-lit" />
                {express.timeline}
              </span>
            ) : null}
          </p>
          <h3 id={titleId} className="mt-6 text-h2 font-semibold text-fg">
            {express.name}
          </h3>
          <p className="lede mt-4">{express.forWhom}</p>
        </div>

        <div className="panel panel-flat flex flex-col gap-5 self-start p-6 sm:p-8 lg:col-span-5 lg:row-span-2">
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-price font-semibold tabular-nums text-lit">{express.priceLabel}</span>
            <span className="label text-fg-muted">Flat price, paid up front</span>
          </p>
          {ready ? (
            <>
              <BuyButton offer={express.id} label={`Buy now, ${express.priceLabel}`} phone={site.phone} />
              <p className="flex items-center gap-3 text-small text-fg-muted">
                <span aria-hidden="true" className="h-px flex-1 bg-hairline" />
                or
                <span aria-hidden="true" className="h-px flex-1 bg-hairline" />
              </p>
              <LinkButton href="/contact" variant="ghost" size="lg" block arrow>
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

        <div className="lg:col-span-7">
          <h4 className="label text-fg-muted">What you get</h4>
          <ul role="list" className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {express.inclusions.map((item) => (
              <li key={item} className="flex gap-3 text-fg">
                <Check aria-hidden="true" strokeWidth={2} className="mt-1 size-4 shrink-0 text-lit" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-hairline pt-4 text-small text-fg-muted">{express.notIncluded}</p>
        </div>
      </div>
    </article>
  );
}
