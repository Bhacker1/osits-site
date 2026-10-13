"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CHECKOUT_LIMIT, ipFromHeaders, rateLimit } from "@/lib/api-guard";
import { SITE_URL } from "@/lib/site-url";
import { checkoutReady, createExpressCheckout } from "@/lib/stripe";

export type CheckoutState = { error: string | null };

/**
 * The Express "Buy" button. Creates a Stripe Checkout Session and sends the
 * buyer to Stripe's hosted page. Works without JavaScript: a plain post gets
 * a 303 to checkout.stripe.com (allowed by form-action in next.config.ts).
 * On failure the button shows the error and the phone number instead.
 */
export async function startExpressCheckout(): Promise<CheckoutState> {
  const h = await headers();
  if (!checkoutReady()) {
    return { error: "Online checkout isn’t switched on yet." };
  }
  if (!rateLimit(CHECKOUT_LIMIT, ipFromHeaders(h))) {
    return { error: "Too many tries in a row. Wait a few minutes and try again." };
  }
  // Next has already rejected a Server Action whose Origin names another
  // host, so this is the site's own origin (vercel.app, the custom domain
  // or localhost). Anything odd falls back to the canonical URL.
  const origin = h.get("origin");
  const base = origin && /^https?:\/\/[a-z0-9.:-]+$/i.test(origin) ? origin : SITE_URL;

  let url: string;
  try {
    url = await createExpressCheckout(base);
  } catch (err) {
    console.error("[checkout] could not start:", err);
    return { error: "Checkout didn’t start. Nothing was charged." };
  }
  redirect(url);
}
