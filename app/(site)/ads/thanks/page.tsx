import { adOffers } from "@/content/pricing";
import { pageMetadata } from "@/lib/metadata";
import { CheckoutThanks } from "@/components/checkout/CheckoutThanks";

/**
 * Where Stripe Checkout sends a buyer after paying for an ad
 * (success_url in lib/stripe.ts). See CheckoutThanks for the checks.
 */
export const metadata = pageMetadata({
  title: "Payment received",
  description: "Thanks for buying an ad.",
  path: "/ads/thanks",
  noindex: true,
});

export default async function AdsThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <CheckoutThanks
      sessionId={(await searchParams).session_id}
      offers={adOffers.map((o) => o.id)}
      what="ad"
      nextStep="to collect your offer, logo and photos, and to check your ad fits."
      back={{ href: "/ads#buy", label: "Back to the ads" }}
      crumb={{ name: "Ads", href: "/ads" }}
    />
  );
}
