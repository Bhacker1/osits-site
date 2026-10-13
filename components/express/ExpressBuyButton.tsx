"use client";

import { useActionState } from "react";
import { startExpressCheckout, type CheckoutState } from "../../app/express/actions";
import { SubmitButton } from "../forms/SubmitButton";
import { TextLink } from "../ui/LinkButton";

const initial: CheckoutState = { error: null };

/**
 * The Express "Buy" form: one button, no fields (Stripe's page asks for the
 * rest). While the action runs it reads "Opening checkout…". If checkout
 * can't start, the reason shows under the button with the phone number,
 * wrapped to the button's width (w-0 min-w-full) so it never widens it.
 */
export function ExpressBuyButton({
  label,
  phone,
  className,
}: {
  label: string;
  phone: { display: string; tel: string };
  /** On the form; the button fills it (e.g. "w-full min-[36rem]:w-auto" in a row). */
  className?: string;
}) {
  const [state, formAction] = useActionState(startExpressCheckout, initial);
  return (
    <form action={formAction} className={className}>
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
