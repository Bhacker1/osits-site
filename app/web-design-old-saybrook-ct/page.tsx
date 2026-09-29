import { businessTypes, facts, localFaq, questionCount, questions, summary, weeks } from "@/content/local";
import { ongoing, tiers } from "@/content/pricing";
import { callInvite } from "@/content/process";
import { serviceArea, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, faqPage, graph, service, webPage } from "@/lib/schema";
import { CtaBand, Details, EmailText, JsonLd, Lit, PageHeader, TextLink } from "@/components/ui";
import { MapPin } from "@/components/ui/icons";
import { ManualSection } from "../process/_components/ManualSection";

const PATH = "/web-design-old-saybrook-ct";
const TITLE = `Hiring a Web Designer in ${site.town}, ${site.stateAbbr}`;
const floor = [...tiers].sort((a, b) => a.fromPrice - b.fromPrice)[0]!;
const DESCRIPTION = `Web design in ${site.town}, ${site.stateAbbr}: fixed prices from ${floor.priceLabel}, the towns I serve, ${questionCount} questions to ask any designer, and a free homepage mockup before you pay.`;

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const ON_THIS_PAGE = [
  { href: "#at-a-glance", label: "At a glance" },
  { href: "#cost", label: "What it costs" },
  { href: "#questions", label: "Questions to ask" },
  { href: "#towns", label: "Towns I serve" },
  { href: "#businesses", label: "Shoreline businesses" },
  { href: "#faq", label: "FAQ" },
] as const;

/**
 * The local page: the answer to "web designer in Old Saybrook" for people and
 * for the search engines and AI assistants that answer them. Every fact comes
 * from content/ (local.ts, pricing.ts, site.ts); the FAQPage JSON-LD is built
 * from the same strings the page shows.
 */
export default function OldSaybrookPage() {
  return (
    <>
      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION }),
          breadcrumbList([{ name: `Web design in ${site.town}`, path: PATH }]),
          service({ path: PATH, name: `Web design in ${site.town}, ${site.stateAbbr}`, description: summary }),
          faqPage(PATH, localFaq),
        )}
      />

      <PageHeader
        tone="day"
        label={`${site.town}, ${site.stateAbbr}`}
        title={
          <>
            Hiring a web designer in {site.town}? <Lit size="display">Start here.</Lit>
          </>
        }
        lede={`What a website costs on ${serviceArea.inPerson}, what to ask any designer before you sign, and plain answers about mine.`}
      >
        <nav aria-labelledby="on-this-page">
          <p id="on-this-page" className="label text-fg-subtle">
            On this page
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-0.5">
            {ON_THIS_PAGE.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="link-quiet inline-flex min-h-8 items-center text-small text-fg-muted hover:text-fg"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      {/* ---------------------------------------------------- at a glance */}
      <ManualSection
        id="at-a-glance"
        first
        label="At a glance"
        title={
          <>
            Web design in {site.town}, <Lit>{site.stateAbbr}.</Lit>
          </>
        }
      >
        <p className="text-body-l text-fg measure">{summary}</p>
        <dl className="mt-8 divide-y divide-hairline overflow-hidden rounded-card border border-hairline bg-surface shadow-card-day">
          {facts.map((f) => (
            <div key={f.term} className="grid gap-1 px-5 py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-6 sm:px-6">
              <dt className="label text-fg-muted sm:pt-1">{f.term}</dt>
              <dd className="text-fg">{f.detail}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-fg-muted">
          Call{" "}
          <a href={`tel:${site.phone.tel}`} className="link whitespace-nowrap tabular-nums">
            {site.phone.display}
          </a>{" "}
          or email{" "}
          <TextLink href={`mailto:${site.email}`}>
            <EmailText email={site.email} />
          </TextLink>
          .
        </p>
      </ManualSection>

      {/* ----------------------------------------------------------- cost */}
      <ManualSection
        id="cost"
        label="What it costs"
        title="What a website costs here."
        intro="Fixed fees, published. The number is where each package starts; your proposal lists every line item and the total before you sign."
      >
        <div className="overflow-hidden rounded-card border border-hairline bg-surface shadow-card-day">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">
              {site.name} website packages, starting prices and typical timelines
            </caption>
            <thead>
              <tr className="border-b border-hairline">
                <th scope="col" className="label px-5 py-3 font-normal text-fg-muted sm:px-6">
                  Package
                </th>
                <th scope="col" className="label px-3 py-3 font-normal text-fg-muted">
                  From
                </th>
                <th scope="col" className="label px-5 py-3 font-normal text-fg-muted sm:px-6">
                  Typically takes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {tiers.map((t) => (
                <tr key={t.id} className="align-top">
                  <th scope="row" className="px-5 py-4 font-normal sm:px-6">
                    <span className="block font-semibold text-fg">{t.name}</span>
                    <span className="mt-1 block text-small text-fg-muted">{t.goodFor}</span>
                  </th>
                  <td className="px-3 py-4 font-semibold text-fg tabular-nums">{t.priceLabel}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-fg-muted sm:px-6">{weeks(t)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-fg-muted measure">
          {`After launch, hosting typically costs ${ongoing.hostingLabel}, billed to your own account. A care plan is optional, from ${ongoing.carePlanLabel}.`}
        </p>
        <p className="mt-4">
          <TextLink href="/pricing" arrow>
            Everything each package includes
          </TextLink>
        </p>
      </ManualSection>

      {/* ------------------------------------------------------ questions */}
      <ManualSection
        id="questions"
        layout="stack"
        label="Before you hire anyone"
        title={
          <>
            {`${questionCount.charAt(0).toUpperCase()}${questionCount.slice(1)} questions`}{" "}
            <Lit>to ask any web designer.</Lit>
          </>
        }
        intro="Including me. Here’s why each one matters, and my answer."
      >
        <div
          aria-hidden="true"
          className="hidden gap-x-10 pb-4 lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,4fr)_minmax(0,5fr)]"
        >
          <span className="label text-fg-subtle">Ask</span>
          <span className="label text-fg-subtle">Why it matters</span>
          <span className="label text-fg-subtle lg:border-l lg:border-transparent lg:pl-10">My answer</span>
        </div>
        <ol role="list">
          {questions.map((item) => (
            <li
              key={item.q}
              className="grid gap-y-4 border-t border-hairline py-7 lg:grid-cols-[minmax(0,4fr)_minmax(0,4fr)_minmax(0,5fr)] lg:gap-x-10 lg:py-9"
            >
              <h3 className="text-h4 font-semibold text-fg">{item.q}</h3>
              <div>
                <p className="label text-fg-muted lg:sr-only">Why it matters</p>
                <p className="mt-1.5 text-fg-muted lg:mt-0">{item.why}</p>
              </div>
              <div className="lg:border-l lg:border-hairline lg:pl-10">
                <p className="label text-fg-muted lg:sr-only">My answer</p>
                <p className="mt-1.5 text-fg lg:mt-0">{item.mine}</p>
                {item.link ? (
                  <p className="mt-3">
                    <TextLink href={item.link.href}>{item.link.label}</TextLink>
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </ManualSection>

      {/* ---------------------------------------------------------- towns */}
      <ManualSection
        id="towns"
        label="Service area"
        title="Towns I serve in person."
        intro={`I’m based in ${site.town}. In these towns I’ll meet you at your business; anywhere else, the project runs by phone and online.`}
      >
        <ul role="list" aria-label="Towns served in person" className="flex flex-wrap gap-2.5">
          {serviceArea.towns.map((town) => (
            <li
              key={town}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-hairline bg-surface px-4 text-fg shadow-card-day"
            >
              <MapPin aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-link" />
              {`${town}, ${site.stateAbbr}`}
            </li>
          ))}
        </ul>
      </ManualSection>

      {/* ----------------------------------------------------- businesses */}
      <ManualSection
        id="businesses"
        label="Shoreline businesses"
        title="What your site needs to do."
        intro="Shoreline towns run on two seasons, and the site has to work for summer visitors and year-round customers alike."
      >
        <ul role="list" className="grid gap-4 sm:grid-cols-2">
          {businessTypes.map((b) => (
            <li key={b.title} className="rounded-card border border-hairline bg-surface p-6 shadow-card-day">
              <h3 className="text-h4 font-semibold text-fg">{b.title}</h3>
              <p className="mt-3 text-fg-muted">{b.body}</p>
            </li>
          ))}
        </ul>
      </ManualSection>

      {/* ------------------------------------------------------------ faq */}
      <ManualSection
        id="faq"
        last
        label="Questions"
        title={
          <>
            Web design in {site.town}, <Lit>answered.</Lit>
          </>
        }
      >
        <div className="border-t border-hairline">
          {localFaq.map((f) => (
            <Details key={f.q} summary={f.q} name="local-faq">
              <p>{f.a}</p>
            </Details>
          ))}
        </div>
      </ManualSection>

      <CtaBand
        title="Get a free homepage mockup."
        sub={callInvite}
        primary={{ href: "/contact", label: "Get a free homepage mockup" }}
        secondary={{ href: "/pricing", label: "See pricing" }}
      />
    </>
  );
}
