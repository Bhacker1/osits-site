import type { ReactNode } from "react";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage } from "@/lib/schema";
import { DirectLine, EmailText, JsonLd, PageHeader, Section, TextLink, formatCaptured } from "@/components/ui";

const PATH = "/privacy";
const TITLE = "Privacy";
// concept-A §4.4, minus the retention period (not sourced yet: OWNER sets it).
const DESCRIPTION =
  "What the forms and online checkout collect, where it goes, and how to have it deleted. No analytics, no cookies, no third-party scripts.";

/** Bump when this page's substance changes (not on every copy edit elsewhere). */
const UPDATED_ON = "2026-10-13";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

/*
 * "No analytics, no cookies, no third-party scripts" was verified against the
 * codebase on 2026-09-22: no next/script, no analytics packages, no cookie
 * reads or writes, and next.config.ts's CSP only allows this origin. Fonts
 * are self-hosted by next/font. If any of that changes, change this page.
 *
 * "Spam protection" was checked against lib/api-guard.ts on 2026-09-23: the
 * Server Actions read the IP from x-forwarded-for / x-real-ip only to key an
 * in-memory token bucket (5 lead messages per 10 minutes, 3 emergency pages
 * per hour). The Map lives in the server instance's memory; nothing writes it
 * to disk or a database, and lib/leads.ts never puts the IP in the Discord
 * message or a log line. If that changes, change the row.
 */
const ROWS: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "collect",
    title: "What the forms collect",
    body: (
      <p>
        Only what you type or choose in them: your name, email, phone number, business, website and message, plus any
        answers you pick, like a budget or a timeline.
      </p>
    ),
  },
  {
    id: "why",
    title: "Why",
    body: <p>To reply to you, or to respond to a website emergency. Nothing else.</p>,
  },
  {
    id: "where",
    title: "Where it goes",
    body: (
      <p>
        Each message passes through Vercel, the company that hosts this site, and arrives in a private Discord channel,
        where I, Beni, read it. I reply by email or phone.
      </p>
    ),
  },
  {
    id: "sharing",
    title: "Selling or sharing",
    body: (
      <p>
        None. I don&rsquo;t sell your details or share them with anyone else. Two services handle form messages on
        the way to me: Vercel, which hosts this site, and Discord, where the message arrives. Stripe handles
        payments.
      </p>
    ),
  },
  {
    id: "payments",
    title: "Paying online",
    body: (
      <p>
        If you buy Express, you pay on Stripe&rsquo;s checkout page, not on this site. Stripe takes your card details,
        email, phone number and business name, and shows me the order so I can build your site. I never see your full
        card number. <TextLink href="https://stripe.com/privacy" standalone={false}>Stripe&rsquo;s privacy policy</TextLink> covers what
        Stripe keeps.
      </p>
    ),
  },
  {
    id: "spam",
    title: "Spam protection",
    body: (
      <p>
        To stop floods of spam, the forms use your IP address to limit how many messages one connection can send in a
        short time. It&rsquo;s held only in the server&rsquo;s working memory, never saved to a database, and never
        sent to me.
      </p>
    ),
  },
  {
    id: "tracking",
    title: "Tracking",
    body: (
      <p>
        None. This site has no analytics, no cookies and no third-party scripts. The fonts are served from this site
        too, so opening a page doesn&rsquo;t tell another company you were here. Like any web host, Vercel sees your IP
        address when it sends you a page; this site doesn&rsquo;t record it.{" "}
        <TextLink href="/colophon" arrow>
          How this site is built
        </TextLink>
      </p>
    ),
  },
  {
    id: "delete",
    title: "Deleting your messages",
    body: (
      <p>
        Ask me any time and I&rsquo;ll delete your messages. Email{" "}
        <TextLink href={`mailto:${site.email}`}>
          <EmailText email={site.email} />
        </TextLink>
        .
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION }),
          breadcrumbList([{ name: TITLE, path: PATH }]),
        )}
      />

      <PageHeader
        tone="day"
        label="Privacy"
        title="Privacy, in plain words."
        lede="The short version: this site doesn’t track you. The only personal details it keeps are what you send me through a form."
      />

      <Section tone="day" as="div" rhythm="none" className="pt-section-tight pb-section">
        {/* Plain divs, not <section>s: each row is a short answer under its own
            H2, not a page-level region, so the landmarks list stays short. */}
        <div>
          {ROWS.map((row) => (
            <div
              key={row.id}
              id={row.id}
              className="grid gap-y-3 border-b border-hairline py-7 first:pt-0 lg:grid-cols-12 lg:gap-x-6 lg:py-9 lg:first:pt-0"
            >
              <h2 className="text-h4 font-semibold text-fg lg:col-span-4">{row.title}</h2>
              <div className="text-body-l text-fg-muted measure lg:col-span-8 lg:col-start-5">{row.body}</div>
            </div>
          ))}

          <div id="questions" className="grid gap-y-3 py-7 pb-0 lg:grid-cols-12 lg:gap-x-6 lg:py-9 lg:pb-0">
            <h2 className="text-h4 font-semibold text-fg lg:col-span-4">Questions</h2>
            <div className="lg:col-span-8 lg:col-start-5">
              <p className="text-body-l text-fg-muted">Ask me directly.</p>
              <DirectLine layout="inline" className="mt-2" />
            </div>
          </div>
        </div>

        <p className="label mt-8 text-fg-subtle">
          Last updated <time dateTime={UPDATED_ON}>{formatCaptured(UPDATED_ON)}</time>
        </p>
      </Section>
    </>
  );
}
