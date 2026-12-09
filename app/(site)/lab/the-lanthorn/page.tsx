import { notFound } from "next/navigation";
import { KIND_LABEL, workBySlug } from "@/content/work";
import { industryOptions } from "@/content/pricing";
import { absoluteUrl } from "@/lib/site-url";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, creativeWork, graph, webPage } from "@/lib/schema";
import { CtaBand, DashedFrame, JsonLd, Label, LinkButton, Lit, PageHeader, Section, Tag } from "@/components/ui";
import { MoreWork } from "@/app/(site)/work/_components/MoreWork";
import { BuiltWithSection, RealSiteSection, type LabNote, type RealSiteItem } from "../_stage/LabSections";
import { LanthornPoster, POSTER_ALT, posterImage } from "./_poster/Poster";
import { Stage } from "./_lab/Stage";

const PATH = "/lab/the-lanthorn";
const TITLE = "The Lanthorn, a concept inn website";
const DESCRIPTION =
  "Walk through a fictional Old Saybrook inn in 3D, lit by the real sun over Old Saybrook right now, then pick a room and book it. A concept, not a real inn.";

export const metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  ogImage: { url: posterImage.src, width: posterImage.width, height: posterImage.height, alt: POSTER_ALT, type: "image/jpeg" },
});

// "Restaurant or hospitality": the closest lead-form choice for an inn.
const hospitality = industryOptions.find((o) => o.value === "restaurant")?.value ?? "restaurant";

/** Capabilities only, each tied to the package that includes it (content/pricing.ts). */
const REAL_SITE: RealSiteItem[] = [
  {
    title: "Rooms and rates as real text",
    body: "Every room with its beds, size and price on the page itself, so search engines, screen readers and AI assistants can read them.",
    tier: "essentials",
  },
  {
    title: "Your inn in structured data",
    body: "Address, check-in times and rooms written in the format search engines read, straight from your site.",
    tier: "essentials",
  },
  {
    title: "Booking that works with yours",
    body: "Your booking system built into the page, or a clear hand-off to the one you already use. Live availability comes from it, not from guesses.",
    tier: "professional",
  },
  {
    title: "Rooms and rates you can edit",
    body: "Change a rate, a photo or a room’s description yourself, without calling me.",
    tier: "professional",
  },
  {
    title: "A 3D walk through your rooms",
    body: "Built from your floor plans and photos, lit by your town’s real sun. It loads only when a visitor reaches it.",
    tier: "custom",
  },
  {
    title: "Your own availability engine and guest accounts",
    body: "Rules like weekend minimums, holds and returning-guest logins, if your booking system can’t do what you need.",
    tier: "custom",
  },
];

const STACK = ["Next.js", "React", "three.js", "React Three Fiber"] as const;

const BUILD_NOTES: LabNote[] = [
  { term: "Kind", detail: KIND_LABEL.concept },
  {
    term: "Sections",
    detail: "Navigation, a five-part 3D tour, rooms, the house, booking, getting here with a drawn map, footer.",
  },
  {
    term: "Interactive",
    detail:
      "A scroll-driven 3D walk from the hallway to the balcony and out to the dunes; a time scrubber; four kinds of room that restyle the 3D room; a two-month availability calendar with keyboard navigation, stay rules, a guest form and a sample confirmation with a calendar file. None of it is connected to a real booking system.",
  },
  {
    term: "The light",
    detail:
      "Calculated on your device for Old Saybrook (41.29° N, 72.38° W) from the sun’s position right now, with NOAA’s solar equations. No weather or location data is fetched; nothing leaves your browser.",
  },
];

export default function LanthornPage() {
  const item = workBySlug("the-lanthorn");
  if (!item) notFound();

  return (
    <>
      <PageHeader
        crumbs={[{ name: "Work", href: "/work" }]}
        crumbName={item.title}
        label={
          // A #fragment: a plain <a>, so the browser's own jump moves focus (README rule 10).
          <a href="/work#concept-lab" className="link-quiet inline-flex min-h-6 items-center">
            Concept lab
          </a>
        }
        title={item.title}
        lede="A made-up inn on the point in Old Saybrook, built to show what an inn’s website can do: a walk through a room in the real evening light, then a room picked and booked."
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
          <Tag kind="concept">Concept · fictional inn</Tag>
          <LinkButton href="#demo" variant="ghost" arrow>
            Try the demo
          </LinkButton>
        </div>
      </PageHeader>

      <Section tone="night" id="demo" labelledBy="demo-title" rhythm="none" className="py-section">
        <DashedFrame as="aside" radius="card" className="max-w-[52rem]" innerClassName="bg-surface p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
            <Label tone="lit" className="shrink-0 sm:pt-1">
              Concept
            </Label>
            <p className="text-fg">
              {item.disclaimer} <span className="text-fg-muted">If you’re looking for a room tonight, this isn’t it.</span>
            </p>
          </div>
        </DashedFrame>

        <div className="mt-stack">
          <Stage poster={<LanthornPoster fill />} />
        </div>
      </Section>

      <RealSiteSection
        title="What a real inn would get."
        lede="The Lanthorn is invented. These are the parts I’d build for a real one, with your rooms, your rates and your photos."
        items={REAL_SITE}
      />

      <BuiltWithSection stack={STACK} notes={BUILD_NOTES}>
        The same stack I use for client sites, with three.js for the 3D. The demo and its 3D scene load only when you
        reach them, so they don’t slow down the rest of this page. Every surface in the scene is drawn in code: there
        are no 3D model files.
      </BuiltWithSection>

      <MoreWork current="the-lanthorn" />

      <CtaBand
        title={
          <>
            Want this for <Lit>your inn?</Lit>
          </>
        }
        sub="Your rooms, your rates and your view, on a site built the same way. It starts with a free mockup of your homepage."
        primary={{ href: `/contact?industry=${hospitality}`, label: "Get a free homepage mockup" }}
        secondary={{ href: "/pricing", label: "See pricing" }}
      />

      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION, about: `${absoluteUrl(PATH)}#work` }),
          creativeWork({
            path: PATH,
            name: item.title,
            description:
              "A working website for a fictional inn in Old Saybrook, Connecticut, with a 3D tour lit by the real sun over Old Saybrook. A concept: the inn, its rooms, rates, availability, address and phone number are invented.",
            additionalType: "WebSite",
            status: "Concept",
            keywords: ["inn website", "hotel website", "3D tour", "concept", "fictional", "three.js", "Next.js"],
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
