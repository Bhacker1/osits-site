import type { ReactNode } from "react";
import { buildFirst } from "@/content/process";
import { leadforge, visibleWork, type WorkItem } from "@/content/work";
import { absoluteUrl } from "@/lib/site-url";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage, type JsonLdNode } from "@/lib/schema";
import { CtaBand, JsonLd, Lit, PageHeader, Section } from "@/components/ui";
import { ScreenshotFigure } from "@/components/ui/Screenshot";
import { LanthornPoster } from "../lab/the-lanthorn/_poster/Poster";
import { BrinewoodPoster } from "../lab/brinewood/_poster/Poster";
import { Shelf } from "./_components/Shelf";
import { TextCard, WorkCard, type CardLayout } from "./_components/WorkCard";
import { WorkLegend } from "./_components/WorkLegend";
import { WorkShot } from "./_components/WorkShot";
import { shots } from "./_components/shots";

const PATH = "/work";
const TITLE = "Work: a client site, a product and a lab";

const items = visibleWork();
const clients = items.filter((w) => w.kind === "client");
const products = items.filter((w) => w.kind === "product");
const lab = items.filter((w) => w.kind === "concept" || w.kind === "personal");
const hasClients = clients.length > 0;

// concept-A §4.4 (128 chars); drops the client site while none is shown.
const DESCRIPTION = hasClients
  ? "One client site, one product in development, and a lab of working concepts for made-up businesses, each clearly labeled with the stack and what was built."
  : "One product in development and a lab of working concepts for made-up businesses, each clearly labeled with the stack and what was built.";

const LEDE = hasClients
  ? "Everything here says what it is: a client’s site, my own product, a concept I made to try an idea, or a personal project."
  : "Everything here says what it is: my own product, a concept I made to try an idea, or a personal project.";

/* Shelf intros: singular while there is one client site, and nothing
   claimed for a product that isn't true yet (LeadForge isn't running for
   anyone). */
const CLIENTS_INTRO = clients.length === 1 ? "A site I built for a real business." : "Sites I built for real businesses.";
const PRODUCTS_INTRO = "Software I build myself.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

/* Rendered image widths per layout: container 1200px of content, gutters
   16/24/32px; feature = 8 of 12 columns (40px gaps), half = 1 of 2 (32px gap). */
const SIZES = {
  feature:
    "(min-width: 1264px) 787px, (min-width: 1024px) calc(66.67vw - 56px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)",
  half: "(min-width: 1264px) 584px, (min-width: 1024px) calc(50vw - 48px), (min-width: 768px) calc(50vw - 40px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)",
} as const;

/** Card copy that isn't a fact: the cue under each card (concept-A §5.2). */
const CUE: Record<string, string> = {
  "whole-health-wellness": "Read the case study",
  leadforge: "How it’s built",
  "the-lanthorn": "Try the demo",
  brinewood: "Try the demo",
};

/** What each concept is, on its tag. */
const CONCEPT_TAG: Record<string, string> = {
  "the-lanthorn": "Concept · fictional inn",
  brinewood: "Concept · fictional store",
};

/** The first shelf on the page can sit in the first viewport: no reveals there. */
const firstShelf = hasClients ? "client-work" : products.length > 0 ? "products" : "concept-lab";

function media(item: WorkItem, layout: CardLayout, reveal: boolean): ReactNode {
  const feature = layout !== "stack";
  switch (item.slug) {
    case "whole-health-wellness":
      // Phones get her real phone layout (art direction), not a shrunken desktop capture.
      return (
        <WorkShot shot={shots.whwHome} sizes={feature ? SIZES.feature : SIZES.half} aspect="16/9" peek reveal={reveal} />
      );
    case "leadforge":
      // A crop of the store's headline only, so there is nothing below it to peek at.
      return <WorkShot shot={shots.leadforgeStoreCard} sizes={feature ? SIZES.feature : SIZES.half} reveal={reveal} />;
    // Concepts: the dashed frame and the bar already say "Concept · fictional".
    case "the-lanthorn":
      return (
        <ScreenshotFigure concept caption="A still from the live 3D demo." reveal={reveal}>
          <LanthornPoster />
        </ScreenshotFigure>
      );
    case "brinewood":
      return (
        <ScreenshotFigure concept caption="A still from the live 3D demo." reveal={reveal}>
          <BrinewoodPoster />
        </ScreenshotFigure>
      );
    default:
      return null;
  }
}

function Card({ item, layout = "stack", reveal }: { item: WorkItem; layout?: CardLayout; reveal: boolean }) {
  return (
    <WorkCard
      item={item}
      layout={layout}
      media={media(item, layout, reveal)}
      cue={CUE[item.slug] ?? "See the project"}
      tag={CONCEPT_TAG[item.slug]}
      status={item.status === "pre-launch" && item.slug === "leadforge" ? leadforge.status : undefined}
    />
  );
}

/** One item → a feature card; more → 2-up. */
function Cards({ list, layout, reveal }: { list: WorkItem[]; layout: CardLayout; reveal: boolean }) {
  if (list.length === 1) return <Card item={list[0]!} layout={layout} reveal={reveal} />;
  return (
    <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
      {list.map((item) => (
        <Card key={item.slug} item={item} reveal={reveal} />
      ))}
    </div>
  );
}

export default function WorkPage() {
  return (
    <>
      <PageHeader
        label="Work"
        title={
          <>
            Work, <Lit size="display">labeled honestly.</Lit>
          </>
        }
        lede={LEDE}
      >
        <WorkLegend />
      </PageHeader>

      {/* No bottom padding: the CTA band below opens with its own, then its hairline. */}
      <Section as="div" tone="night" rhythm="none" className="pt-section">
        <div className="flex flex-col gap-section">
          {hasClients ? (
            <Shelf id="client-work" title="Client work" glyph="client" intro={CLIENTS_INTRO}>
              <Cards list={clients} layout="feature" reveal={firstShelf !== "client-work"} />
            </Shelf>
          ) : null}

          {products.length > 0 ? (
            <Shelf id="products" title="My products" glyph="product" intro={PRODUCTS_INTRO}>
              <Cards list={products} layout="feature-reverse" reveal={firstShelf !== "products"} />
            </Shelf>
          ) : null}

          {lab.length > 0 ? (
            <Shelf
              id="concept-lab"
              title="Concept lab"
              glyph="concept"
              intro="Working sites for businesses that don’t exist, built to try an idea properly. None of these is client work."
            >
              <Cards list={lab} layout="feature" reveal={firstShelf !== "concept-lab"} />
            </Shelf>
          ) : null}

          <Shelf id="how-i-pitch" title="How I pitch">
            <TextCard title={buildFirst.title} body={buildFirst.body} href="/process#build-first" cue="How that works" />
          </Shelf>
        </div>
      </Section>

      <CtaBand
        title="Want yours on this page?"
        sub="Start with a free call. You’ll see a real mockup of your homepage before you sign."
        primary={{ href: "/contact", label: "Start a project" }}
        secondary={{ href: "/pricing", label: "See pricing" }}
      />

      <JsonLd
        data={graph(
          webPage({ path: PATH, name: "Work", description: DESCRIPTION }),
          workList([...clients, ...products, ...lab]),
          breadcrumbList([{ name: "Work", path: PATH }]),
        )}
      />
    </>
  );
}

/** The shown items, in page order, as an ItemList (names and URLs only). */
function workList(list: WorkItem[]): JsonLdNode {
  return {
    "@type": "ItemList",
    "@id": `${absoluteUrl(PATH)}#items`,
    itemListElement: list.map((w, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: w.title,
      url: absoluteUrl(w.href),
    })),
  };
}
