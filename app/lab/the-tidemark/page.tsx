import { notFound } from "next/navigation";
import { KIND_LABEL, workBySlug } from "@/content/work";
import { industryOptions, tierById, type TierId } from "@/content/pricing";
import { absoluteUrl } from "@/lib/site-url";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, creativeWork, graph, webPage } from "@/lib/schema";
import {
  CtaBand,
  DashedFrame,
  Heading,
  JsonLd,
  Label,
  Lede,
  LinkButton,
  Lit,
  PageHeader,
  Section,
  Tag,
} from "@/components/ui";
import { Check } from "@/components/ui/icons";
import { TidemarkPoster } from "./_poster/TidemarkPoster";
import { DemoStage } from "./_lab/DemoStage";

const PATH = "/lab/the-tidemark";
const TITLE = "The Tidemark, a concept restaurant site";
// concept-A §4.4 (140 chars)
const DESCRIPTION =
  "Click through a working website for a fictional Old Saybrook restaurant: menu, reservations and visit pages. A concept, not a real business.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, ogImage: null });

const restaurantIndustry = industryOptions.find((o) => o.value === "restaurant")?.value ?? "restaurant";

/** Capabilities only, each tied to the package that includes it (content/pricing.ts). */
const REAL_SITE: { title: string; body: string; tier: TierId | null }[] = [
  {
    title: "Your menu as real text",
    body: "Not a PDF. Search engines and screen readers can read it, and it’s laid out for phones first.",
    tier: "essentials",
  },
  {
    title: "Hours, address and menu in structured data",
    body: "Written in the format search engines read, straight from your site.",
    tier: "essentials",
  },
  {
    title: "Reservations",
    body: "Your booking system built into the page, or a clear link to the one you already use.",
    tier: "professional",
  },
  {
    title: "A menu you can edit yourself",
    body: "Change a dish, a price or tonight’s specials without calling me.",
    tier: "professional",
  },
  {
    title: "Your photos, not stock",
    body: "Your food, your room and your view, sized for every screen.",
    tier: null,
  },
];

const BUILD_NOTES: { term: string; detail: string }[] = [
  { term: "Kind", detail: KIND_LABEL.concept },
  {
    term: "Sections",
    detail: "Navigation, hero, story, menu, reservations, sample press, visit and map, footer.",
  },
  {
    term: "Interactive",
    detail:
      "A three-step reservation picker (date, time, party size) with a confirmation, an “open now” line that follows the clock, and sticky navigation. None of it is connected to a real booking system.",
  },
];

export default function TidemarkPage() {
  const item = workBySlug("the-tidemark");
  if (!item) notFound();

  return (
    <>
      <PageHeader
        label={
          // A #fragment: a plain <a>, so the browser's own jump moves focus (README rule 10).
          <a href="/work#concept-lab" className="link-quiet inline-flex min-h-6 items-center">
            Concept lab
          </a>
        }
        title={item.title}
        lede="A made-up restaurant on the point in Old Saybrook, built to show what a restaurant website can do."
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
          <Tag kind="concept">Concept · fictional restaurant</Tag>
          <LinkButton href="#demo" variant="ghost" arrow>
            Try the demo
          </LinkButton>
        </div>
      </PageHeader>

      {/* The hairlines between these sections split the space: section-tight on either side. */}
      <Section tone="night" id="demo" labelledBy="demo-title" rhythm="none" className="pt-section pb-section-tight">
        <DashedFrame as="aside" radius="card" className="max-w-[52rem]" innerClassName="bg-surface p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
            <Label tone="lit" className="shrink-0 sm:pt-1">
              Concept
            </Label>
            <p className="text-fg">
              {item.disclaimer} <span className="text-fg-muted">If you’re looking for dinner, this isn’t it.</span>
            </p>
          </div>
        </DashedFrame>

        <div className="mt-stack">
          {/* The frame's own bar already says "Concept · fictional": no chip in the poster. */}
          <DemoStage poster={<TidemarkPoster fill chip={false} />} />
        </div>
      </Section>

      <Section
        tone="night"
        labelledBy="real-title"
        rhythm="none"
        className="border-t border-hairline pt-section-tight pb-section-tight"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Label>If it were yours</Label>
            <Heading id="real-title" className="mt-3">
              What a real restaurant would get.
            </Heading>
            <Lede className="mt-5">
              The Tidemark is invented. These are the parts I’d build for a real one, with your menu, your hours and
              your photos.
            </Lede>
          </div>
          <ul className="lg:col-span-7" data-reveal>
            {REAL_SITE.map((row) => {
              const tier = row.tier ? tierById(row.tier) : undefined;
              return (
                <li key={row.title} className="flex gap-4 border-b border-hairline py-5 first:pt-0 last:border-b-0 last:pb-0">
                  <Check aria-hidden="true" strokeWidth={1.75} className="mt-1 size-5 shrink-0 text-fg-muted" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="text-h4 font-semibold text-fg">{row.title}</h3>
                      {tier ? (
                        <a
                          href={`/pricing#${tier.id}`}
                          className="link label inline-flex min-h-6 items-center"
                          aria-label={`${tier.name} and up: see the package on the pricing page`}
                        >
                          {tier.name} and up
                        </a>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-fg-muted">{row.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </Section>

      {/* No bottom padding: the CTA band below opens with its own, then its hairline. */}
      <Section tone="night" labelledBy="built-title" rhythm="none" className="border-t border-hairline pt-section-tight">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Heading id="built-title" size="h3">
              Built with
            </Heading>
            <p className="mt-3 text-body-l text-fg">Next.js · React · Tailwind CSS · Motion</p>
            <p className="mt-3 text-fg-muted">
              The same stack I use for client sites. The demo loads only when you reach it, so it doesn’t slow
              down the rest of this page.
            </p>
          </div>
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-7" data-reveal>
            {BUILD_NOTES.map((n) => (
              <div key={n.term} className={n.term === "Interactive" ? "sm:col-span-2" : undefined}>
                <dt className="label text-fg-subtle">{n.term}</dt>
                <dd className="mt-1.5 text-fg-muted">{n.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <CtaBand
        title={
          <>
            Want this for <Lit>your restaurant?</Lit>
          </>
        }
        sub="Your menu, your hours and your photos, on a site built the same way. It starts with a free mockup of your homepage."
        primary={{ href: `/contact?industry=${restaurantIndustry}`, label: "Get a free homepage mockup" }}
        secondary={{ href: "/pricing", label: "See pricing" }}
      />

      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION, about: `${absoluteUrl(PATH)}#work` }),
          creativeWork({
            path: PATH,
            name: item.title,
            description:
              "A working website for a fictional restaurant in Old Saybrook, Connecticut. A concept: the restaurant, its chef, menu, press quotes, address and phone number are invented.",
            additionalType: "WebSite",
            status: "Concept",
            keywords: ["restaurant website", "concept", "fictional", "Next.js"],
          }),
          breadcrumbList([
            { name: "Work", path: "/work" },
            { name: "Concept lab", path: "/work#concept-lab" },
            { name: item.title, path: PATH },
          ]),
        )}
      />
    </>
  );
}
