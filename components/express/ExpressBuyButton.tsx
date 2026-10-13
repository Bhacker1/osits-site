"use client";

import { useActionState } from "react";
import { startExpressCheckout, type CheckoutState } from "../../app/express/actions";
import { SubmitButton } from "../forms/SubmitButton";
import { TextLink } from "../ui/LinkButton";

const initial: CheckoutState = { error: null };

/**
 * The Express "Buy" form: one button, no fields (Stripe's page asks for the
 * rest). While the action runs it reads "Opening checkout…". If checkout
 * can't start, the reason shows under the button with the phone number.
 */
export function ExpressBuyButton({
  label,
  phone,
}: {
  label: string;
  phone: { display: string; tel: string };
}) {
  const [state, formAction] = useActionState(startExpressCheckout, initial);
  return (
    <form action={formAction}>
      <SubmitButton variant="lamp" block arrow pendingLabel="Opening checkout…">
        {label}
      </SubmitButton>
      {state.error ? (
        <p role="alert" className="mt-3 text-small text-fg">
          {state.error} Call <TextLink href={`tel:${phone.tel}`}>{phone.display}</TextLink>
          {" "}and I&rsquo;ll set it up.
        </p>
      ) : null}
    </form>
  );
}
