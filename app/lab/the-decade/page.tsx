import { BreakableUrl } from "@/components/ui/BreakableUrl";
import { notFound } from "next/navigation";
import { KIND_LABEL, workBySlug } from "@/content/work";
import { absoluteUrl } from "@/lib/site-url";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, creativeWork, graph, webPage } from "@/lib/schema";
import {
  CtaBand,
  DashedFrame,
  Heading,
  JsonLd,
  Label,
  LinkButton,
  PageHeader,
  Section,
  Tag,
  TextLink,
  displayUrl,
} from "@/components/ui";
import { WorkShot } from "@/app/work/_components/WorkShot";
import { shots } from "@/app/work/_components/shots";

const PATH = "/lab/the-decade";
const TITLE = "THE DECADE, a 2000s tech history";
// concept-A §4.4 (134 chars)
const DESCRIPTION =
  "A personal project: an interactive scroll history of 2000 to 2010 technology, built with React 19 and GSAP. Not affiliated with Apple.";
const DEK = "An interactive, scroll-driven history of technology from 2000 to 2010.";
const STACK = "Vite · React 19 · GSAP · Lenis";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

export default function DecadePage() {
  const item = workBySlug("the-decade");
  if (!item?.externalUrl) notFound();
  const url = item.externalUrl;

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
        lede={DEK}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
          <LinkButton href={url} size="lg" arrow>
            Visit {item.title}
          </LinkButton>
          <Tag kind="personal" />
        </div>
      </PageHeader>

      {/* No bottom padding: the CTA band below opens with its own, then its hairline. */}
      <Section tone="night" rhythm="none" className="pt-section">
        {item.disclaimer ? (
          <DashedFrame as="aside" radius="card" className="max-w-[52rem]" innerClassName="bg-surface p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
              <Label className="shrink-0 sm:pt-1">{KIND_LABEL.personal}</Label>
              <p className="text-fg">{item.disclaimer}</p>
            </div>
          </DashedFrame>
        ) : null}

        {/*
          A personal project is real but not client work: dashed frame, real
          address (WorkShot). Lazy, like every screenshot below a page header:
          loading="eager" would make React emit a preload for it, and on a
          phone it sits well below the first screen.
        */}
        <WorkShot
          shot={shots.decadeHome}
          frame="dashed"
          radius="media"
          sizes="(min-width: 1264px) 1200px, (min-width: 1024px) calc(100vw - 64px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)"
          caption="The opening screen, on desktop."
          className="mt-stack"
        />

        <div className="mt-stack grid gap-8 border-t border-hairline pt-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <Heading id="notes-title" size="h3">
              Build notes
            </Heading>
          </div>
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-3 lg:col-span-8" data-reveal>
            <div>
              <dt className="label text-fg-subtle">Kind</dt>
              <dd className="mt-1.5 text-fg-muted">{KIND_LABEL.personal}</dd>
            </div>
            <div>
              <dt className="label text-fg-subtle">Stack</dt>
              <dd className="mt-1.5 text-fg-muted">{STACK}</dd>
            </div>
            <div>
              <dt className="label text-fg-subtle">Live</dt>
              <dd className="mt-1.5">
                <TextLink href={url}>
                  <BreakableUrl>{displayUrl(url)}</BreakableUrl>
                </TextLink>
              </dd>
            </div>
          </dl>
        </div>
      </Section>

      <CtaBand
        title="Have a project in mind?"
        sub="Start with a free 30-minute call. You’ll see a real mockup of your homepage before you sign anything."
        primary={{ href: "/contact", label: "Get a free homepage mockup" }}
        secondary={{ href: "/work", label: "See all my work" }}
      />

      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION, about: `${absoluteUrl(PATH)}#work` }),
          creativeWork({
            path: PATH,
            name: item.title,
            description: `${DEK} ${item.disclaimer ?? ""}`.trim(),
            workUrl: url,
            additionalType: "WebSite",
            status: "Personal project",
            keywords: ["personal project", "interactive", "scroll storytelling", "React", "GSAP"],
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
