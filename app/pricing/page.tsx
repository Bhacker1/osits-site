import { Check, FilePen, Handshake, KeyRound, PanelsTopLeft, Phone, type LucideIcon } from "@/components/ui/icons";
import { adOffers, express, guarantees, ongoing, tierById, tiers, type TierId } from "@/content/pricing";
import { moneyFaq } from "@/content/faq";
import { callInvite, handover, promises, steps } from "@/content/process";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, offerCatalog, webPage } from "@/lib/schema";
import { checkoutReady } from "@/lib/stripe";
import { ExpressOffer } from "@/components/express/ExpressOffer";
import {
  CtaBand,
  Details,
  EmailText,
  Heading,
  JsonLd,
  Label,
  LinkButton,
  Lit,
  PageHeader,
  Section,
  TextLink,
  cx,
  toneClass,
} from "@/components/ui";
import { ManualSection } from "../process/_components/ManualSection";
import { FinderRules } from "./_components/FinderRules";
import { PackageFinder } from "./_components/PackageFinder";
import { RateCard } from "./_components/RateCard";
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

const OTHER_WAYS = [
  {
    name: "Website builders, including AI builders",
    body: "Quick to start and fine if you want to do it yourself. You rent the site, the subscription continues for as long as it’s up, and support is a queue.",
  },
  {
    name: "Agencies",
    body: "A team and a process, usually at a higher price, and you’ll often work through an account manager.",
  },
  {
    name: site.name,
    body: `One person designs and builds it, at a fixed fee. You own everything, hosting is typically ${perMonth(ongoing.hostingLabel)}, and you can call the person who built it.`,
    self: true,
  },
];

/* ----------------------------------------------------------- metadata */

const PATH = "/pricing";
const TITLE = `Website pricing, fixed fee from ${essentials.priceLabel}`;
// concept-A §4.4
const DESCRIPTION = `${express.name}, a finished one-page site, ${express.priceLabel} flat. Essentials from ${essentials.priceLabel}, Professional from ${professional.priceLabel}, Custom from ${custom.priceLabel}. Fixed fees agreed in advance, care plans from ${perMonth(ongoing.carePlanLabel)}, and no lock-in.`;

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, ogImage: null });

/* --------------------------------------------------------------- page */

export default function PricingPage() {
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
        tone="day"
        label="Pricing"
        title={
          <>
            Plain prices. <Lit size="display">Fixed fees.</Lit>
          </>
        }
        lede={`${express.name} is a flat ${express.priceLabel}${checkoutReady() ? " you can buy right here" : ""}. Every other project is a fixed fee, line-itemed and signed before work starts. Those prices are starting points; your proposal shows exactly what’s included for your business.`}
      />

      {/* ------------------------------------------------------- packages */}
      {/* Bottom: section-tight, the space above the finder's hairline (the
          rule splits the gap between sections, see components/README.md). */}
      <Section tone="day" id="packages" labelledBy="packages-title" rhythm="none" className="pb-section-tight pt-section">
        <h2 id="packages-title" className="sr-only">
          Packages
        </h2>
        <ExpressOffer id="express" titleId="express-title" />
        {/* The ads are the other thing sold online; their own page is /ads. */}
        <div className="mt-6 flex flex-col gap-4 rounded-card border border-hairline bg-surface p-5 shadow-card-day sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="text-fg">
            <span className="font-semibold">Ads, {checkoutReady() ? "bought online" : "at flat prices"} too:</span>{" "}
            {adOffers.map((o, i) => (
              <span key={o.id} className="whitespace-nowrap">
                {i > 0 ? (
                  <span aria-hidden="true" className="mx-2 text-fg-muted">
                    ·
                  </span>
                ) : null}
                {o.name} <span className="font-semibold tabular-nums">{o.priceLabel}</span>
              </span>
            ))}
          </p>
          <LinkButton href="/ads" variant="ghost" arrow className="shrink-0 self-start sm:self-auto">
            See the ads
          </LinkButton>
        </div>
        <div className="mt-8">
          <RateCard />
        </div>

        {/* Top rule only: the finder section below brings its own. */}
        <div className="mt-10 border-t border-hairline pt-6 lg:pt-7">
          <h3 className="label text-fg-muted">Always included</h3>
          <ul role="list" className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
            {ALWAYS_INCLUDED.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-small font-medium text-fg">
                <Icon aria-hidden="true" strokeWidth={1.75} className="mt-px size-5 shrink-0 text-link" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* --------------------------------------------------------- finder */}
      <ManualSection
        id="finder"
        layout="stack"
        label="Package finder"
        title="Not sure which fits? Three questions."
        intro="Answer them and I’ll point you to a starting package, with the reason. It’s a starting point for our call, not a quote."
      >
        <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <PackageFinder tiers={finderTiers} limits={limits} />

          <div className="lg:col-span-7 [@media(scripting:none)]:hidden">
            <div className="border-t border-hairline">
              <Details summary="How the finder decides" className="border-b-0">
                <FinderRules limits={limits} captionId="finder-rules-note" />
              </Details>
            </div>
          </div>

          <div className="hidden lg:col-span-12 [@media(scripting:none)]:block">
            <p className="text-body-l text-fg measure">
              The finder needs JavaScript to answer, so here are the rules it follows. Start at rule 1 and stop at the
              first one that fits.
            </p>
            <div className="mt-6 max-w-[48rem]">
              <FinderRules limits={limits} captionId="finder-rules-note-static" />
            </div>
          </div>
        </div>
      </ManualSection>

      {/* ---------------------------------------------------- from means */}
      {fromFaq ? (
        <ManualSection id="from" label="Starting prices" title="What “from” means.">
          <p className="text-body-l text-fg measure">{fromFaq.a}</p>
        </ManualSection>
      ) : null}

      {/* --------------------------------------------------- after launch */}
      <ManualSection id="after-launch" label="Ongoing costs" title="After launch, in plain numbers.">
        <p className="text-body-l text-fg measure">
          Care plans start at {perMonth(ongoing.carePlanLabel)}. Hosting typically costs{" "}
          {perMonth(ongoing.hostingLabel)}, billed to your own account.
        </p>
        <div className="mt-8">
          <table className="costs-table">
            <caption className="sr-only">What you pay after launch, and who you pay</caption>
            <thead>
              <tr>
                <th scope="col" className="label text-fg-muted">
                  Item
                </th>
                <th scope="col" className="label text-fg-muted">
                  Cost
                </th>
                <th scope="col" className="label text-fg-muted">
                  Paid to
                </th>
              </tr>
            </thead>
            <tbody className="text-fg">
              <tr>
                <th scope="row">Hosting</th>
                <td>
                  Typically <span className="whitespace-nowrap">{ongoing.hostingLabel}</span>
                </td>
                <td className="text-fg-muted">Your hosting account, in your name</td>
              </tr>
              <tr>
                <th scope="row">Domain</th>
                <td>Your registrar’s price</td>
                <td className="text-fg-muted">Your registrar, in your name</td>
              </tr>
              <tr>
                <th scope="row">
                  Care plan <span className="font-normal text-fg-muted">(optional)</span>
                </th>
                <td>
                  From <span className="whitespace-nowrap">{ongoing.carePlanLabel}</span>
                </td>
                <td className="text-fg-muted">{site.name}</td>
              </tr>
              {/* Professional and Custom can take payments and connect booking or
                  email tools; those providers bill the client directly. */}
              <tr>
                <th scope="row">
                  Card processing <span className="font-normal text-fg-muted">(if you take payments online)</span>
                </th>
                <td>The processor’s standard fee</td>
                <td className="text-fg-muted">Your card processor, such as Stripe or Square, directly</td>
              </tr>
              <tr>
                <th scope="row">
                  Booking or email tools <span className="font-normal text-fg-muted">(if your site uses one)</span>
                </th>
                <td>That tool’s own price, if any</td>
                <td className="text-fg-muted">The tool’s provider, directly</td>
              </tr>
              <tr>
                <th scope="row">Website-builder subscription</th>
                <td>$0</td>
                <td className="text-fg-muted">No one. There isn’t one.</td>
              </tr>
            </tbody>
          </table>
        </div>
        {ongoing.carePlanInclusions.length > 0 ? (
          <div className="mt-8">
            <h3 className="label text-fg-muted">What a care plan covers</h3>
            <ul role="list" className="mt-3 flex flex-col gap-2 text-fg">
              {ongoing.carePlanInclusions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-6 text-small text-fg-muted">What a care plan covers is agreed in your proposal.</p>
        )}
      </ManualSection>

      {/* ----------------------------------------------------- guarantees */}
      <ManualSection id="guarantees" layout="stack" label="Guarantees" title="Before you sign, and after launch.">
        <ul role="list" className="grid gap-4 md:grid-cols-3 md:gap-6">
          {guarantees.map((g) => {
            const Icon = GUARANTEE_ICON[g.id] ?? Handshake;
            return (
              <li key={g.id} className="rounded-card border border-hairline bg-surface p-6 shadow-card-day sm:p-7">
                <Icon aria-hidden="true" strokeWidth={1.75} className="size-6 text-link" />
                <h3 className="mt-5 text-h4 font-semibold text-fg">{g.title}</h3>
                <p className="mt-2 text-fg-muted">{g.body}</p>
              </li>
            );
          })}
        </ul>
      </ManualSection>

      {/* ------------------------------------------- you own everything */}
      {ownership ? (
        <Section tone="day" id="ownership" labelledBy="ownership-title" rhythm="none" className="pb-section-tight">
          <div className={cx(toneClass("night"), "overflow-hidden rounded-media shadow-card-day")}>
            <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-6 lg:p-14">
              <div className="lg:col-span-5">
                <Label className="flex items-center gap-2">
                  <KeyRound aria-hidden="true" strokeWidth={1.75} className="size-4 text-lit" />
                  {ownership.promise}
                </Label>
                <Heading id="ownership-title" className="mt-4">
                  You own <Lit>everything.</Lit>
                </Heading>
                <p className="mt-5 text-fg-muted measure">{ownership.whatIDo}</p>
              </div>
              <ul role="list" className="self-center border-t border-hairline lg:col-span-6 lg:col-start-7">
                {handover.map((item) => (
                  <li key={item} className="flex items-start gap-4 border-b border-hairline py-4 last:border-b-0">
                    <Check aria-hidden="true" strokeWidth={1.75} className="mt-1 size-4 shrink-0 text-lit" />
                    <span className="text-fg">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>
      ) : null}

      {/* ----------------------------------------------------- other ways */}
      <ManualSection
        id="compare"
        layout="stack"
        label="Compare"
        title="Other ways to get a website."
        intro="Each has its place. Here’s a fair picture of how they differ."
      >
        <ul role="list" className="grid border-t border-hairline md:grid-cols-3">
          {OTHER_WAYS.map((way, i) => (
            <li
              key={way.name}
              className={cx(
                "py-6 md:py-8",
                i > 0 && "border-t border-hairline md:border-l md:border-t-0 md:pl-8",
                i < OTHER_WAYS.length - 1 && "md:pr-8",
              )}
            >
              <h3 className="text-h4 font-semibold text-fg">{way.name}</h3>
              <p className={cx("mt-3", way.self ? "text-fg" : "text-fg-muted")}>{way.body}</p>
            </li>
          ))}
        </ul>
      </ManualSection>

      {/* ----------------------------------------------- money questions */}
      <ManualSection id="money-questions" last label="Questions" title="Money questions.">
        <div className="border-t border-hairline">
          {otherMoneyFaq.map((f) => (
            <Details key={f.q} summary={f.q}>
              <p>{f.a}</p>
            </Details>
          ))}
        </div>
        <p className="mt-6 text-fg-muted">
          Something else?{" "}
          <TextLink href={`mailto:${site.email}`} standalone>
            <EmailText email={site.email} />
          </TextLink>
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
