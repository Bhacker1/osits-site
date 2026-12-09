import { express } from "@/content/pricing";
import { pageMetadata } from "@/lib/metadata";
import { CheckoutThanks } from "@/components/checkout/CheckoutThanks";

/**
 * Where Stripe Checkout sends a buyer after paying for Express
 * (success_url in lib/stripe.ts). See CheckoutThanks for the checks.
 */
export const metadata = pageMetadata({
  title: "Payment received",
  description: `Thanks for buying ${express.name}.`,
  path: "/express/thanks",
  noindex: true,
});

export default async function ExpressThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <CheckoutThanks
      sessionId={(await searchParams).session_id}
      offers={[express.id]}
      what="site"
      nextStep="to collect your text, logo and photos, and to check your project fits."
      back={{ href: "/pricing#express", label: `Back to ${express.name}` }}
      crumb={{ name: "Pricing", href: "/pricing" }}
    />
  );
}
