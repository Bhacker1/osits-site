import { Fragment, type ReactNode } from "react";
import {
  FilePen,
  Handshake,
  KeyRound,
  Megaphone,
  PanelsTopLeft,
  Phone,
  type LucideIcon,
} from "@/components/ui/icons";
import { adOffers, express, guarantees, ongoing, tierById, tiers, type TierId } from "@/content/pricing";
import { moneyFaq } from "@/content/faq";
import { callInvite, handover, promises, steps } from "@/content/process";
import { site } from "@/content/site";
import { replyWindow } from "@/components/forms/copy";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, offerCatalog, webPage } from "@/lib/schema";
import { checkoutReady } from "@/lib/stripe";
import { ExpressOffer } from "@/components/express/ExpressOffer";
import { SectionNav } from "@/components/ui/SectionNav";
import {
  CtaBand,
  Details,
  EmailText,
  Eyebrow,
  Heading,
  JsonLd,
  LinkButton,
  Lit,
  ManualSection,
  PageHeader,
  Section,
  TextLink,
  cx,
  toneClass,
} from "@/components/ui";
import { FinderRules } from "./_components/FinderRules";
import { PackageCards } from "./_components/PackageCards";
import { PackageFinder } from "./_components/PackageFinder";
import type { FinderTier, PageLimits } from "./_components/finder-logic";
import "./_components/pricing.css";

/* ------------------------------------------------------------ content */

function tier(id: TierId) {
  const t = tierById(id);
  if (!t) throw new Error(`content/pricing.ts: missing tier "${id}"`);
  return t;
}

/** "Up to 15 pages" → 15. Fails the build rather than guess if the wording changes. */
function pageLimit(id: TierId): number {
  const match = tier(id)
    .inclusions.map((item) => /^Up to (\d+)/i.exec(item))
    .find(Boolean);
  if (!match) throw new Error(`content/pricing.ts: no "Up to N pages" inclusion for "${id}"`);
  return Number(match[1]);
}

const essentials = tier("essentials");
const professional = tier("professional");
const custom = tier("custom");
const limits: PageLimits = { essentials: pageLimit("essentials"), professional: pageLimit("professional") };
const finderTiers: FinderTier[] = tiers.map(({ id, name, priceLabel, timeline }) => ({
  id,
  name,
  priceLabel,
  timeline,
}));

const perMonth = (label: string) => label.replace("/month", " a month");
const noDot = (s: string) => s.replace(/\.$/, "");

const fromFaq = moneyFaq.find((f) => f.q.includes("from"));
const otherMoneyFaq = moneyFaq.filter((f) => f !== fromFaq);
const ownership = promises.find((p) => p.promise === "Yours to keep");

const ALWAYS_INCLUDED: { icon: LucideIcon; text: string }[] = [
  { icon: Phone, text: noDot(steps[0].title) },
  { icon: PanelsTopLeft, text: noDot(steps[1].title) },
  { icon: FilePen, text: noDot(steps[2].title) },
  { icon: KeyRound, text: "You own the code, domain and hosting" },
  { icon: Handshake, text: noDot(guarantees.find((g) => g.id === "satisfaction")?.title ?? "") },
].filter((item) => item.text);

const GUARANTEE_ICON: Record<string, LucideIcon> = {
  mockup: PanelsTopLeft,
  fixed: FilePen,
  satisfaction: Handshake,
};

/**
 * "Other ways to get a website", as a table: the same three fair
 * descriptions as before, split into the rows a buyer compares. Nothing is
 * claimed about a column that its description didn't already say.
 */
const COMPARE_COLUMNS = ["Website builders, including AI builders", "Agencies", site.name] as const;
const COMPARE_ROWS: { label: string; cells: readonly [string, string, string] }[] = [
  {
    label: "Who builds it",
    cells: [
      "You do. Quick to start, and fine if you want to do it yourself.",
      "A team, with a process.",
      "One person designs and builds it.",
    ],
  },
  {
    label: "What you pay",
    cells: [
      "A subscription that continues for as long as the site is up. You rent the site.",
      "Usually a higher price.",
      `A fixed fee. You own everything, and hosting is typically ${perMonth(ongoing.hostingLabel)}.`,
    ],
  },
  {
    label: "Who you talk to",
    cells: ["Support is a queue.", "You’ll often work through an account manager.", "You can call the person who built it."],
  },
];

/** After launch: what you pay, and who you pay. */
const COSTS: { item: string; note?: string; cost: ReactNode; payee: string }[] = [
  {
    item: "Hosting",
    cost: (
      <>
        Typically <span className="whitespace-nowrap">{ongoing.hostingLabel}</span>
      </>
    ),
    payee: "Your hosting account, in your name",
  },
  { item: "Domain", cost: "Your registrar’s price", payee: "Your registrar, in your name" },
  {
    item: "Care plan",
    note: "(optional)",
    cost: (
      <>
        From <span className="whitespace-nowrap">{ongoing.carePlanLabel}</span>
      </>
    ),
    payee: site.name,
  },
  // Professional and Custom can take payments and connect booking or email
  // tools; those providers bill the client directly.
  {
    item: "Card processing",
    note: "(if you take payments online)",
    cost: "The processor’s standard fee",
    payee: "Your card processor, such as Stripe or Square, directly",
  },
  {
    item: "Booking or email tools",
    note: "(if your site uses one)",
    cost: "That tool’s own price, if any",
    payee: "The tool’s provider, directly",
  },
  { item: "Website-builder subscription", cost: "$0", payee: "No one. There isn’t one." },
];

/* ----------------------------------------------------------- metadata */

const PATH = "/pricing";
const TITLE = `Website pricing, fixed fee from ${essentials.priceLabel}`;
// concept-A §4.4
const DESCRIPTION = `${express.name}, a finished one-page site, ${express.priceLabel} flat. Essentials from ${essentials.priceLabel}, Professional from ${professional.priceLabel}, Custom from ${custom.priceLabel}. Fixed fees agreed in advance, care plans from ${perMonth(ongoing.carePlanLabel)}, and no lock-in.`;

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, ogImage: null });

/* --------------------------------------------------------------- page */

export default function PricingPage() {
  const ready = checkoutReady();
  return (
    <>
      <JsonLd
        data={graph(
          webPage({ path: PATH, name: "Pricing", description: DESCRIPTION }),
          breadcrumbList([{ name: "Pricing", path: PATH }]),
          offerCatalog(),
        )}
      />

      <PageHeader
        label="Pricing"
        title={
          <>
            Plain prices. <Lit size="display">Fixed fees.</Lit>
          </>
        }
        lede={`${express.name} is a flat ${express.priceLabel}${ready ? " you can buy right here" : ""}. Every other project is a fixed fee, line-itemed and signed before work starts. Those prices are starting points; your proposal shows exactly what’s included for your business.`}
      />
      <SectionNav
        items={[
          { id: "packages", label: "Packages" },
          { id: "express", label: "Express" },
          { id: "compare", label: "Compare" },
          { id: "finder", label: "Which one fits" },
          { id: "from", label: "Costs" },
          { id: "guarantees", label: "Guarantees" },
          { id: "money-questions", label: "Questions" },
        ]}
      />

      {/* ------------------------------------------------------- packages */}
      <Section tone="day" id="packages" labelledBy="packages-title" rhythm="none" className="pt-section pb-section-tight">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="max-w-[44rem]">
            <Eyebrow>Packages</Eyebrow>
            <Heading id="packages-title" className="mt-4">
              Pick a starting point.
            </Heading>
          </div>
          <LinkButton href="#finder" variant="ghost" arrow>
            Not sure? Three questions
          </LinkButton>
        </div>

        <div className="mt-stack">
          <PackageCards />
        </div>

        <h3 id="always-title" className="label mt-10 text-fg-muted lg:mt-12">
          Always included, whichever package you choose
        </h3>
        <ul role="list" aria-labelledby="always-title" className="pp-always panel panel-flat mt-4">
          {ALWAYS_INCLUDED.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-small font-medium text-fg">
              <span className="icon-tile">
                <Icon aria-hidden="true" strokeWidth={1.75} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </Section>

      {/* -------------------------------------------------------- express */}
      {/* Its own block (not inside #packages), so the section nav can mark
          "Express" while it is on screen. The article is the #express target. */}
      <Section tone="day" as="div" rhythm="none" className="pb-section-tight">
        <ExpressOffer id="express" titleId="express-title" />
        {/* The ads are the other thing sold online; their own page is /ads. */}
        <div className="panel panel-flat mt-5 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <span className="icon-tile">
              <Megaphone aria-hidden="true" strokeWidth={1.75} />
            </span>
            {/* Spaces between the offers, so the line can wrap there on a phone. */}
            <p className="min-w-0 text-fg">
              <span className="font-semibold">Ads, {ready ? "bought online" : "at flat prices"} too:</span>{" "}
              {adOffers.map((o, i) => (
                <Fragment key={o.id}>
                  {i > 0 ? (
                    <>
                      {" "}
                      <span aria-hidden="true" className="text-fg-subtle">
                        ·
                      </span>{" "}
                    </>
                  ) : null}
                  <span className="whitespace-nowrap">
                    {o.name} <span className="font-semibold tabular-nums">{o.priceLabel}</span>
                  </span>
                </Fragment>
              ))}
            </p>
          </div>
          <LinkButton href="/ads" variant="ghost" arrow className="shrink-0 self-start sm:self-auto">
            See the ads
          </LinkButton>
        </div>
      </Section>

      {/* -------------------------------------------------------- compare */}
      <ManualSection
        id="compare"
        layout="stack"
        label="Compare"
        title="Other ways to get a website."
        intro="Each has its place. Here’s a fair picture of how they differ."
      >
        <div className="panel overflow-hidden">
          {/* Focusable so a keyboard can scroll it sideways on a phone. */}
          <div className="pp-scroll" role="region" aria-labelledby="compare-caption" tabIndex={0}>
            <table className="pp-compare">
              <caption id="compare-caption" className="sr-only">
                How a website builder, an agency and {site.name} compare
              </caption>
              <thead>
                <tr>
                  <td />
                  {COMPARE_COLUMNS.map((name, i) => (
                    <th
                      key={name}
                      scope="col"
                      className="text-h4 font-semibold text-fg"
                      data-self={i === COMPARE_COLUMNS.length - 1 ? "" : undefined}
                    >
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="label text-fg-muted">
                      {row.label}
                    </th>
                    {row.cells.map((cell, i) => (
                      <td key={cell} data-self={i === row.cells.length - 1 ? "" : undefined}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-4 text-small text-fg-muted sm:hidden">Scroll the table sideways to see all three.</p>
      </ManualSection>

      {/* --------------------------------------------------------- finder */}
      <ManualSection
        id="finder"
        layout="stack"
        label="Package finder"
        title="Not sure which fits? Three questions."
        intro="Answer them and I’ll point you to a starting package, with the reason. It’s a starting point for our call, not a quote."
      >
        <div className="grid gap-x-6 gap-y-6 lg:grid-cols-12">
          <PackageFinder tiers={finderTiers} limits={limits} />

          <div className="lg:col-span-7 [@media(scripting:none)]:hidden">
            <div className="panel panel-flat px-6 sm:px-8">
              <Details summary="How the finder decides" className="border-b-0">
                <FinderRules limits={limits} captionId="finder-rules-note" />
              </Details>
            </div>
          </div>

          <div className="hidden lg:col-span-12 [@media(scripting:none)]:block">
            <div className="panel max-w-[52rem] p-6 sm:p-8">
              <p className="text-body-l text-fg measure">
                The finder needs JavaScript to answer, so here are the rules it follows. Start at rule 1 and stop at
                the first one that fits.
              </p>
              <div className="mt-6">
                <FinderRules limits={limits} captionId="finder-rules-note-static" />
              </div>
            </div>
          </div>
        </div>
      </ManualSection>

      {/* ------------------------------------------ from + after launch */}
      {/* The ManualSection rhythm (hairline above, space split around it),
          with the "from" panel under the heading in the sticky column and
          the after-launch costs beside it. #from is the section,
          #after-launch the costs panel (/process and the home page link it). */}
      <Section tone="day" id="from" labelledBy="from-title" rhythm="none" className="pb-section-tight">
        <div className="grid gap-y-8 border-t border-hairline pt-section-tight lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-(--sticky-top)">
              <Eyebrow>Costs</Eyebrow>
              <Heading id="from-title" className="mt-4 max-w-[12em]">
                What you pay, in plain numbers.
              </Heading>
              {fromFaq ? (
                <div className="panel panel-lit mt-8 p-6 sm:p-8">
                  <h3 className="text-h4 font-semibold text-fg">What &ldquo;from&rdquo; means.</h3>
                  <p className="mt-2 text-fg-muted">{fromFaq.a}</p>
                </div>
              ) : null}
            </div>
          </div>

          <section
            id="after-launch"
            aria-labelledby="after-launch-title"
            className="panel min-w-0 p-6 sm:p-8 lg:col-span-7 lg:p-9"
          >
            <h3 id="after-launch-title" className="text-h3 font-semibold text-fg">
              After launch.
            </h3>
            {/* The same two numbers as the table's rows: a summary for wide
                screens, left out on a phone where the table is right below. */}
            <p className="mt-3 text-body-l text-fg-muted measure max-sm:hidden">
              Care plans start at {perMonth(ongoing.carePlanLabel)}. Hosting typically costs{" "}
              {perMonth(ongoing.hostingLabel)}, billed to your own account.
            </p>
            <table role="table" className="costs-table mt-6">
              <caption className="sr-only">What you pay after launch, and who you pay</caption>
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col" className="label text-fg-subtle">
                    Item
                  </th>
                  <th role="columnheader" scope="col" className="label text-fg-subtle">
                    Cost
                  </th>
                  <th role="columnheader" scope="col" className="label text-fg-subtle">
                    Paid to
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="text-fg">
                {COSTS.map((row) => (
                  <tr role="row" key={row.item}>
                    <th role="rowheader" scope="row">
                      {row.item}
                      {row.note ? <span className="font-normal text-fg-muted"> {row.note}</span> : null}
                    </th>
                    <td role="cell">{row.cost}</td>
                    <td role="cell" className="text-fg-muted">
                      <span aria-hidden="true" className="costs-cell-label">
                        Paid to:{" "}
                      </span>
                      {row.payee}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {ongoing.carePlanInclusions.length > 0 ? (
              <div className="mt-6 border-t border-hairline pt-6">
                <h4 className="label text-fg-muted">What a care plan covers</h4>
                <ul role="list" className="mt-3 flex flex-col gap-2 text-fg">
                  {ongoing.carePlanInclusions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-5 text-small text-fg-muted">What a care plan covers is agreed in your proposal.</p>
            )}
          </section>
        </div>
      </Section>

      {/* ----------------------------------------------------- guarantees */}
      <ManualSection id="guarantees" layout="stack" label="Guarantees" title="Before you sign, and after launch.">
        <ul role="list" className="grid gap-5 lg:grid-cols-3 lg:gap-6">
          {guarantees.map((g) => {
            const Icon = GUARANTEE_ICON[g.id] ?? Handshake;
            return (
              <li key={g.id} className="panel p-6 sm:p-8">
                <div className="flex items-center gap-4 lg:flex-col lg:items-start lg:gap-5">
                  <span className="icon-tile">
                    <Icon aria-hidden="true" strokeWidth={1.75} />
                  </span>
                  <h3 className="text-h4 font-semibold text-fg">{g.title}</h3>
                </div>
                <p className="mt-3 text-fg-muted lg:mt-2">{g.body}</p>
              </li>
            );
          })}
        </ul>
      </ManualSection>

      {/* ------------------------------------------- you own everything */}
      {ownership ? (
        <Section tone="day" id="ownership" labelledBy="ownership-title" rhythm="none" className="pb-section-tight">
          <div className={cx(toneClass("night"), "pp-night")}>
            <div className="ambient" aria-hidden="true" />
            <span aria-hidden="true" className="pp-night-edge" />
            <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-x-12 lg:p-12">
              <div className="lg:col-span-5">
                <Eyebrow>{ownership.promise}</Eyebrow>
                <Heading id="ownership-title" className="mt-4">
                  You own <Lit>everything.</Lit>
                </Heading>
                <p className="mt-5 text-fg-muted measure">{ownership.whatIDo}</p>
              </div>
              <ul role="list" className="grid gap-3 self-center sm:grid-cols-2 lg:col-span-7">
                {handover.map((item) => (
                  <li key={item} className="panel panel-flat flex items-start gap-4 p-4 sm:p-5">
                    <span className="icon-tile">
                      <KeyRound aria-hidden="true" strokeWidth={1.75} />
                    </span>
                    <span className="self-center text-fg">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>
      ) : null}

      {/* ----------------------------------------------- money questions */}
      <ManualSection id="money-questions" last label="Questions" title="Money questions.">
        <div className="border-t border-hairline">
          {otherMoneyFaq.map((f) => (
            <Details key={f.q} summary={f.q} name="money-faq">
              <p>{f.a}</p>
            </Details>
          ))}
        </div>
        <p className="mt-6 text-fg-muted">
          Something else? Email{" "}
          <TextLink href={`mailto:${site.email}`}>
            <EmailText email={site.email} />
          </TextLink>
          . I reply {replyWindow}.
        </p>
      </ManualSection>

      <CtaBand
        title="Start with a free call."
        sub={callInvite}
        primary={{ href: "/contact", label: "Get a free homepage mockup" }}
        secondary={{ href: "/process", label: "How it works" }}
      />
    </>
  );
}
