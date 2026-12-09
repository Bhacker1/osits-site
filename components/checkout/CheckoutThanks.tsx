import type { ReactNode } from "react";
import type { BuyableId } from "@/content/pricing";
import { owner, site } from "@/content/site";
import { getCheckoutSession, type PaidSession } from "@/lib/stripe";
import {
  EmailText,
  Eyebrow,
  Heading,
  LinkButton,
  PageHeader,
  Section,
  TextLink,
  listNumber,
} from "@/components/ui";
import type { PageCrumb } from "@/components/ui/PageHeader";
import { ArrowLeft, Mail, Phone } from "@/components/ui/icons";
import { SuccessCheck } from "@/components/forms/SuccessCheck";
import { replyWindow } from "@/components/forms/copy";

const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * The page Stripe Checkout sends a buyer back to (success_url in
 * lib/stripe.ts). It asks Stripe whether the session in the URL was
 * completed and was for one of `offers`, so a hand-typed URL never shows a
 * receipt-like page. A bank debit completes before it is paid, so that case
 * says "processing". Used by /express/thanks and /ads/thanks (both noindex,
 * linked from nowhere, rendered per request).
 *
 * Under the night PageHeader, a day section with the next steps as panels,
 * built only from what the page already says: when I get in touch and why,
 * the phone number and email, and where to go meanwhile. No CtaBand: the
 * buyer has already bought.
 */
type ThanksProps = {
  offers: readonly BuyableId[];
  /** Ends "I'll get in touch … {replyWindow} …": what that first contact is for. */
  nextStep: string;
  /** "site" → "Thanks. Acme’s site is next." */
  what: string;
  /** Where "No payment to show here" points back to. */
  back: { href: string; label: string };
  /** The page this checkout started from, for the breadcrumb (Home › {crumb} › Checkout). */
  crumb: PageCrumb;
};

export async function CheckoutThanks({ sessionId, ...props }: ThanksProps & { sessionId: string | string[] | undefined }) {
  const session = typeof sessionId === "string" ? await getCheckoutSession(sessionId, props.offers) : null;
  return <CheckoutThanksView session={session} {...props} />;
}

/** The page itself, given Stripe's answer (null: no session, or not one of `offers`). */
export function CheckoutThanksView({
  session,
  nextStep,
  what,
  back,
  crumb,
}: ThanksProps & { session: PaidSession | null }) {
  const call = (
    <TextLink href={`tel:${site.phone.tel}`} className="whitespace-nowrap">
      {site.phone.display}
    </TextLink>
  );
  const email: ReactNode = (
    <TextLink href={`mailto:${site.email}`}>
      <EmailText email={site.email} />
    </TextLink>
  );

  if (!session?.complete) {
    return (
      <>
        <PageHeader
          crumbs={[crumb]}
          crumbName="Checkout"
          label="Checkout"
          title="No payment to show here."
          lede={<>If you paid, Stripe has your payment and I&rsquo;ll be in touch {replyWindow}.</>}
        >
          <LinkButton href={back.href} variant="ghost" icon={<ArrowLeft strokeWidth={1.75} />}>
            {back.label}
          </LinkButton>
        </PageHeader>

        <Section tone="day" labelledBy="check-title">
          <Eyebrow>To check sooner</Eyebrow>
          <Heading id="check-title" size="h3" className="mt-4">
            Call or email me directly.
          </Heading>
          <ul role="list" className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 lg:max-w-[56rem]">
            <li className="panel flex items-start gap-4 p-6 sm:p-8">
              <span className="icon-tile">
                <Phone aria-hidden="true" strokeWidth={1.75} />
              </span>
              <p className="flex min-w-0 flex-col gap-1">
                <span className="label text-fg-subtle">Call</span>
                <span className="text-h4 font-semibold">{call}</span>
              </p>
            </li>
            <li className="panel flex items-start gap-4 p-6 sm:p-8">
              <span className="icon-tile">
                <Mail aria-hidden="true" strokeWidth={1.75} />
              </span>
              <p className="flex min-w-0 flex-col gap-1">
                <span className="label text-fg-subtle">Email</span>
                {/* The address is wider than the column on a narrow phone: let it break. */}
                <span className="text-h4 font-semibold [overflow-wrap:anywhere]">{email}</span>
              </p>
            </li>
          </ul>
        </Section>
      </>
    );
  }

  const { offer } = session;
  const steps: { title: ReactNode; body: ReactNode }[] = [
    {
      title: <>I&rsquo;ll be in touch {replyWindow}.</>,
      body: session.email ? (
        <>
          At{" "}
          <span className="font-semibold text-fg">
            <EmailText email={session.email} />
          </span>
          , {nextStep} <span className="whitespace-nowrap">— {owner.firstName}</span>
        </>
      ) : (
        <>
          {upperFirst(nextStep)} <span className="whitespace-nowrap">— {owner.firstName}</span>
        </>
      ),
    },
    {
      title: "Want to start sooner?",
      body: (
        <>
          Call {call} or send what you have to {email}.
        </>
      ),
    },
    {
      title: "Meanwhile",
      body: (
        <span className="flex flex-wrap gap-3 pt-1">
          <LinkButton href="/" variant="ghost">
            Back to the home page
          </LinkButton>
          <LinkButton href="/work" variant="ghost" arrow>
            See my work
          </LinkButton>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        crumbs={[crumb]}
        crumbName="Checkout"
        label={
          <span className="inline-flex items-center gap-3">
            <SuccessCheck className="size-6" />
            {session.paid ? "Payment received" : "Order received"}
          </span>
        }
        title={session.business ? `Thanks. ${session.business}’s ${what} is next.` : `Thanks. Your ${what} is next.`}
        lede={
          <>
            {offer.name}, {offer.priceLabel}
            {session.paid ? ", paid." : ". Your bank payment is processing; it can take a few business days to clear."}
          </>
        }
      />

      <Section tone="day" labelledBy="next-title">
        <Eyebrow>Next steps</Eyebrow>
        <Heading id="next-title" size="h3" className="mt-4">
          What happens now.
        </Heading>
        <ol role="list" className="mt-8 grid gap-5 lg:grid-cols-3">
          {steps.map((step, i) => (
            <li key={i} className="panel flex flex-col p-6 sm:p-8">
              <span aria-hidden="true" className="list-num">
                {listNumber(i)}
              </span>
              <h3 className="mt-3 text-h4 font-semibold text-fg">{step.title}</h3>
              <div className="mt-2 text-fg-muted">{step.body}</div>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}
