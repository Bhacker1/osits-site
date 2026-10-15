import type { ReactNode } from "react";
import type { BuyableId } from "@/content/pricing";
import { owner, site } from "@/content/site";
import { getCheckoutSession } from "@/lib/stripe";
import { EmailText, LinkButton, PageHeader, TextLink } from "@/components/ui";
import { SuccessCheck } from "@/components/forms/SuccessCheck";
import { replyWindow } from "@/components/forms/copy";

/**
 * The page Stripe Checkout sends a buyer back to (success_url in
 * lib/stripe.ts). It asks Stripe whether the session in the URL was
 * completed and was for one of `offers`, so a hand-typed URL never shows a
 * receipt-like page. A bank debit completes before it is paid, so that case
 * says "processing". Used by /express/thanks and /ads/thanks (both noindex,
 * linked from nowhere, rendered per request).
 */
export async function CheckoutThanks({
  sessionId,
  offers,
  nextStep,
  what,
  back,
}: {
  sessionId: string | string[] | undefined;
  offers: readonly BuyableId[];
  /** Ends "I'll get in touch … {replyWindow} …": what that first contact is for. */
  nextStep: string;
  /** "site" → "Thanks. Acme’s site is next." */
  what: string;
  /** Where "No payment to show here" points back to. */
  back: { href: string; label: string };
}) {
  const session = typeof sessionId === "string" ? await getCheckoutSession(sessionId, offers) : null;
  const call = (
    <TextLink href={`tel:${site.phone.tel}`} className="whitespace-nowrap">
      {site.phone.display}
    </TextLink>
  );
  const email: ReactNode = (
    <TextLink href={`mailto:${site.email}`}>
      <EmailText email={site.email} />
    </TextLink>
  );

  if (!session?.complete) {
    return (
      <PageHeader
        label="Checkout"
        title="No payment to show here."
        lede={
          <>
            If you paid, Stripe has your payment and I&rsquo;ll be in touch {replyWindow}. To check sooner, call {call}{" "}
            or email {email}.
          </>
        }
      >
        <LinkButton href={back.href} variant="ghost" arrow>
          {back.label}
        </LinkButton>
      </PageHeader>
    );
  }

  const { offer } = session;
  return (
    <PageHeader
      label={
        <span className="inline-flex items-center gap-3">
          <SuccessCheck className="size-7" />
          {session.paid ? "Payment received" : "Order received"}
        </span>
      }
      title={session.business ? `Thanks. ${session.business}’s ${what} is next.` : `Thanks. Your ${what} is next.`}
      lede={
        <>
          {offer.name}, {offer.priceLabel}
          {session.paid
            ? ", paid."
            : ". Your bank payment is processing; it can take a few business days to clear."}{" "}
          I&rsquo;ll get in touch
          {session.email ? (
            <>
              {" "}
              at{" "}
              <span className="font-semibold text-fg">
                <EmailText email={session.email} />
              </span>
            </>
          ) : null}{" "}
          {replyWindow} {nextStep}{" "}
          <span className="whitespace-nowrap">— {owner.firstName}</span>
        </>
      }
    >
      <p className="text-fg-muted measure">
        Want to start sooner? Call {call} or send what you have to {email}.
      </p>
      <ul className="mt-10 flex flex-wrap gap-3">
        <li>
          <LinkButton href="/" variant="ghost">
            Back to the home page
          </LinkButton>
        </li>
        <li>
          <LinkButton href="/work" variant="ghost" arrow>
            See my work
          </LinkButton>
        </li>
      </ul>
    </PageHeader>
  );
}
