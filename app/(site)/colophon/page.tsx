import { credits, owner } from "@/content/site";
import { guarantees } from "@/content/pricing";
import { meta } from "@/content/meta";
import { labResults, type LabResults } from "@/content/lab-results";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage } from "@/lib/schema";
import { CtaBand, JsonLd, Lit, PageHeader, TextLink, formatCaptured, listNumber } from "@/components/ui";
import { SectionNav } from "@/components/ui/SectionNav";
import { PerfReadout } from "@/components/site/PerfReadout";
import { PLEDGES, type Pledge } from "../about/_pledges";
import { SpecSection } from "./_components/SpecSection";
import { budgets, stack } from "./_spec";
import "./colophon.css";

const PATH = "/colophon";
const TITLE = "How this site is built";
// SPEC §3
const DESCRIPTION =
  "The stack, the performance budgets and a live measurement of this page in your browser. No analytics, no cookies, no third-party scripts.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, ogImage: null });

/*
 * Privacy stance, verified against the repo on 2026-09-22 and again on
 * 2026-12-09: no next/script or other third-party <script>, no analytics or
 * tag-manager packages, no cookie reads or writes, fonts self-hosted by
 * next/font, and next.config.ts sends a Content-Security-Policy that limits
 * scripts, styles, fonts, images and connections to this origin in
 * production (form-action also allows Stripe's checkout, for the buy
 * buttons). Since 2026-10-14 lib/visit-source.ts keeps one "link note" in
 * sessionStorage (not a cookie) that leaves the browser only with a sent
 * form (see /privacy, "Tracking"). If any of that changes, change this page
 * (and /privacy).
 */
const NONE = ["Analytics", "Cookies", "Ads", "Third-party scripts"] as const;

/**
 * The /about pledges word for word (one shared list, so the pages can't
 * disagree), plus how work is labeled on this site.
 */
const RULES: Pledge[] = [
  ...PLEDGES,
  {
    lead: "Every piece of work says what it is:",
    rest: "a client’s site, a product of my own, a concept for a business that doesn’t exist, or a personal project.",
  },
];
const COUNT_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"] as const;
const pledgeCount = COUNT_WORDS[PLEDGES.length] ?? String(PLEDGES.length);

/** Lab numbers rounded up at the precision shown, like the live readout: never in my favor. */
const up = (x: number) => Math.ceil(x - 1e-9);

type Entry = { id: string; nav: string };

function LabTest({ r }: { r: LabResults }) {
  const scores: [string, number][] = [
    ["Performance", r.scores.performance],
    ["Accessibility", r.scores.accessibility],
    ["Best practices", r.scores.bestPractices],
    ["SEO", r.scores.seo],
  ];
  const metrics: [string, string][] = [
    ["Largest Contentful Paint", `${(up(r.metrics.lcp / 10) / 100).toFixed(2)} s`],
    ["Cumulative Layout Shift", (up(r.metrics.cls * 1000) / 1000).toFixed(3)],
    ["Total Blocking Time", `${up(r.metrics.tbt)} ms`],
  ];
  return (
    <div className="flex flex-col gap-5">
      <p className="text-body text-fg-muted measure">
        Run on {formatCaptured(r.date)} with {r.tool}, {r.device}
        {r.page ? `, testing ${r.page === "/" ? "the home page" : r.page}` : ""}.
      </p>
      <dl className="cl-stats">
        {scores.map(([term, value]) => (
          <div key={term} className="panel panel-flat">
            <dt className="label text-fg-muted">{term}</dt>
            <dd className="order-first text-h3 font-semibold text-fg tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <dl className="cl-stats" data-cols="3">
        {metrics.map(([term, value]) => (
          <div key={term} className="panel panel-flat">
            <dt className="label text-fg-muted">{term}</dt>
            <dd className="order-first text-h3 font-semibold text-fg tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function ColophonPage() {
  const mockup = guarantees.find((g) => g.id === "mockup")!;

  const entries: Entry[] = [
    { id: "readout", nav: "Measured live" },
    ...(labResults ? [{ id: "lab-test", nav: "Lab test" }] : []),
    { id: "budgets", nav: "Budgets" },
    { id: "stack", nav: "Stack" },
    { id: "type", nav: "Type" },
    { id: "privacy", nav: "Privacy" },
    { id: "honesty", nav: "Honesty" },
    { id: "credits", nav: "Credits" },
  ];
  const index = (id: string) => listNumber(entries.findIndex((e) => e.id === id));
  // The section bar holds seven at most; Credits, the last entry, is the one left out.
  const navItems = entries.filter((e) => e.id !== "credits").slice(0, 7).map((e) => ({ id: e.id, label: e.nav }));

  return (
    <>
      <PageHeader
        label="Colophon"
        crumbs={[]}
        crumbName={TITLE}
        title={
          <>
            How this site is <Lit size="display">built.</Lit>
          </>
        }
        lede="This page is the spec sheet: what the site is built with, the targets I hold it to, and where you can check them yourself."
      />
      <SectionNav items={navItems} />

      {/* ------------------------------------------------ live readout */}
      {/* Night: the two measurements are the page's showcase. */}
      <SpecSection
        id="readout"
        index={index("readout")}
        tone="night"
        first
        last={!labResults}
        wide
        title="This page, measured in your browser"
        intro={
          <p>
            These numbers come from your own browser&rsquo;s timings for this page, on your device and your connection.
            They are not a benchmark I ran somewhere else.
          </p>
        }
      >
        <PerfReadout variant="panel" />
        <ul className="mt-5 flex flex-col gap-1.5 text-small text-fg-subtle measure">
          <li>A reload usually comes from your cache, so it&rsquo;ll be faster. That&rsquo;s normal.</li>
          <li>Some browsers don&rsquo;t report every metric; those show &ldquo;n/a&rdquo;.</li>
        </ul>
      </SpecSection>

      {/* ------------------------------------------- last lab test (data only) */}
      {labResults ? (
        <SpecSection
          id="lab-test"
          index={index("lab-test")}
          tone="night"
          last
          title="Last lab test"
          intro={
            <p>
              A lab test loads the page on a simulated phone and connection. It&rsquo;s a controlled benchmark, not your
              visit; your visit is measured above.
            </p>
          }
        >
          <LabTest r={labResults} />
        </SpecSection>
      ) : null}

      {/* ----------------------------------------------------- budgets */}
      <SpecSection
        id="budgets"
        index={index("budgets")}
        first
        title="Budgets I hold this site to"
        intro={
          <p>
            {/* True since PerfReadout rounds every number up at the precision shown. */}
            Targets, not guarantees. The readout above shows how your visit actually went, and it never rounds in my
            favor.
          </p>
        }
      >
        <dl className="cl-budgets">
          {budgets.map((b) => (
            <div key={b.measure} className="panel">
              <dt className="text-body font-semibold text-fg">
                {b.measure}
                {b.short ? <span className="block text-small font-normal text-fg-subtle">{b.short}</span> : null}
              </dt>
              <dd className="order-first mb-3 text-h3 font-semibold text-fg tabular-nums">{b.target}</dd>{" "}
              <dd className="mt-3 text-small text-fg-muted">{b.meaning}</dd>
            </div>
          ))}
          <div className="panel">
            <dt className="text-body font-semibold text-fg">Accessibility</dt>
            <dd className="order-first mb-3 text-h3 font-semibold text-fg">Level AA</dd>{" "}
            <dd className="mt-3 text-small text-fg-muted">
              The Web Content Accessibility Guidelines, version 2.2, level AA, is the standard I build to. It&rsquo;s a
              target: this site hasn&rsquo;t been independently audited, so I don&rsquo;t claim it complies.
            </dd>
          </div>
        </dl>
      </SpecSection>

      {/* ------------------------------------------------------- stack */}
      <SpecSection id="stack" index={index("stack")} title="Stack">
        <dl className="cl-rows panel">
          {stack.map((s) => (
            <div key={s.name}>
              <dt className="font-semibold text-fg">
                <TextLink href={s.href} variant="quiet">
                  {s.name}
                </TextLink>
              </dt>
              <dd className="text-fg-muted">{s.role}</dd>
            </div>
          ))}
        </dl>
      </SpecSection>

      {/* -------------------------------------------------------- type */}
      <SpecSection
        id="type"
        index={index("type")}
        title="Type"
        intro={<p>Instrument Sans and Fraunces, served from this site.</p>}
      >
        <div className="cl-type">
          <figure className="panel">
            <p aria-hidden="true" className="text-display-l font-semibold leading-none text-fg">
              Aa
            </p>
            <figcaption className="flex flex-col gap-1.5">
              <span className="text-body font-semibold text-fg">Instrument Sans</span>
              <span className="text-small text-fg-muted">
                Everything you read: body, headings, and the condensed labels, which use the font&rsquo;s width axis
                instead of a third family.
              </span>
            </figcaption>
          </figure>
          <figure className="panel">
            <p aria-hidden="true" className="lit text-display-l leading-none">
              Aa
            </p>
            <figcaption className="flex flex-col gap-1.5">
              <span className="text-body font-semibold text-fg">Fraunces Italic</span>
              <span className="text-small text-fg-muted">
                Only for lit phrases, like the one in this page&rsquo;s title. On nautical charts, water is labeled in
                italic.
              </span>
            </figcaption>
          </figure>
        </div>
        <p className="mt-6 text-body text-fg-muted measure">
          Both fonts are served from this site&rsquo;s own domain, so opening a page doesn&rsquo;t tell a font service
          that you visited. Both are open source, under the SIL Open Font License.
        </p>
      </SpecSection>

      {/* ----------------------------------------------------- privacy */}
      <SpecSection
        id="privacy"
        index={index("privacy")}
        title="Privacy stance"
        intro={
          <p>
            While you browse here, your browser only talks to this site. The only personal details it sends are the
            ones you type into a form, and a form also carries a short note of the link that brought you here.
          </p>
        }
      >
        <dl className="cl-stats">
          {NONE.map((thing) => (
            <div key={thing} className="panel panel-flat">
              <dt className="label text-fg-muted">{thing}</dt>
              <dd className="order-first text-h3 font-semibold text-fg">None</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-col gap-4 text-body text-fg-muted measure">
          <p>
            Your browser enforces this, not just my word: every page is sent with a security policy that only lets it
            load scripts, styles, fonts and images from this site, and connect to nothing else. You can read the policy
            in the response headers of any page, in your browser&rsquo;s developer tools under Network.
          </p>
          <p>If you buy something online here, you pay on Stripe&rsquo;s own checkout page, not on this site.</p>
          <p>
            <TextLink href="/privacy" arrow>
              What the forms collect and where it goes
            </TextLink>
          </p>
        </div>
      </SpecSection>

      {/* ----------------------------------------------------- honesty */}
      <SpecSection
        id="honesty"
        index={index("honesty")}
        title="Honesty rules"
        intro={
          <p>
            The same rules I work to on client sites. The first {pledgeCount} are the{" "}
            <TextLink href="/about#pledges">pledges on my About page</TextLink>, word for word.
          </p>
        }
      >
        <ol role="list" className="cl-rules panel">
          {RULES.map((rule, i) => (
            <li key={rule.lead}>
              <span aria-hidden="true" className="cl-rule-num">
                {listNumber(i)}
              </span>
              <p className="pt-1 text-body text-fg-muted">
                <strong className="font-semibold text-fg">{rule.lead}</strong>{" "}{rule.rest}
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-body text-fg-muted measure">
          A script reads this site&rsquo;s source before every build and stops the build if it finds a star rating, a
          review count, a count of open slots, a season written into the copy, or agency voice on a one-person studio.
        </p>
      </SpecSection>

      {/* ----------------------------------------------------- credits */}
      <SpecSection id="credits" index={index("credits")} last title="Credits">
        <dl className="cl-rows panel">
          <div>
            <dt className="font-semibold text-fg">Design and code</dt>
            <dd className="text-fg-muted">
              Me, {owner.name}, working with AI coding assistants.{" "}
              <TextLink href="/process#ai-native" arrow>
                What that means for you
              </TextLink>
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-fg">Type</dt>
            <dd className="text-fg-muted">
              Instrument Sans by the Instrument Sans Project Authors. Fraunces by the Fraunces Project Authors. SIL Open
              Font License 1.1.
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-fg">Icons</dt>
            <dd className="text-fg-muted">
              Lucide, under the ISC License. A few of its icons come from Feather, under the MIT License.
            </dd>
          </div>
          {credits.portraits ? (
            <div>
              <dt className="font-semibold text-fg">Portraits</dt>
              <dd className="text-fg-muted">{credits.portraits}</dd>
            </div>
          ) : null}
          {credits.shorelinePhoto ? (
            <div>
              <dt className="font-semibold text-fg">Shoreline photo</dt>
              <dd className="text-fg-muted">{credits.shorelinePhoto}</dd>
            </div>
          ) : null}
          <div>
            <dt className="font-semibold text-fg">Screenshots</dt>
            <dd className="text-fg-muted">Captured by me on the dates shown.</dd>
          </div>
          <div>
            <dt className="font-semibold text-fg">Last updated</dt>
            <dd className="text-fg-muted">
              <time dateTime={meta.contentUpdatedOn}>{formatCaptured(meta.contentUpdatedOn)}</time>
            </dd>
          </div>
        </dl>
      </SpecSection>

      <CtaBand
        title={
          <>
            Want yours built <Lit>this way?</Lit>
          </>
        }
        sub={mockup.body}
        primary={{ href: "/contact", label: "Get a free homepage mockup" }}
        secondary={{ href: "/pricing", label: "See pricing" }}
      />

      {/* After the header, so the header stays <main>'s first child and slides
          up under the floating site bar (globals.css, .page-header). */}
      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION }),
          breadcrumbList([{ name: TITLE, path: PATH }]),
        )}
      />
    </>
  );
}
