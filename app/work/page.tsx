import type { ReactNode } from "react";
import { buildFirst } from "@/content/process";
import { visibleWork, type WorkItem } from "@/content/work";
import { absoluteUrl } from "@/lib/site-url";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage, type JsonLdNode } from "@/lib/schema";
import {
  CtaBand,
  Eyebrow,
  Heading,
  JsonLd,
  Lede,
  Lit,
  ManualSection,
  PageHeader,
  Section,
  TextLink,
  cx,
  type Tone,
} from "@/components/ui";
import { ScreenshotFigure } from "@/components/ui/Screenshot";
import { SectionNav, type SectionNavItem } from "@/components/ui/SectionNav";
import { LanthornPoster } from "../lab/the-lanthorn/_poster/Poster";
import { BrinewoodPoster } from "../lab/brinewood/_poster/Poster";
import { CONCEPT_TAG, WORK_CUE, WorkCard, workStatus, type CardLayout } from "./_components/WorkCard";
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

/* Shelf headings: singular while there is one client site, and nothing
   claimed for a product that isn't true yet (LeadForge isn't running for
   anyone). */
const CLIENTS_INTRO = clients.length === 1 ? "A site I built for a real business." : "Sites I built for real businesses.";
const PRODUCTS_INTRO = "Software I build myself.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

/* Rendered image widths: 1200px of content, gutters 16/24/32px. A feature
   panel's media is 8 of 12 columns inside its padding (40+48px, 48px gaps
   from lg); a paired panel is half the row (24px gap) inside 32px padding. */
const SIZES = {
  feature:
    "(min-width: 1264px) 725px, (min-width: 1024px) calc(66.67vw - 112px), (min-width: 640px) calc(100vw - 114px), calc(100vw - 74px)",
  half: "(min-width: 1264px) 524px, (min-width: 1024px) calc(50vw - 92px), (min-width: 768px) calc(50vw - 72px), (min-width: 640px) calc(100vw - 98px), calc(100vw - 74px)",
} as const;

/** The first shelf on the page can sit in the first viewport: no reveals there. */
const firstShelf = hasClients ? "client-work" : products.length > 0 ? "products" : "concept-lab";

const NAV: SectionNavItem[] = [
  ...(hasClients ? [{ id: "client-work", label: "Client work" }] : []),
  ...(products.length > 0 ? [{ id: "products", label: "Products" }] : []),
  ...(lab.length > 0 ? [{ id: "concept-lab", label: "Concept lab" }] : []),
  { id: "how-i-pitch", label: "How I pitch" },
];

function media(item: WorkItem, layout: CardLayout, reveal: boolean): ReactNode {
  const sizes = layout === "stack" ? SIZES.half : SIZES.feature;
  switch (item.slug) {
    case "whole-health-wellness":
      // Phones get her real phone layout (art direction), not a shrunken desktop capture.
      return <WorkShot shot={shots.whwHome} sizes={sizes} aspect="16/9" peek reveal={reveal} />;
    case "leadforge":
      // A crop of the store's headline only, so there is nothing below it to peek at.
      return <WorkShot shot={shots.leadforgeStoreCard} sizes={sizes} reveal={reveal} />;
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
      cue={WORK_CUE[item.slug] ?? "See the project"}
      tag={CONCEPT_TAG[item.slug]}
      status={workStatus(item)}
    />
  );
}

/** One item → a wide feature panel; more → paired panels. */
function Cards({ list, layout, reveal }: { list: WorkItem[]; layout: CardLayout; reveal: boolean }) {
  if (list.length === 1) return <Card item={list[0]!} layout={layout} reveal={reveal} />;
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
      {list.map((item) => (
        <Card key={item.slug} item={item} reveal={reveal} />
      ))}
    </div>
  );
}

/**
 * One shelf: a night band with the eyebrow (the shelf's name, as in the
 * section nav), the H2 and an optional lede, then the panels. The section
 * id is the anchor (/work#concept-lab, …).
 */
function Shelf({
  id,
  tone,
  eyebrow,
  title,
  lede,
  divided = false,
  tightBottom = false,
  children,
}: {
  id: string;
  tone: Exclude<Tone, "day">;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  /** A hairline above: the shelf before it has the same tone (and `tightBottom`). */
  divided?: boolean;
  /** The next shelf opens with a hairline: split the space around it. */
  tightBottom?: boolean;
  children: ReactNode;
}) {
  const titleId = `${id}-title`;
  return (
    <Section
      tone={tone}
      id={id}
      labelledBy={titleId}
      rhythm="none"
      className={cx(!divided && "pt-section", tightBottom ? "pb-section-tight" : "pb-section")}
    >
      <div className={divided ? "border-t border-hairline pt-section-tight" : undefined}>
        <div className="max-w-[44rem]">
          <Eyebrow>{eyebrow}</Eyebrow>
          <Heading id={titleId} className="mt-4">
            {title}
          </Heading>
          {lede ? <Lede className="mt-5">{lede}</Lede> : null}
        </div>
        <div className="mt-stack">{children}</div>
      </div>
    </Section>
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
      <SectionNav items={NAV} />

      {hasClients ? (
        <Shelf id="client-work" tone="night" eyebrow="Client work" title={CLIENTS_INTRO} tightBottom={products.length > 0}>
          <Cards list={clients} layout="feature" reveal={firstShelf !== "client-work"} />
        </Shelf>
      ) : null}

      {products.length > 0 ? (
        <Shelf id="products" tone="night" eyebrow="My products" title={PRODUCTS_INTRO} divided={hasClients}>
          <Cards list={products} layout="feature-reverse" reveal={firstShelf !== "products"} />
        </Shelf>
      ) : null}

      {lab.length > 0 ? (
        <Shelf
          id="concept-lab"
          tone="abyss"
          eyebrow="Concept lab"
          title="Working sites for businesses that don’t exist."
          lede="Built to try an idea properly. None of these is client work."
        >
          <Cards list={lab} layout="feature" reveal={firstShelf !== "concept-lab"} />
        </Shelf>
      ) : null}

      <ManualSection id="how-i-pitch" label="How I pitch" title={buildFirst.title} first last>
        <p className="text-body-l text-fg-muted measure">{buildFirst.body}</p>
        <p className="mt-6">
          <TextLink href="/process#build-first" arrow>
            How that works
          </TextLink>
        </p>
      </ManualSection>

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
