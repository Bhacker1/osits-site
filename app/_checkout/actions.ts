"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { buyableById } from "@/content/pricing";
import { CHECKOUT_LIMIT, ipFromHeaders, rateLimit } from "@/lib/api-guard";
import { SITE_URL } from "@/lib/site-url";
import { checkoutReady, createCheckout } from "@/lib/stripe";

export type CheckoutState = { error: string | null };

/**
 * Every "Buy" button (Express and the ads). The form posts the offer id in a
 * hidden field; anything that isn't a known offer is refused, and the price
 * always comes from content/pricing.ts, never from the form. Creates a
 * Stripe Checkout Session and sends the buyer to Stripe's hosted page.
 * Works without JavaScript: a plain post gets a 303 to checkout.stripe.com
 * (allowed by form-action in next.config.ts). On failure the button shows
 * the error and the phone number instead.
 */
export async function startCheckout(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const h = await headers();
  if (!checkoutReady()) {
    return { error: "Online checkout isn’t switched on yet." };
  }
  const offer = buyableById(form.get("offer"));
  if (!offer) {
    return { error: "That isn’t something I sell online." };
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
    url = await createCheckout(offer, base);
  } catch (err) {
    console.error("[checkout] could not start:", err);
    return { error: "Checkout didn’t start. Nothing was charged." };
  }
  redirect(url);
}
