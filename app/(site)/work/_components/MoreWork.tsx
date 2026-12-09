import { visibleWork, type WorkKind } from "@/content/work";
import { Eyebrow, Heading, LinkButton, Section } from "@/components/ui";
import { CONCEPT_TAG, CompactWorkCard, WORK_CUE } from "./WorkCard";

const KIND_ORDER: readonly WorkKind[] = ["client", "product", "concept", "personal"];

/**
 * "More work", above the closing CTA on a case study or a lab page: every
 * other piece that is shown on /work (client work only with consent), as
 * small panels carrying their kind tags, the same kind as this page first.
 * No bottom padding: the CTA band below brings its own.
 */
export function MoreWork({ current }: { current: string }) {
  const all = visibleWork();
  const kind = all.find((w) => w.slug === current)?.kind;
  const rank = (k: WorkKind) => (k === kind ? -1 : KIND_ORDER.indexOf(k));
  const items = all.filter((w) => w.slug !== current).sort((a, b) => rank(a.kind) - rank(b.kind));
  if (items.length === 0) return null;

  return (
    <Section tone="night" labelledBy="more-work-title" rhythm="none" className="pt-section">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <Eyebrow>More work</Eyebrow>
          <Heading id="more-work-title" size="h3" className="mt-4">
            Other things I’ve built.
          </Heading>
        </div>
        <LinkButton href="/work" variant="ghost" arrow>
          All work
        </LinkButton>
      </div>
      <ul role="list" className="mt-8 grid gap-4 lg:grid-cols-3 lg:gap-6">
        {items.map((item) => (
          <li key={item.slug}>
            <CompactWorkCard item={item} cue={WORK_CUE[item.slug] ?? "See the project"} tag={CONCEPT_TAG[item.slug]} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
