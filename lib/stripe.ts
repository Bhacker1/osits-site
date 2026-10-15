import "server-only";
import { buyable, type BuyableId } from "../content/pricing";

/**
 * Stripe Checkout for what the site sells online: Express and the two ad
 * offers (`buyable` in content/pricing.ts). Plain fetch against the REST API
 * (no SDK), like the rest of lib/.
 *
 * Prices are built inline from content/pricing.ts (price_data), so there
 * is nothing to set up in the Stripe dashboard: change a price there and
 * redeploy. Card details go to checkout.stripe.com and never touch this
 * site. The only secret is STRIPE_SECRET_KEY (an sk_ or rk_ key), set in
 * Vercel; without it, checkoutReady() is false and every offer falls back
 * to "Start with a free call".
 */

type Offer = (typeof buyable)[number];

/** Where Stripe sends the buyer back to, per offer. */
const RETURN_PATHS: Record<BuyableId, { thanks: string; cancel: string }> = {
  express: { thanks: "/express/thanks", cancel: "/pricing#express" },
  "ad-static": { thanks: "/ads/thanks", cancel: "/ads#ad-static" },
  "ad-motion": { thanks: "/ads/thanks", cancel: "/ads#ad-motion" },
};

const API = "https://api.stripe.com/v1";

function secretKey(): string | undefined {
  return process.env.STRIPE_SECRET_KEY?.trim() || undefined;
}

/** True when a key is configured. Read at build time by the static pages. */
export function checkoutReady(): boolean {
  return Boolean(secretKey());
}

/** A Checkout Session id as Stripe issues it (cs_test_… / cs_live_…). */
export const SESSION_ID = /^cs_(?:test|live)_[A-Za-z0-9]{10,200}$/;

async function stripeFetch(path: string, init: { method: "GET" | "POST"; body?: URLSearchParams }) {
  const key = secretKey();
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  try {
    const res = await fetch(`${API}${path}`, {
      method: init.method,
      headers: {
        Authorization: `Bearer ${key}`,
        ...(init.body && { "Content-Type": "application/x-www-form-urlencoded" }),
      },
      body: init.body,
      cache: "no-store",
      signal: ctrl.signal,
    });
    const json = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      const err = json.error as { message?: string; type?: string } | undefined;
      throw new Error(`Stripe ${res.status} ${err?.type ?? ""}: ${err?.message ?? "unknown error"}`);
    }
    return json;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Start a Checkout Session for one offer and return Stripe's hosted URL.
 * `origin` is this site's own origin (the Server Action checks it), so the
 * buyer comes back to whichever host they bought from.
 */
export async function createCheckout(offer: Offer, origin: string): Promise<string> {
  const paths = RETURN_PATHS[offer.id];
  const p = new URLSearchParams({
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(offer.price * 100),
    "line_items[0][price_data][product_data][name]": offer.checkoutName,
    "line_items[0][price_data][product_data][description]": offer.forWhom,
    // What's needed to get started, asked on Stripe's page: email is always
    // collected; phone and business name are required, the current site not.
    "phone_number_collection[enabled]": "true",
    "custom_fields[0][key]": "business",
    "custom_fields[0][label][type]": "custom",
    "custom_fields[0][label][custom]": "Business name",
    "custom_fields[0][type]": "text",
    "custom_fields[1][key]": "website",
    "custom_fields[1][label][type]": "custom",
    "custom_fields[1][label][custom]": "Current website, if any",
    "custom_fields[1][type]": "text",
    "custom_fields[1][optional]": "true",
    "metadata[offer]": offer.id,
    "payment_intent_data[description]": offer.checkoutName,
    "payment_intent_data[metadata][offer]": offer.id,
    success_url: `${origin}${paths.thanks}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${paths.cancel}`,
  });
  const session = await stripeFetch("/checkout/sessions", { method: "POST", body: p });
  const url = session.url;
  if (typeof url !== "string" || !url.startsWith("https://checkout.stripe.com/")) {
    throw new Error("Stripe returned no checkout URL");
  }
  return url;
}

/**
 * paid: the money is in. complete-but-not-paid: checkout finished with a
 * delayed method (a US bank debit takes a few business days to clear).
 */
export type PaidSession = {
  offer: Offer;
  paid: boolean;
  complete: boolean;
  email: string | null;
  business: string | null;
};

/**
 * A thanks page's check: was this session one of `offers`, and was it
 * actually paid? null if unknown, or if it was for something else.
 */
export async function getCheckoutSession(id: string, offers: readonly BuyableId[]): Promise<PaidSession | null> {
  if (!SESSION_ID.test(id)) return null;
  try {
    const s = await stripeFetch(`/checkout/sessions/${id}`, { method: "GET" });
    const offerId = (s.metadata as Record<string, string> | undefined)?.offer;
    const offer = buyable.find((o) => o.id === offerId);
    if (!offer || !offers.includes(offer.id)) return null;
    const details = s.customer_details as { email?: string | null } | null;
    const fields = (s.custom_fields as { key: string; text?: { value?: string | null } }[] | undefined) ?? [];
    return {
      offer,
      paid: s.payment_status === "paid",
      complete: s.status === "complete",
      email: details?.email ?? null,
      business: fields.find((f) => f.key === "business")?.text?.value ?? null,
    };
  } catch (err) {
    console.error("[stripe] session lookup failed:", err);
    return null;
  }
}
