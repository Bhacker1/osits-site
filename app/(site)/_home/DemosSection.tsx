import Link from "next/link";
import { demoHref, demoTier, demos, type Demo } from "@/content/demos";
import { Eyebrow, Heading, KindGlyph, Lede, LinkButton, Section, Tag } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import { DemoShot } from "@/components/demos/DemoShot";
import { demoShots } from "@/components/demos/shots";

const CUE = "Open the simulation";

function DemoCard({ demo }: { demo: Demo }) {
  const tier = demoTier(demo);
  const shots = demoShots[demo.slug];
  return (
    <article data-card="" className="hm-card hm-stack panel h-full">
      {shots ? (
        <div data-reveal="media">
          <DemoShot
            image={shots.home}
            alt={shots.homeAlt}
            sizes="(min-width: 1264px) 336px, (min-width: 896px) calc(33vw - 80px), calc(100vw - 74px)"
            quality={70}
          />
        </div>
      ) : null}
      <div className="mt-7">
        <Tag kind="concept">Simulation</Tag>
        <h3 className="mt-4 text-h3 font-semibold text-fg">
          {/* The name plus the visible cue, so "click Open the simulation" works with voice control. */}
          <Link href={demoHref(demo)} className="hm-card-link" aria-label={`${demo.name}: ${CUE}`}>
            {demo.name}
          </Link>
        </h3>
        <p className="mt-3 text-fg-muted">{demo.line}</p>
        <p className="label mt-4 text-fg-subtle">
          {tier.name} package · from {tier.priceLabel}
        </p>
        <p aria-hidden="true" className="hm-cue mt-5">
          {CUE}
          <ArrowRight strokeWidth={1.75} />
        </p>
      </div>
    </article>
  );
}

/**
 * Live demos (night): three whole websites a visitor can use, one built to
 * each package. Dashed frames, as for anything that is not a client's site.
 */
export function DemosSection() {
  return (
    <Section tone="night" id="demos" labelledBy="demos-title">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="max-w-[42rem]">
          <Eyebrow>Live demos</Eyebrow>
          <Heading id="demos-title" className="mt-4">
            Three sites you can use right now.
          </Heading>
          <Lede className="mt-5">
            Each one is a whole website, built to one of my packages. Be the customer, then switch to the owner&rsquo;s
            side and watch what you just did arrive.
          </Lede>
        </div>
        <LinkButton href="/demos" variant="ghost" arrow>
          All live demos
        </LinkButton>
      </div>

      <ul role="list" className="hd-grid mt-stack">
        {demos.map((demo) => (
          <li key={demo.slug}>
            <DemoCard demo={demo} />
          </li>
        ))}
      </ul>

      <p className="hm-note mt-8">
        <KindGlyph kind="concept" className="mt-[0.4em] shrink-0 text-lit" />
        <span>
          The three businesses are made up; the websites work, on both sides. Your free mockup is something else: your
          own homepage, shown before you sign anything.
        </span>
      </p>
    </Section>
  );
}
