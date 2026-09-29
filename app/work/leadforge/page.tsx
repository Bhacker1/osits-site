import { BreakableUrl } from "@/components/ui/BreakableUrl";
import { notFound } from "next/navigation";
import { KIND_LABEL, leadforge, workBySlug } from "@/content/work";
import { absoluteUrl } from "@/lib/site-url";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, creativeWork, graph, webPage } from "@/lib/schema";
import {
  BeaconDot,
  CtaBand,
  Heading,
  JsonLd,
  Lit,
  PageHeader,
  Section,
  Tag,
  TextLink,
} from "@/components/ui";
import { BuildNotes, type Note } from "../_components/BuildNotes";
import { Breadcrumbs, type Crumb } from "../_components/Breadcrumbs";
import { WorkShot } from "../_components/WorkShot";
import { shots } from "../_components/shots";

const SLUG = "leadforge";
const PATH = `/work/${SLUG}`;
const TITLE = "LeadForge, a product I’m building";
// concept-A §4.4 (135 characters)
const DESCRIPTION =
  "A commercial Mac app with a Next.js store, Stripe checkout and license keys checked in Swift. Shown as my own product, not client work.";
// concept-A §6.3 dek
const DEK =
  "A Mac app for finding and contacting local businesses, and the online store that will sell it. Built by me, and not on sale yet.";

/** The crop fills the container (1200px of content, gutters 16/24/32). */
const SIZES =
  "(min-width: 1264px) 1200px, (min-width: 1024px) calc(100vw - 64px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const capitalise = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

export default function LeadForgePage() {
  const item = workBySlug(SLUG);
  if (!item) notFound();
  // Pre-launch: no outbound link, no price and no address. The screenshot's
  // browser bar carries a "pre-launch" label instead of the store's URL.
  const live = item.status === "live";

  // The label row skips what the tag and the status line already say.
  const meta = item.meta.filter(
    (m) => m !== KIND_LABEL[item.kind] && !leadforge.status.toLowerCase().includes(m.toLowerCase()),
  );

  const crumbs: Crumb[] = [
    { name: "Work", path: "/work" },
    { name: item.title, path: PATH },
  ];

  /* Ordered so rows fill: phones pair the short facts (two columns) and give
     the sentences the full width; lg is two rows of three. */
  const notes: Note[] = [
    { term: "Mac app", detail: [`${capitalise(leadforge.app.lines)} of code`, capitalise(leadforge.app.tests)] },
    {
      term: "Store",
      detail: [`${leadforge.store.pages} pages`, `${leadforge.store.apiRoutes} API routes`, capitalise(leadforge.store.tests)],
    },
    { term: "Payments", detail: leadforge.payments },
    { term: "Status", detail: leadforge.status },
    { term: "Licensing", detail: leadforge.licensing, wide: true },
    {
      term: "Link",
      wide: true,
      detail:
        live && item.externalUrl ? (
          <TextLink href={item.externalUrl}>
            <BreakableUrl>{item.externalLabel ?? item.externalUrl}</BreakableUrl>
          </TextLink>
        ) : (
          "None yet. The store isn’t taking orders, so there’s nothing to link to."
        ),
    },
  ];

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <PageHeader
        label={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Tag kind="product" />
            {meta.length > 0 ? <span>{meta.join(" · ")}</span> : null}
          </span>
        }
        title={item.title}
        lede={DEK}
      >
        {live ? null : (
          <p className="inline-flex items-center gap-2.5 text-fg-muted">
            <BeaconDot state="paused" />
            {leadforge.status}
          </p>
        )}
      </PageHeader>

      {/* The hairline below splits the space: section-tight on either side of it. */}
      <Section as="div" tone="night" rhythm="none" className="pt-section-tight pb-section-tight">
        <BuildNotes titleId="notes-title" notes={notes} columns={3} />
        <WorkShot shot={shots.leadforgeStore} sizes={SIZES} radius="media" className="mt-stack" />
      </Section>

      {/* No bottom padding: the CTA band below brings its own. */}
      <Section tone="night" rhythm="none" labelledBy="why-title">
        <div className="grid gap-6 border-t border-hairline pt-section-tight lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-4">
            <Heading id="why-title">Why it’s here</Heading>
          </div>
          <p className="text-body-l text-fg measure lg:col-span-8" data-reveal>
            Payments, licensing and testing aren’t glamorous, but they’re what makes software dependable. It’s the same
            care I’d bring to your booking form or online store.
          </p>
        </div>
      </Section>

      <CtaBand
        title={
          <>
            Want that care on <Lit>your site?</Lit>
          </>
        }
        sub="Start with a free call. You’ll see a real mockup of your homepage before you sign."
        primary={{ href: "/contact", label: "Get a free homepage mockup" }}
        secondary={{ href: "/work", label: "See all my work" }}
      />

      {/* A CreativeWork, not a SoftwareApplication: Google reports a
          SoftwareApplication without offers and a rating or review as an
          invalid item, and this has neither while it isn't on sale. Switch to
          softwareApplication() once lib/schema.ts can add real offers and the
          status is "live". */}
      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION, about: `${absoluteUrl(PATH)}#work` }),
          creativeWork({
            path: PATH,
            name: item.title,
            description: DEK,
            additionalType: "https://schema.org/SoftwareApplication",
            status: live ? "Released" : "Pre-launch",
            keywords: ["macOS app", "business application"],
          }),
          breadcrumbList(crumbs),
        )}
      />
    </>
  );
}
