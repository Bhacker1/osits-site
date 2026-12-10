import { demoHref, demoTier, demoTown, demos, type Demo } from "@/content/demos";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage } from "@/lib/schema";
import { CtaBand, Eyebrow, JsonLd, LinkButton, Lit, PageHeader, Section, Tag, TextLink, cx, formatCaptured } from "@/components/ui";
import { Check } from "@/components/ui/icons";
import { DemoShot } from "@/components/demos/DemoShot";
import { DEMO_SHOTS_CAPTURED_ON, demoShots } from "@/components/demos/shots";
import "./demos.css";

const PATH = "/demos";
const TITLE = "Live demos: three working websites to try";
const DESCRIPTION =
  "Three complete websites for made-up businesses, one built to each package. Use each as a customer, then switch to the owner’s side and see what arrived.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const STEPS = [
  { title: "Be the customer", text: "Order, book or ask for a price, the way a customer would." },
  { title: "Switch to the owner", text: "The dock at the bottom flips sides. What you just did is waiting there." },
  { title: "Put your name on it", text: "Type your business name and pick a color to see it as yours." },
] as const;

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="label text-fg-subtle">{title}</h3>
      <ul role="list" className="dm-list mt-3">
        {items.map((item) => (
          <li key={item}>
            <Check aria-hidden="true" strokeWidth={2} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DemoPanel({ demo, flip }: { demo: Demo; flip: boolean }) {
  const tier = demoTier(demo);
  const shots = demoShots[demo.slug];
  const titleId = `demo-${demo.slug}`;
  return (
    <article className={cx("dm-demo panel", flip && "dm-demo-flip")} aria-labelledby={titleId}>
      {shots ? (
        <figure className="dm-media">
          <DemoShot
            image={shots.home}
            alt={shots.homeAlt}
            sizes="(min-width: 1264px) 640px, (min-width: 1024px) calc(55vw - 80px), calc(100vw - 74px)"
          />
          <div className="dm-inset">
            <DemoShot
              image={shots.owner}
              alt={shots.ownerAlt}
              label="Owner’s side"
              quality={70}
              sizes="(min-width: 1264px) 300px, (min-width: 640px) 26vw, 44vw"
            />
          </div>
          <figcaption className="dm-caption">
            The customer side, with the owner&rsquo;s side over its corner.{" "}
            <span className="whitespace-nowrap">
              Captured <time dateTime={DEMO_SHOTS_CAPTURED_ON}>{formatCaptured(DEMO_SHOTS_CAPTURED_ON)}</time>
            </span>
          </figcaption>
        </figure>
      ) : null}

      <div className="dm-text">
        <Tag kind="concept">Simulation</Tag>
        <h2 id={titleId} className="mt-4 text-h2 font-semibold text-fg">
          {demo.name}
        </h2>
        <p className="mt-3 text-body-l text-fg-muted">{demo.line}</p>
        <p className="dm-tier mt-5">
          <span className="label text-fg-subtle">Built to</span>
          <span className="text-fg">
            the {tier.name} package, from {tier.priceLabel}
          </span>
          <TextLink href="/pricing#packages">What that includes</TextLink>
        </p>
        <div className="dm-lists mt-7">
          <List title="As a customer" items={demo.customer} />
          <List title="As the owner" items={demo.owner} />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href={demoHref(demo)} variant="lamp" arrow>
            Open the simulation
          </LinkButton>
          <LinkButton href={demoHref(demo, "owner")} variant="ghost">
            Start on the owner&rsquo;s side
          </LinkButton>
        </div>
      </div>
    </article>
  );
}

export default function DemosPage() {
  return (
    <>
      <PageHeader
        label="Live demos"
        crumbs={[]}
        crumbName="Live demos"
        title={
          <>
            Three sites you can <Lit size="display">actually use.</Lit>
          </>
        }
        lede="Each one is a complete website for a business I made up, built to one of my three packages. Use it as a customer, then switch to the owner’s side and watch what you did arrive."
      >
        <ol role="list" className="dm-steps panel panel-flat">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="dm-step-num" aria-hidden="true">
                {i + 1}
              </span>
              <p>
                <strong className="block font-semibold text-fg">{step.title}</strong>
                <span className="text-small text-fg-muted">{step.text}</span>
              </p>
            </li>
          ))}
        </ol>
      </PageHeader>

      <Section tone="night" labelledBy="demos-list-title">
        <div className="max-w-[44rem]">
          <Eyebrow>The demos</Eyebrow>
          <h2 id="demos-list-title" className="mt-4 text-h2 font-semibold text-fg">
            One for each package.
          </h2>
          <p className="lede mt-5">
            So you can see what the money buys: a small plain site, a site the owner edits and takes bookings on, and
            a full online store.
          </p>
        </div>
        <div className="dm-demos mt-stack">
          {demos.map((demo, i) => (
            <DemoPanel key={demo.slug} demo={demo} flip={i % 2 === 1} />
          ))}
        </div>
        <p className="dm-fineprint mt-10">
          The three businesses, their people and their town ({demoTown}) are invented, and nothing you type in a demo
          leaves your browser tab. The websites themselves are real: every page, form and checkout step works. None of
          this is client work;{" "}
          <TextLink href="/work">that is on the Work page</TextLink>.
        </p>
      </Section>

      <CtaBand
        title="Want one with your name on it for real?"
        sub="Start with a free call. You’ll see a real mockup of your own homepage before you sign."
        primary={{ href: "/contact", label: "Start a project" }}
        secondary={{ href: "/pricing", label: "See pricing" }}
      />

      <JsonLd
        data={graph(
          webPage({ path: PATH, name: "Live demos", description: DESCRIPTION }),
          breadcrumbList([{ name: "Live demos", path: PATH }]),
        )}
      />
    </>
  );
}
