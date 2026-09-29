import type { ReactNode } from "react";
import { credits, owner } from "@/content/site";
import { guarantees } from "@/content/pricing";
import { meta } from "@/content/meta";
import { labResults, type LabResults } from "@/content/lab-results";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage } from "@/lib/schema";
import { CtaBand, JsonLd, Lit, PageHeader, TextLink, formatCaptured, listNumber } from "@/components/ui";
import { PerfReadout } from "@/components/site/PerfReadout";
import { PLEDGES, type Pledge } from "../about/_pledges";
import { SpecSection } from "./_components/SpecSection";
import { budgets, stack } from "./_spec";

const PATH = "/colophon";
const TITLE = "How this site is built";
// SPEC §3
const DESCRIPTION =
  "The stack, the performance budgets and a live measurement of this page in your browser. No analytics, no cookies, no third-party scripts.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, ogImage: null });

/*
 * Privacy stance, verified against the repo on 2026-09-22: no next/script or
 * other third-party <script>, no analytics or tag-manager packages, no cookie
 * or storage reads/writes (PerfReadout keeps its numbers in memory), fonts
 * self-hosted by next/font, and next.config.ts sends a Content-Security-Policy
 * that limits scripts, styles, fonts, images and connections to this origin
 * in production. If any of that changes, change this page (and /privacy).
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
    <div className="flex flex-col gap-6">
      <p className="text-body text-fg-muted measure">
        Run on {formatCaptured(r.date)} with {r.tool}, {r.device}
        {r.page ? `, testing ${r.page === "/" ? "the home page" : r.page}` : ""}.
      </p>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-hairline bg-hairline sm:grid-cols-4">
        {scores.map(([term, value]) => (
          <div key={term} className="flex flex-col gap-1 bg-canvas p-5">
            <dt className="label text-fg-muted">{term}</dt>
            <dd className="order-first text-h3 font-semibold text-fg tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <dl className="grid gap-px overflow-hidden rounded-card border border-hairline bg-hairline sm:grid-cols-3">
        {metrics.map(([term, value]) => (
          <div key={term} className="flex flex-col gap-1 bg-canvas p-5">
            <dt className="label text-fg-muted">{term}</dt>
            <dd className="order-first text-h3 font-semibold text-fg tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Rows({ children }: { children: ReactNode }) {
  return <dl>{children}</dl>;
}

function Row({ term, children }: { term: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-x-8 gap-y-1.5 border-b border-hairline py-5 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]">
      <dt className="text-body font-semibold text-fg">{term}</dt>
      <dd className="text-body text-fg-muted">{children}</dd>
    </div>
  );
}

export default function ColophonPage() {
  const mockup = guarantees.find((g) => g.id === "mockup")!;

  const entries: Entry[] = [
    { id: "readout", nav: "Measured live" },
    ...(labResults ? [{ id: "lab-test", nav: "Last lab test" }] : []),
    { id: "budgets", nav: "Budgets" },
    { id: "stack", nav: "Stack" },
    { id: "type", nav: "Type" },
    { id: "privacy", nav: "Privacy" },
    { id: "honesty", nav: "Honesty rules" },
    { id: "credits", nav: "Credits" },
  ];
  const index = (id: string) => listNumber(entries.findIndex((e) => e.id === id));

  return (
    <>
      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION }),
          breadcrumbList([{ name: TITLE, path: PATH }]),
        )}
      />

      <PageHeader
        label="Colophon"
        title={
          <>
            How this site is <Lit size="display">built.</Lit>
          </>
        }
        lede="This page is the spec sheet: what the site is built with, the targets I hold it to, and where you can check them yourself."
      >
        <nav aria-labelledby="on-this-page">
          <p id="on-this-page" className="label text-fg-subtle">
            On this page
          </p>
          <ol className="mt-2 flex flex-wrap gap-x-5 gap-y-0.5">
            {entries.map((e) => (
              <li key={e.id}>
                <a
                  href={`#${e.id}`}
                  className="link-quiet inline-flex min-h-8 items-baseline gap-2 text-small text-fg-muted hover:text-fg"
                >
                  <span aria-hidden="true" className="list-num">
                    {index(e.id)}
                  </span>
                  {e.nav}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </PageHeader>

      {/* ------------------------------------------------ live readout */}
      <SpecSection
        id="readout"
        index={index("readout")}
        first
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
        title="Budgets I hold this site to"
        intro={
          <p>
            {/* True since PerfReadout rounds every number up at the precision shown. */}
            Targets, not guarantees. The readout above shows how your visit actually went, and it never rounds in my
            favor.
          </p>
        }
      >
        <dl>
          {budgets.map((b) => (
            <div
              key={b.measure}
              className="grid gap-x-8 gap-y-1 border-b border-hairline py-5 first:pt-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline"
            >
              <dt className="text-body font-semibold text-fg">
                {b.measure}
                {b.short ? <span className="font-normal text-fg-subtle"> ({b.short})</span> : null}
              </dt>
              <dd className="text-h4 font-semibold text-fg tabular-nums sm:row-span-2 sm:text-right">{b.target}</dd>{" "}
              <dd className="text-small text-fg-muted measure">{b.meaning}</dd>
            </div>
          ))}
          <div className="grid gap-x-8 gap-y-1 py-5 pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline">
            <dt className="text-body font-semibold text-fg">Accessibility</dt>
            <dd className="text-h4 font-semibold text-fg sm:row-span-2 sm:text-right">Level AA</dd>{" "}
            <dd className="text-small text-fg-muted measure">
              The Web Content Accessibility Guidelines, version 2.2, level AA, is the standard I build to. It&rsquo;s a
              target: this site hasn&rsquo;t been independently audited, so I don&rsquo;t claim it complies.
            </dd>
          </div>
        </dl>
      </SpecSection>

      {/* ------------------------------------------------------- stack */}
      <SpecSection id="stack" index={index("stack")} title="Stack">
        <Rows>
          {stack.map((s) => (
            <Row
              key={s.name}
              term={
                <TextLink href={s.href} variant="quiet">
                  {s.name}
                </TextLink>
              }
            >
              {s.role}
            </Row>
          ))}
        </Rows>
      </SpecSection>

      {/* -------------------------------------------------------- type */}
      <SpecSection
        id="type"
        index={index("type")}
        title="Type"
        intro={<p>Instrument Sans and Fraunces, served from this site.</p>}
      >
        <div className="grid gap-px overflow-hidden rounded-card border border-hairline bg-hairline sm:grid-cols-2">
          <figure className="flex flex-col gap-4 bg-canvas p-6">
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
          <figure className="flex flex-col gap-4 bg-canvas p-6">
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
        <p className="mt-5 text-body text-fg-muted measure">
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
            Your browser only talks to this site, and the only personal details it sends are the ones you type into a
            form.
          </p>
        }
      >
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-hairline bg-hairline">
          {NONE.map((thing) => (
            <div key={thing} className="flex flex-col gap-1 bg-canvas p-5">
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
        <ol role="list" className="border-t border-hairline">
          {RULES.map((rule, i) => (
            <li
              key={rule.lead}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-2 border-b border-hairline py-5"
            >
              <span aria-hidden="true" className="list-num">
                {listNumber(i)}
              </span>
              <p className="text-body text-fg-muted">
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
      <SpecSection id="credits" index={index("credits")} title="Credits">
        <Rows>
          <Row term="Design and code">
            Me, {owner.name}, working with AI coding assistants.{" "}
            <TextLink href="/process#ai-native" arrow>
              What that means for you
            </TextLink>
          </Row>
          <Row term="Type">
            Instrument Sans by the Instrument Sans Project Authors. Fraunces by the Fraunces Project Authors. SIL Open
            Font License 1.1.
          </Row>
          <Row term="Icons">
            Lucide, under the ISC License. A few of its icons come from Feather, under the MIT License.
          </Row>
          {credits.portraits ? <Row term="Portraits">{credits.portraits}</Row> : null}
          {credits.shorelinePhoto ? <Row term="Shoreline photo">{credits.shorelinePhoto}</Row> : null}
          <Row term="Screenshots">Captured by me on the dates shown.</Row>
          <Row term="Last updated">
            <time dateTime={meta.contentUpdatedOn}>{formatCaptured(meta.contentUpdatedOn)}</time>
          </Row>
        </Rows>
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
    </>
  );
}
