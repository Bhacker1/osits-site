import { businessTypes, facts, localFaq, questionCount, questions, summary, weeks } from "@/content/local";
import { ongoing, tiers } from "@/content/pricing";
import { callInvite } from "@/content/process";
import { serviceArea, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, faqPage, graph, service, webPage } from "@/lib/schema";
import { SectionNav } from "@/components/ui/SectionNav";
import {
  CtaBand,
  Details,
  EmailText,
  JsonLd,
  Lit,
  ManualSection,
  PageHeader,
  TextLink,
  listNumber,
} from "@/components/ui";
import {
  CalendarDays,
  Clock,
  FilePen,
  KeyRound,
  MapPin,
  MonitorSmartphone,
  PanelsTopLeft,
  ShieldCheck,
  Timer,
  UserRound,
  UtensilsCrossed,
  Wrench,
  Zap,
  type LucideIcon,
} from "@/components/ui/icons";
import "./guide.css";

const PATH = "/web-design-old-saybrook-ct";
const TITLE = `Hiring a Web Designer in ${site.town}, ${site.stateAbbr}`;
const floor = [...tiers].sort((a, b) => a.fromPrice - b.fromPrice)[0]!;
const DESCRIPTION = `Web design in ${site.town}, ${site.stateAbbr}: fixed prices from ${floor.priceLabel}, the towns I serve, ${questionCount} questions to ask any designer, and a free homepage mockup before you pay.`;

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

/** The guide's name in the breadcrumb trail (the same as its BreadcrumbList item). */
const CRUMB = `Web design in ${site.town}`;

/** Icons for the "At a glance" terms (content/local.ts); a new term without one gets the pin. */
const FACT_ICON: Record<string, LucideIcon> = {
  Who: UserRound,
  Where: MapPin,
  What: MonitorSmartphone,
  Price: FilePen,
  Timeline: Timer,
  "Before you pay": PanelsTopLeft,
  "After launch": Clock,
  Ownership: KeyRound,
  "Built with": Zap,
  Business: ShieldCheck,
};

/** Icons for the kinds of shoreline business, by the need each card leads with. */
const BUSINESS_ICON: Record<string, LucideIcon> = {
  "Restaurants and cafés": UtensilsCrossed,
  "Marinas, charters and marine services": CalendarDays,
  "Contractors and trades": Wrench,
  "Shops, galleries and wellness practices": Clock,
};

/**
 * The local page: the answer to "web designer in Old Saybrook" for people and
 * for the search engines and AI assistants that answer them. Every fact comes
 * from content/ (local.ts, pricing.ts, site.ts); the FAQPage JSON-LD is built
 * from the same strings the page shows. Its headings and sentences are tuned
 * for search: change the layout here, the words in content/local.ts.
 */
export default function OldSaybrookPage() {
  return (
    <>
      <PageHeader
        label={`${site.town}, ${site.stateAbbr}`}
        crumbs={[]}
        crumbName={CRUMB}
        title={
          <>
            Hiring a web designer in {site.town}? <Lit size="display">Start here.</Lit>
          </>
        }
        lede={`What a website costs on ${serviceArea.inPerson}, what to ask any designer before you sign, and plain answers about mine.`}
      />
      <SectionNav
        items={[
          { id: "at-a-glance", label: "At a glance" },
          { id: "cost", label: "Cost" },
          { id: "questions", label: "Questions to ask" },
          { id: "towns", label: "Towns" },
          { id: "businesses", label: "Businesses" },
          { id: "faq", label: "FAQ" },
        ]}
      />

      {/* ---------------------------------------------------- at a glance */}
      <ManualSection
        id="at-a-glance"
        first
        label="At a glance"
        title={
          <>
            Web design in {site.town}, {site.stateAbbr}.
          </>
        }
      >
        <p className="text-body-l text-fg measure">{summary}</p>
        <dl className="wd-facts panel mt-8">
          {facts.map((f) => {
            const Icon = FACT_ICON[f.term] ?? MapPin;
            return (
              <div key={f.term}>
                <dt>
                  <span className="icon-tile" aria-hidden="true">
                    <Icon strokeWidth={1.75} />
                  </span>
                  <span className="label text-fg-subtle">{f.term}</span>
                </dt>
                <dd className="text-fg">{f.detail}</dd>
              </div>
            );
          })}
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
        <div className="wd-table panel">
          {/* Scrolls sideways on a phone, so it is a named, focusable region
              (keyboard users can scroll it too). */}
          <div className="wd-table-scroll" role="region" aria-labelledby="cost-table-caption" tabIndex={0}>
            <table>
              <caption id="cost-table-caption" className="sr-only">
                {site.name} website packages, starting prices and typical timelines
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="label font-semibold text-fg-subtle">
                    Package
                  </th>
                  <th scope="col" className="label font-semibold text-fg-subtle">
                    From
                  </th>
                  <th scope="col" className="label font-semibold text-fg-subtle">
                    Typically takes
                  </th>
                </tr>
              </thead>
              <tbody>
                {tiers.map((t) => (
                  <tr key={t.id}>
                    <th scope="row" className="font-normal">
                      <span className="block text-h4 font-semibold text-fg">{t.name}</span>
                      <span className="mt-1 block text-small text-fg-muted">{t.goodFor}</span>
                    </th>
                    <td className="whitespace-nowrap text-h4 font-semibold text-fg tabular-nums">{t.priceLabel}</td>
                    <td className="whitespace-nowrap text-fg-muted">{weeks(t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
        <ol role="list" className="wd-questions">
          {questions.map((item, i) => (
            <li key={item.q} className="wd-question panel">
              <div className="wd-question-head">
                <span aria-hidden="true" className="wd-num">
                  {listNumber(i)}
                </span>
                <h3 className="pt-1.5 text-h4 font-semibold text-fg">{item.q}</h3>
              </div>
              <div className="wd-why">
                <p className="label text-fg-subtle">Why it matters</p>
                <p className="mt-1.5 text-fg-muted">{item.why}</p>
              </div>
              <div className="wd-mine">
                <p className="label text-fg-subtle">My answer</p>
                <p className="mt-1.5 text-fg">{item.mine}</p>
              </div>
              {item.link ? (
                <p className="wd-question-link">
                  <TextLink href={item.link.href} arrow>
                    {item.link.label}
                  </TextLink>
                </p>
              ) : null}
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
        <ul role="list" aria-label="Towns served in person" className="wd-towns">
          {serviceArea.towns.map((town) => (
            <li key={town} className="panel panel-flat">
              <MapPin aria-hidden="true" strokeWidth={1.75} />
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
        <ul role="list" className="wd-business">
          {businessTypes.map((b) => {
            const Icon = BUSINESS_ICON[b.title] ?? MapPin;
            return (
              <li key={b.title} className="panel">
                <span className="icon-tile">
                  <Icon aria-hidden="true" strokeWidth={1.75} />
                </span>
                <h3 className="mt-5 text-h4 font-semibold text-fg">{b.title}</h3>
                <p className="mt-3 text-fg-muted">{b.body}</p>
              </li>
            );
          })}
        </ul>
      </ManualSection>

      {/* ------------------------------------------------------------ faq */}
      <ManualSection
        id="faq"
        last
        label="Questions"
        title={
          <>
            Web design in {site.town}, answered.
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

      {/* After the header, so the header stays <main>'s first child and slides
          up under the floating site bar (globals.css, .page-header). */}
      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION }),
          breadcrumbList([{ name: `Web design in ${site.town}`, path: PATH }]),
          service({ path: PATH, name: `Web design in ${site.town}, ${site.stateAbbr}`, description: summary }),
          faqPage(PATH, localFaq),
        )}
      />
    </>
  );
}
