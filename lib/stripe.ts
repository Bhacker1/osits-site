import "server-only";
import { express } from "../content/pricing";

/**
 * Stripe Checkout for the Express offer, the only thing sold online. Plain
 * fetch against the REST API (no SDK), like the rest of lib/.
 *
 * The price is built inline from content/pricing.ts (price_data), so there
 * is nothing to set up in the Stripe dashboard: change the price there and
 * redeploy. Card details go to checkout.stripe.com and never touch this
 * site. The only secret is STRIPE_SECRET_KEY (an sk_ or rk_ key), set in
 * Vercel; without it, checkoutReady() is false and the offer falls back to
 * "Start with a free call".
 */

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
 * Start a Checkout Session for Express and return Stripe's hosted URL.
 * `origin` is this site's own origin (the Server Action checks it), so the
 * buyer comes back to whichever host they bought from.
 */
export async function createExpressCheckout(origin: string): Promise<string> {
  const p = new URLSearchParams({
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(express.price * 100),
    "line_items[0][price_data][product_data][name]": express.checkoutName,
    "line_items[0][price_data][product_data][description]": express.forWhom,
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
    "metadata[offer]": express.id,
    "payment_intent_data[description]": express.checkoutName,
    "payment_intent_data[metadata][offer]": express.id,
    success_url: `${origin}/express/thanks?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing#express`,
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
export type PaidSession = { paid: boolean; complete: boolean; email: string | null; business: string | null };

/** The /express/thanks page's check: was this session actually paid? null if unknown. */
export async function getExpressSession(id: string): Promise<PaidSession | null> {
  if (!SESSION_ID.test(id)) return null;
  try {
    const s = await stripeFetch(`/checkout/sessions/${id}`, { method: "GET" });
    if ((s.metadata as Record<string, string> | undefined)?.offer !== express.id) return null;
    const details = s.customer_details as { email?: string | null } | null;
    const fields = (s.custom_fields as { key: string; text?: { value?: string | null } }[] | undefined) ?? [];
    return {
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
