import type { ReactNode } from "react";
import { tierById, type TierId } from "@/content/pricing";
import { Eyebrow, Heading, Lede, LinkButton, ManualSection, Section, Tag, TextLink } from "@/components/ui";
import { Check } from "@/components/ui/icons";

/*
 * The day sections under a /lab/<concept> demo (server components): what a
 * real business would get, grouped by the package that includes it, and
 * what the concept is built with.
 */

export type RealSiteItem = { title: string; body: string; tier: TierId | null };
export type LabNote = { term: string; detail: string };

const TIER_ORDER: readonly TierId[] = ["essentials", "professional", "custom"];

function Capability({ item }: { item: RealSiteItem }) {
  return (
    <li className="flex gap-3.5">
      <Check aria-hidden="true" strokeWidth={1.75} className="mt-[0.2em] size-[1.125rem] shrink-0 text-lit" />
      <div className="min-w-0">
        <h4 className="font-semibold text-fg">{item.title}</h4>
        <p className="mt-1 text-small text-fg-muted">{item.body}</p>
      </div>
    </li>
  );
}

/**
 * "If it were yours": the capabilities a real business would get, one panel
 * per package ("Essentials and up", …), each with its starting price from
 * content/pricing.ts and a link to that package on /pricing. Capabilities
 * not tied to a package sit in a panel of their own underneath.
 */
export function RealSiteSection({
  title,
  lede,
  items,
}: {
  title: ReactNode;
  lede: ReactNode;
  items: readonly RealSiteItem[];
}) {
  const groups = TIER_ORDER.flatMap((id) => {
    const tier = tierById(id);
    const list = items.filter((i) => i.tier === id);
    return tier && list.length > 0 ? [{ tier, list }] : [];
  });
  const untied = items.filter((i) => i.tier === null);

  return (
    <Section tone="day" id="if-it-were-yours" labelledBy="real-title" rhythm="none" className="pt-section pb-section-tight">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="max-w-[40rem]">
          <Eyebrow>If it were yours</Eyebrow>
          <Heading id="real-title" className="mt-4">
            {title}
          </Heading>
          <Lede className="mt-5">{lede}</Lede>
        </div>
        <LinkButton href="/pricing" variant="ghost" arrow>
          Compare packages
        </LinkButton>
      </div>

      <ul role="list" className="mt-stack grid gap-5 lg:grid-cols-3 lg:gap-6" data-reveal>
        {groups.map(({ tier, list }) => (
          <li key={tier.id} className="panel flex flex-col px-6 py-6 sm:px-7 sm:py-7">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-h4 font-semibold text-fg">
                {tier.id === "custom" ? (
                  tier.name
                ) : (
                  <>
                    {tier.name} <span className="font-normal text-fg-muted">and up</span>
                  </>
                )}
              </h3>
              <p className="label text-fg-subtle">From {tier.priceLabel}</p>
            </div>
            <ul role="list" className="mt-5 flex flex-col gap-5 border-t border-hairline pt-5">
              {list.map((item) => (
                <Capability key={item.title} item={item} />
              ))}
            </ul>
            <p className="mt-auto pt-6">
              <TextLink href={`/pricing#${tier.id}`} arrow>
                See what {tier.name} includes
              </TextLink>
            </p>
          </li>
        ))}
      </ul>

      {untied.length > 0 ? (
        <ul role="list" className="panel panel-flat mt-5 grid gap-5 px-6 py-6 sm:px-7 lg:mt-6 lg:grid-cols-2">
          {untied.map((item) => (
            <Capability key={item.title} item={item} />
          ))}
        </ul>
      ) : null}
    </Section>
  );
}

/**
 * "Built with": the stack as chips, a short paragraph, and the concept's
 * build notes as rows on a panel. Closes the day surface.
 */
export function BuiltWithSection({
  stack,
  children,
  notes,
}: {
  stack: readonly string[];
  /** A sentence or two about how it's built. */
  children: ReactNode;
  notes: readonly LabNote[];
}) {
  return (
    <ManualSection id="built-with" label="Under the hood" title="Built with" last>
      <ul role="list" aria-label="Stack" className="flex flex-wrap gap-2">
        {stack.map((s) => (
          <li key={s}>
            <Tag kind="info">{s}</Tag>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-body-l text-fg-muted measure">{children}</p>
      <dl className="panel mt-8 px-6 sm:px-7" data-reveal>
        {notes.map((n) => (
          <div
            key={n.term}
            className="grid gap-1.5 border-b border-hairline py-5 last:border-b-0 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-6 sm:py-6"
          >
            <dt className="label pt-1 text-fg-subtle">{n.term}</dt>
            <dd className="text-fg-muted">{n.detail}</dd>
          </div>
        ))}
      </dl>
    </ManualSection>
  );
}
