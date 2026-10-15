"use client";

import { useActionState } from "react";
import type { BuyableId } from "../../content/pricing";
import { startCheckout, type CheckoutState } from "../../app/_checkout/actions";
import { SubmitButton } from "../forms/SubmitButton";
import { TextLink } from "../ui/LinkButton";

const initial: CheckoutState = { error: null };

/**
 * A "Buy" form for one offer: one button and the offer id in a hidden field
 * (Stripe's page asks for the rest). While the action runs it reads "Opening
 * checkout…". If checkout can't start, the reason shows under the button
 * with the phone number, wrapped to the button's width (w-0 min-w-full) so
 * it never widens it.
 */
export function BuyButton({
  offer,
  label,
  phone,
  className,
}: {
  offer: BuyableId;
  label: string;
  phone: { display: string; tel: string };
  /** On the form; the button fills it (e.g. "w-full min-[36rem]:w-auto" in a row). */
  className?: string;
}) {
  const [state, formAction] = useActionState(startCheckout, initial);
  return (
    <form action={formAction} className={className}>
      <input type="hidden" name="offer" value={offer} />
      <SubmitButton variant="lamp" block arrow pendingLabel="Opening checkout…">
        {label}
      </SubmitButton>
      {state.error ? (
        <p role="alert" className="mt-3 w-0 min-w-full text-small text-fg">
          {state.error} Call <TextLink href={`tel:${phone.tel}`}>{phone.display}</TextLink>
          {" "}and I&rsquo;ll set it up.
        </p>
      ) : null}
    </form>
  );
}
