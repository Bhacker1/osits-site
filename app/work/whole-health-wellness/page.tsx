import { BreakableUrl } from "@/components/ui/BreakableUrl";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { whw, workBySlug } from "@/content/work";
import { absoluteUrl } from "@/lib/site-url";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, creativeWork, graph, webPage } from "@/lib/schema";
import {
  CtaBand,
  JsonLd,
  LinkButton,
  Lit,
  ManualSection,
  PageHeader,
  Prose,
  Section,
  Tag,
  TextLink,
  formatCaptured,
  listNumber,
} from "@/components/ui";
import { ScreenshotFigure } from "@/components/ui/Screenshot";
import { SectionNav, type SectionNavItem } from "@/components/ui/SectionNav";
import { BuildNotes, type Note } from "../_components/BuildNotes";
import { CASE_COLUMN_SIZES, CaseBlock, CaseGrid } from "../_components/CaseSection";
import { Changelog } from "../_components/Changelog";
import { MoreWork } from "../_components/MoreWork";
import { SiteMapTree } from "../_components/SiteMapTree";
import { WorkShot } from "../_components/WorkShot";
import { shots } from "../_components/shots";

const SLUG = "whole-health-wellness";
const PATH = `/work/${SLUG}`;
const TITLE = "Whole Health Wellness case study";
/**
 * Ship blocker (content/work.ts → WHW_GATES): until her site's canonical URLs
 * point at her own site, this page doesn't present her search setup as a
 * highlight: no "structured data" in the description, no SEO build note, no
 * "Set up for search" block, and links use the address where every page answers.
 */
const canonicalFixed = workBySlug(SLUG)?.gates?.canonicalFixed === true;
// concept-A §4.4 (137 characters with structured data, 116 without)
const DESCRIPTION = canonicalFixed
  ? `How I built a ${whw.pages}-page Next.js site for an Old Saybrook counseling and personal-training practice, with sourced facts and structured data.`
  : `How I built a ${whw.pages}-page Next.js site for an Old Saybrook counseling and personal-training practice, with sourced facts.`;
/** First and last entries of the client project's changelog (content/work.ts, from its git log). */
const DATE_CREATED = whw.changelog[0]!.date;
const DATE_MODIFIED = whw.changelog.at(-1)!.date;

/* Names and places, derived from content/work.ts. */
const clientName = whw.client.split(",")[0]!.trim(); // "Jennifer Higgins"
const firstName = clientName.split(" ")[0]!; // "Jennifer"
const possessive = (name: string) => (name.endsWith("s") ? `${name}’` : `${name}’s`);
const town = whw.where.split(",")[0]!.trim(); // "Old Saybrook"

/** House list style, no serial comma: "a, b and c". */
const joinList = (list: readonly string[]) =>
  list.length < 2 ? (list[0] ?? "") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;

const branch = (label: string): readonly string[] => {
  const node = whw.sitemapTree.find((n) => n.label === label);
  return node && "children" in node ? node.children : [];
};
const services = branch("Services").map((s) => s.toLowerCase());

// concept-C §6.2 summary, from the content layer.
const LEDE = `A website for ${possessive(clientName)} integrative counseling and personal-training practice in ${town}: one site for two kinds of work, written in her voice and built from her own photos.`;

/** The three kinds of visitor the site serves (the brief). */
const VISITORS = [
  "People looking for counseling",
  "Athletes looking for performance counseling",
  "People looking for a personal trainer",
] as const;

/** The desktop hero screenshot fills the container (1200px of content, gutters 24/32; phones get the phone capture). */
const HERO_SIZES = "(min-width: 1264px) 1200px, (min-width: 1024px) calc(100vw - 64px), calc(100vw - 48px)";

/** Gated by the client's consent: without it there is no page, no title and no name. */
export function generateMetadata(): Metadata {
  if (!workBySlug(SLUG)) notFound();
  // The route has its own opengraph-image.tsx, so no image is set here.
  return pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, ogImage: null, ogType: "article" });
}

export default function WholeHealthWellnessPage() {
  const item = workBySlug(SLUG);
  if (!item) notFound();

  const crumbs = [
    { name: "Work", path: "/work" },
    { name: item.title, path: PATH },
  ];
  const { testimonial, metrics } = whw;
  /** The day body's last section ends with a full section padding (the night band follows). */
  const lastSection = testimonial ? "from-the-client" : metrics.length > 0 ? "measured" : "stayed-off";

  const nav: SectionNavItem[] = [
    { id: "build-notes", label: "Build notes" },
    { id: "needed", label: "The brief" },
    { id: "built", label: "The site" },
    { id: "shipped", label: "Changelog" },
    { id: "how-built", label: "How it’s built" },
    { id: "stayed-off", label: "Left out" },
    ...(metrics.length > 0 ? [{ id: "measured", label: "Measured" }] : []),
    ...(testimonial ? [{ id: "from-the-client", label: "From the client" }] : []),
  ];

  /* Ordered so rows fill at every width: phones pair the two counts and the
     two short facts (two columns, the rest full width); sm is two columns;
     lg is two rows of four (the SEO note, while it is shown, takes a row of
     its own). */
  const notes: Note[] = [
    { term: "Pages", detail: String(whw.pages), stat: true },
    { term: "Updates", detail: String(whw.updates), stat: true },
    { term: "When", detail: whw.when },
    { term: "Where", detail: whw.where },
    { term: "Client", detail: whw.client, wide: true },
    { term: "Practice", detail: whw.practice, wide: true },
    { term: "Stack", detail: whw.stack, wide: true },
    {
      term: "Live site",
      wide: true,
      detail: item.externalUrl ? (
        <TextLink href={item.externalUrl}>
          <BreakableUrl>{item.externalLabel ?? item.externalUrl}</BreakableUrl>
        </TextLink>
      ) : (
        "Not linked"
      ),
    },
    ...(canonicalFixed ? [{ term: "SEO", detail: whw.seo, wide: true, span: "row" } satisfies Note] : []),
  ];

  return (
    <>
      <PageHeader
        crumbs={[{ name: "Work", href: "/work" }]}
        crumbName={item.title}
        label="Case study"
        title={item.title}
        lede={LEDE}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Tag kind="client" />
            <span className="label text-fg-muted">{item.meta.slice(0, 3).join(" · ")}</span>
          </span>
          {item.externalUrl ? (
            <LinkButton href={item.externalUrl} variant="ghost" arrow>
              Visit the live site
            </LinkButton>
          ) : null}
        </div>
      </PageHeader>
      <SectionNav items={nav} />

      {/* ------------------------------------ build notes, then the hero figure */}
      <Section as="div" id="build-notes" tone="night" rhythm="none" className="py-section">
        <BuildNotes titleId="notes-title" notes={notes} columns={4} />

        {/* Below the fold at every width (the build notes fill the first
            screen), so it loads lazily: no eager loading, no fetchPriority and
            no preload. Phones get her phone layout (art direction). */}
        <WorkShot
          shot={shots.whwHomeHero}
          sizes={HERO_SIZES}
          aspect="16/9"
          radius="media"
          className="mt-stack"
          caption={
            <>
              <span className="sm:hidden">The homepage on a phone.</span>{" "}
              <span className="max-sm:hidden">The homepage on desktop.</span>
            </>
          }
        />
      </Section>

      {/* --------------------------------------------------------- day body */}
      <ManualSection id="needed" label="The brief" title="What the practice needed" first>
        <p className="text-body-l text-fg-muted measure">Three kinds of visitors come to this site:</p>
        <ol role="list" className="mt-6 grid gap-4 sm:grid-cols-3 sm:gap-5">
          {VISITORS.map((who, i) => (
            <li key={who} className="panel px-5 py-5 sm:px-6 sm:py-6">
              <span aria-hidden="true" className="list-num">
                {listNumber(i)}
              </span>
              <p className="mt-3 font-semibold text-fg">{who}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-body-l text-fg-muted measure">
          The site had to give each of them a clear path, and leave room for {possessive(firstName)} writing, media
          appearances and the supplements she recommends.
        </p>
      </ManualSection>

      <ManualSection
        id="built"
        label="The site"
        title="What I built"
        intro={`${whw.pages} pages, none of them buried. Every page is in the main navigation or one level below it.`}
      >
        <SiteMapTree nodes={whw.sitemapTree} caption={`Site map · ${whw.pages} pages`} />
        <div className="mt-12 flex flex-col gap-12">
          {[shots.whwServices, shots.whwTraining].map((shot) => (
            <ScreenshotFigure
              key={shot.id}
              image={shot.image}
              alt={shot.alt}
              url={shot.url}
              caption={shot.caption}
              capturedOn={shot.capturedOn}
              sizes={CASE_COLUMN_SIZES}
              reveal
            />
          ))}
        </div>
      </ManualSection>

      <ManualSection
        id="shipped"
        label="Changelog"
        title="What shipped"
        intro={`Highlights from ${whw.updates} updates, ${whw.when}.`}
      >
        <Changelog entries={whw.changelog} />
      </ManualSection>

      <ManualSection id="how-built" label="Under the hood" title="How it’s built">
        <CaseGrid>
          <CaseBlock title="One site, two kinds of work." wide>
            <p>
              Counseling has a services overview with a page for each service: {joinList(services)}. Personal training
              has its own hub, with a page for each trainer.
            </p>
          </CaseBlock>
          <CaseBlock title="Trainer pages from one file.">
            <p>
              Both trainer pages are generated from a single content file, so they stay consistent. Adding a trainer
              means adding an entry, not designing a new page.
            </p>
          </CaseBlock>
          <CaseBlock title="Disclosures on the supplements page.">
            <p>The page for her Thorne affiliate account carries FTC and FDA disclosures.</p>
          </CaseBlock>
          {canonicalFixed ? (
            <CaseBlock title="Set up for search and AI answers." wide>
              <p>The same groundwork serves traditional search engines and AI answer engines:</p>
              <Prose className="mt-3">
                <ul>
                  {whw.seo.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </Prose>
            </CaseBlock>
          ) : null}
        </CaseGrid>
      </ManualSection>

      <ManualSection
        id="stayed-off"
        label="Left out"
        title="What stayed off the site, and why"
        last={lastSection === "stayed-off"}
      >
        <CaseGrid>
          <CaseBlock title="Claims I couldn’t confirm.">
            <p>
              Every claim on the site came from the practice itself. Anything I couldn’t confirm stayed off the site
              until it could be.
            </p>
          </CaseBlock>
          <CaseBlock title="Stock photos.">
            <p>
              Placeholder and stock images were only ever stand-ins. I replaced them with her own photos as they
              arrived, then with images from her brand shoot.
            </p>
          </CaseBlock>
          <CaseBlock title="Her clients’ words." wide={metrics.length > 0}>
            <p>
              Her site has a testimonials page. I don’t quote it or show it here: this is a mental-health practice, and
              those words belong to her clients.
            </p>
          </CaseBlock>
          {metrics.length === 0 ? (
            <CaseBlock title="Traffic and ranking numbers.">
              <p>There are none on this page. I haven’t measured any yet, so I’m not quoting any.</p>
            </CaseBlock>
          ) : null}
        </CaseGrid>
      </ManualSection>

      {/* Proof slots: each renders nothing at all (no heading, no placeholder)
          until content/work.ts has a sourced, dated entry. */}
      {metrics.length > 0 ? (
        <ManualSection id="measured" label="Results" title="Measured" last={lastSection === "measured"}>
          <dl className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            {metrics.map((m) => (
              <div key={m.label} className="panel px-6 py-6">
                <dt className="label text-fg-muted">{m.label}</dt>
                <dd className="mt-2 text-h3 font-semibold tabular-nums text-fg">{m.value}</dd>
                <dd className="mt-1 text-small text-fg-muted">
                  {m.source} · <time dateTime={m.measuredOn}>{formatCaptured(m.measuredOn)}</time>
                </dd>
              </div>
            ))}
          </dl>
        </ManualSection>
      ) : null}

      {testimonial ? (
        <ManualSection id="from-the-client" label="In her words" title="From the client" last>
          <figure className="panel px-6 py-7 sm:px-9 sm:py-9 measure">
            <blockquote className="font-italic text-h3 font-normal italic text-fg">
              <p>“{testimonial.quote}”</p>
            </blockquote>
            <figcaption className="mt-5 text-fg-muted">
              <span className="font-semibold text-fg">{testimonial.name}</span>, {testimonial.role}.{" "}
              <span className="text-fg-subtle">
                Shared with permission on{" "}
                <time dateTime={testimonial.permissionOn}>{formatCaptured(testimonial.permissionOn)}</time>.
              </span>
            </figcaption>
          </figure>
        </ManualSection>
      ) : null}

      <MoreWork current={SLUG} />

      <CtaBand
        title={
          <>
            Want something like this <Lit>for your business?</Lit>
          </>
        }
        sub="Start with a free call. You’ll see a real mockup of your homepage before you sign."
        primary={{ href: "/contact", label: "Get a free homepage mockup" }}
        secondary={{ href: "/pricing", label: "See pricing" }}
      />

      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION, about: `${absoluteUrl(PATH)}#work` }),
          creativeWork({
            path: PATH,
            name: item.title,
            description: item.summary,
            workUrl: item.externalUrl,
            additionalType: "WebSite",
            dateCreated: DATE_CREATED,
            dateModified: DATE_MODIFIED,
            // Organization, not LocalBusiness: a LocalBusiness without an address reads as an invalid item.
            about: { "@type": "Organization", name: item.title },
          }),
          breadcrumbList(crumbs),
        )}
      />
    </>
  );
}
