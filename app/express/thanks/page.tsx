import { express } from "@/content/pricing";
import { owner, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { getExpressSession } from "@/lib/stripe";
import { EmailText, LinkButton, PageHeader, TextLink } from "@/components/ui";
import { SuccessCheck } from "@/components/forms/SuccessCheck";
import { replyWindow } from "@/components/forms/copy";

/**
 * Where Stripe Checkout sends a buyer after paying for Express
 * (success_url in lib/stripe.ts). It asks Stripe whether the session in the
 * URL was completed, so a hand-typed URL never shows a receipt-like page.
 * A bank debit completes before it is paid, so that case says "processing".
 * Linked from nowhere, noindex, and rendered per request.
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
  const raw = (await searchParams).session_id;
  const session = typeof raw === "string" ? await getExpressSession(raw) : null;
  const call = (
    <TextLink href={`tel:${site.phone.tel}`} className="whitespace-nowrap">
      {site.phone.display}
    </TextLink>
  );

  if (!session?.complete) {
    return (
      <PageHeader
        label="Checkout"
        title="No payment to show here."
        lede={
          <>
            If you paid, Stripe has your payment and I&rsquo;ll be in touch {replyWindow}. To check sooner, call {call}{" "}
            or email{" "}
            <TextLink href={`mailto:${site.email}`}>
              <EmailText email={site.email} />
            </TextLink>
            .
          </>
        }
      >
        <LinkButton href="/pricing#express" variant="ghost" arrow>
          Back to {express.name}
        </LinkButton>
      </PageHeader>
    );
  }

  return (
    <PageHeader
      label={
        <span className="inline-flex items-center gap-3">
          <SuccessCheck className="size-7" />
          {session.paid ? "Payment received" : "Order received"}
        </span>
      }
      title={session.business ? `Thanks. ${session.business}’s site is next.` : "Thanks. Your site is next."}
      lede={
        <>
          {express.name}, {express.priceLabel}
          {session.paid
            ? ", paid."
            : ". Your bank payment is processing; it can take a few business days to clear."}{" "}
          I&rsquo;ll get in touch
          {session.email ? (
            <>
              {" "}
              at{" "}
              <span className="font-semibold text-fg">
                <EmailText email={session.email} />
              </span>
            </>
          ) : null}{" "}
          {replyWindow} to collect your text, logo and photos, and to check your project fits.{" "}
          <span className="whitespace-nowrap">— {owner.firstName}</span>
        </>
      }
    >
      <p className="text-fg-muted measure">
        Want to start sooner? Call {call} or send what you have to{" "}
        <TextLink href={`mailto:${site.email}`}>
          <EmailText email={site.email} />
        </TextLink>
        .
      </p>
      <ul className="mt-10 flex flex-wrap gap-3">
        <li>
          <LinkButton href="/" variant="ghost">
            Back to the home page
          </LinkButton>
        </li>
        <li>
          <LinkButton href="/work" variant="ghost" arrow>
            See my work
          </LinkButton>
        </li>
      </ul>
    </PageHeader>
  );
}
