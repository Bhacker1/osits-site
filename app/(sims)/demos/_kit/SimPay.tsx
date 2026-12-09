"use client";

import type { ReactNode } from "react";
import { ShieldCheck } from "@/components/ui/icons";

/**
 * The payment step of a simulated checkout. It never asks for a card: on a
 * live site this is where the customer goes to Stripe's own page.
 *
 *   <SimPay amount="$48.00" onPay={placeOrder} />
 *   <SimPay amount="$22" label="Buy day pass" disabled={!valid} onPay={buy} />
 *
 * With no `onPay`, the button is a submit button for the form around it.
 */
export function SimPay({
  amount,
  label = "Pay",
  onPay,
  disabled,
  children,
}: {
  /** Already formatted: "$48.00". */
  amount: string;
  label?: string;
  onPay?: () => void;
  disabled?: boolean;
  /** Optional extra line above the button (an order summary, a policy). */
  children?: ReactNode;
}) {
  return (
    <div className="simk-pay">
      <p className="simk-pay-head">
        <ShieldCheck aria-hidden="true" strokeWidth={1.75} />
        Payment
      </p>
      <p className="simk-pay-text">
        On a live site, this step is Stripe&rsquo;s secure card page. This is a simulation, so no card is asked for and
        nothing is charged.
      </p>
      {children}
      <button type={onPay ? "button" : "submit"} className="simk-pay-btn" onClick={onPay} disabled={disabled}>
        {label} {amount}
      </button>
    </div>
  );
}

/** One quiet line for forms that are not payments: enquiries, bookings, waivers. */
export function SimNote({ children }: { children?: ReactNode }) {
  return (
    <p className="simk-note">
      {children ?? "Simulation: this goes to the owner’s side of this demo, and nowhere else."}
    </p>
  );
}
