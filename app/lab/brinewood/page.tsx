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
import { BRINEWOOD_POSTER_ALT, BrinewoodPoster } from "./_poster/Poster";
import { Stage } from "./_lab/Stage";
import poster from "./_media/poster.jpg";

const PATH = "/lab/brinewood";
const TITLE = "Brinewood Boardworks, a concept 3D store";
// concept-A §4.4 (≤ 160 chars)
const DESCRIPTION =
  "Design a wooden paddleboard in real-time 3D, watch the price change, then check out. A working store for a fictional Connecticut workshop.";

export const metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  ogImage: { url: poster.src, width: poster.width, height: poster.height, alt: BRINEWOOD_POSTER_ALT, type: "image/jpeg" },
});

const retailIndustry = industryOptions.find((o) => o.value === "retail")?.value ?? "retail";

/** Capabilities only, each tied to the package that includes it (content/pricing.ts). */
const REAL_SITE: { title: string; body: string; tier: TierId | null }[] = [
  {
    title: "Product pages search engines can read",
    body: "Each model on its own page in real text, with prices and structured data, so it can turn up in search.",
    tier: "essentials",
  },
  {
    title: "Real payments",
    body: "Checkout handed to a payment provider such as Stripe, so card details never touch your site.",
    tier: "professional",
  },
  {
    title: "A catalogue you can edit",
    body: "Change prices, options and lead times yourself, without calling me.",
    tier: "professional",
  },
  {
    title: "A 3D configurator",
    body: "Your product built from its real dimensions and options, right in the browser, with the price following every change.",
    tier: "custom",
  },
  {
    title: "Cart and checkout",
    body: "Several configured items in one order, shipping or pickup, and a confirmation with a build sheet your workshop can work from.",
    tier: "custom",
  },
  {
    title: "Customer accounts",
    body: "Saved builds and order history for people who come back.",
    tier: "custom",
  },
  {
    title: "Your product, measured",
    body: "Shapes, woods and finishes taken from your own workshop, not guessed.",
    tier: null,
  },
];

const BUILD_NOTES: { term: string; detail: string }[] = [
  { term: "Kind", detail: KIND_LABEL.concept },
  {
    term: "Sections",
    detail: "Navigation, the 3D configurator, how the boards are made, the models compared, ordering and care, footer.",
  },
  {
    term: "Interactive",
    detail:
      "A board drawn in real time from code (no 3D model files): change the model and it morphs, change the wood and the new grain wipes along it, type an engraving and it burns into the deck. Scroll through how it’s made and it comes apart. A cart, a three-step checkout and a build sheet. None of it is connected to a real payment system, and nothing can be bought.",
  },
];

export default function BrinewoodPage() {
  const item = workBySlug("brinewood");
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
        lede="A made-up workshop that builds wooden paddleboards to order, with a store where you design one in 3D and buy it. The workshop is invented; the store works."
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
          <Tag kind="concept">Concept · fictional store</Tag>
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
              {item.disclaimer} <span className="text-fg-muted">If you’re looking for a paddleboard, this isn’t the place.</span>
            </p>
          </div>
        </DashedFrame>

        <div className="mt-stack">
          {/* The frame's own bar already says "Concept · fictional". */}
          <Stage poster={<BrinewoodPoster fill />} />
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
              What a real shop would get.
            </Heading>
            <Lede className="mt-5">
              Brinewood is invented. These are the parts I’d build for a real one, with your products, your prices and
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
            <p className="mt-3 text-body-l text-fg">Next.js · React · three.js · React Three Fiber</p>
            <p className="mt-3 text-fg-muted">
              The same stack I use for client sites, plus three.js for the 3D. The demo and its 3D engine load only
              when you reach them, so they don’t slow down the rest of this page.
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
            Want this for <Lit>your shop?</Lit>
          </>
        }
        sub="Your products, your options and your prices, in a store built the same way. It starts with a free mockup of your homepage."
        primary={{ href: `/contact?industry=${retailIndustry}`, label: "Get a free homepage mockup" }}
        secondary={{ href: "/pricing", label: "See pricing" }}
      />

      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION, about: `${absoluteUrl(PATH)}#work` }),
          creativeWork({
            path: PATH,
            name: item.title,
            description:
              "A working online store for a fictional paddleboard workshop, with a real-time 3D board configurator, cart and demo checkout. A concept: the business, its boards, prices, address and phone number are invented.",
            additionalType: "WebSite",
            status: "Concept",
            keywords: ["online store", "3D product configurator", "concept", "fictional", "Next.js", "three.js"],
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
