import type { ReactNode } from "react";
import {
  Check,
  Clock,
  Gauge,
  KeyRound,
  LifeBuoy,
  MapPin,
  PanelsTopLeft,
  Search,
  SquarePen,
  type LucideIcon,
} from "@/components/ui/icons";
import { aiNative, buildFirst, callInvite, handover, handoverIntro, promises, steps, supportDetail } from "@/content/process";
import { emergency, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage } from "@/lib/schema";
import { SectionNav } from "@/components/ui/SectionNav";
import {
  CtaBand,
  Eyebrow,
  Heading,
  JsonLd,
  LinkButton,
  Lit,
  ManualSection,
  PageHeader,
  Section,
  TextLink,
} from "@/components/ui";
import { CourseLine } from "./_components/CourseLine";
import { SectionHead } from "./_components/SectionHead";

const PATH = "/process";
const TITLE = "How a website project works";
const firstCall = steps[0].title.replace(/\.$/, "");
// concept-A §4.4
const DESCRIPTION = `${firstCall}, a real homepage mockup before you sign, a fixed-fee proposal, then build, launch and handover. What AI-native means for you.`;

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"] as const;
const promiseCount = NUMBER_WORDS[promises.length] ?? String(promises.length);

type PromiseRow = (typeof promises)[number];

/** One icon per promise; a promise added to content/process.ts without one gets the check mark. */
const PROMISE_ICON: Record<string, LucideIcon> = {
  "Fast on a phone": Gauge,
  "Easy to find": MapPin,
  "Easy to update": SquarePen,
  "Yours to keep": KeyRound,
};

/** Links the phrase the check sentence already names (e.g. "PageSpeed Insights"). */
function CheckText({ p }: { p: PromiseRow }) {
  const link = "link" in p ? p.link : undefined;
  if (!link) return <>{p.howToCheck}</>;
  const at = p.howToCheck.indexOf(link.label);
  const anchor: ReactNode = (
    <TextLink href={link.href} standalone={false}>
      {link.label}
    </TextLink>
  );
  if (at === -1) {
    return (
      <>
        {p.howToCheck} {anchor}
      </>
    );
  }
  return (
    <>
      {p.howToCheck.slice(0, at)}
      {anchor}
      {p.howToCheck.slice(at + link.label.length)}
    </>
  );
}

export default function ProcessPage() {
  const callback = emergency.callbackMinutes;
  return (
    <>
      <PageHeader
        label="How it works"
        title={
          <>
            How a website project <Lit size="display">works.</Lit>
          </>
        }
        lede="From the first call to the day you get the keys, here’s every step."
      />
      <SectionNav
        items={[
          { id: "steps", label: "The steps" },
          { id: "promises", label: "Promises" },
          { id: "ai-native", label: "AI-native" },
          { id: "build-first", label: "Building first" },
          { id: "handover", label: "Handover" },
          { id: "support", label: "After launch" },
        ]}
      />

      {/* ---------------------------------------------------------- steps */}
      <Section tone="day" id="steps" labelledBy="steps-title">
        <SectionHead
          eyebrow="The steps"
          titleId="steps-title"
          title={`${NUMBER_WORDS[steps.length] ?? steps.length} steps, no surprises.`}
          lede="Every project runs the same way, whichever package you choose. Here’s what happens at each step, what you get from it, and what I’ll need from you."
          action={
            <LinkButton href="/pricing" variant="ghost" arrow>
              See pricing
            </LinkButton>
          }
        />
        <div className="mt-stack">
          <CourseLine />
        </div>
      </Section>

      {/* ------------------------------------------------------- promises */}
      <Section tone="night" id="promises" labelledBy="promises-title" className="relative isolate">
        <div className="ambient" aria-hidden="true" />
        <SectionHead
          eyebrow="What you get"
          titleId="promises-title"
          title={
            <>
              {promiseCount} promises <Lit>you can check.</Lit>
            </>
          }
          lede="Every web studio says “fast” and “easy to find.” Here’s what I actually do, and how to check it without taking my word for it."
          action={
            <LinkButton href="/colophon" variant="ghost" arrow>
              How this site is built
            </LinkButton>
          }
        />
        <ul role="list" aria-labelledby="promises-title" className="pc-promises mt-stack">
          {promises.map((p) => {
            const Icon = PROMISE_ICON[p.promise] ?? Check;
            return (
              <li key={p.promise} className="pc-promise panel">
                <span className="icon-tile self-start">
                  <Icon aria-hidden="true" strokeWidth={1.75} />
                </span>
                <h3 className="mt-5 text-h4 font-semibold text-fg">{p.promise}</h3>
                <p className="mt-2 text-fg-muted">{p.whatIDo}</p>
                <div className="pc-check">
                  <Search aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0 text-link" />
                  <p className="text-small text-fg">
                    <span className="label block text-fg-subtle">How you can check</span>
                    <span className="mt-1 block">
                      <CheckText p={p} />
                    </span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* ------------------------------------------------------ AI-native */}
      {/* `first`: it follows a night band, so no hairline above it. */}
      <ManualSection id="ai-native" first label="AI-native" title="What “AI-native” means for you.">
        <p className="text-body-l text-fg measure">{aiNative.intro}</p>
        <ul role="list" className="mt-6 flex flex-col gap-4 measure">
          {aiNative.benefits.map((b) => (
            <li key={b} className="flex gap-3.5">
              <Check aria-hidden="true" strokeWidth={1.75} className="mt-1 size-5 shrink-0 text-link" />
              <span className="text-fg">{b}</span>
            </li>
          ))}
        </ul>

        <div className="pc-sides mt-10">
          {/* Plain divs: the h3s structure these, and they aren't page-level regions. */}
          <div className="pc-side panel panel-flat">
            <h3 className="text-h4 font-semibold text-fg-muted">What AI does</h3>
            <ul role="list" className="pc-side-list mt-4 text-fg-muted">
              {aiNative.aiDoes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="pc-side panel panel-lit">
            <h3 className="text-h4 font-semibold text-fg">What I do</h3>
            <ul role="list" className="pc-side-list mt-4 text-fg" data-mine="">
              {aiNative.iDo.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </ManualSection>

      {/* ---------------------------------------------------- build first */}
      <ManualSection id="build-first" label="Building first" title={buildFirst.title}>
        <div className="panel flex flex-col gap-5 p-6 sm:flex-row sm:p-8">
          <span className="icon-tile self-start">
            <PanelsTopLeft aria-hidden="true" strokeWidth={1.75} />
          </span>
          <p className="text-body-l text-fg-muted">{buildFirst.body}</p>
        </div>
      </ManualSection>

      {/* ------------------------------------------------------- handover */}
      <ManualSection id="handover" label="Handover" title="What you get at handover.">
        <p className="text-body-l text-fg-muted measure">{handoverIntro}</p>
        <ul role="list" aria-label="Handover checklist" className="pc-keys mt-8">
          {handover.map((item) => (
            <li key={item} className="panel panel-flat">
              <span className="icon-tile">
                <KeyRound aria-hidden="true" strokeWidth={1.75} />
              </span>
              <span className="font-medium text-fg">{item}</span>
            </li>
          ))}
        </ul>
      </ManualSection>

      {/* -------------------------------------------- support + emergency */}
      {/* Closes the day surface (the CTA band follows), so a full bottom pad. */}
      <Section tone="day" as="div" rhythm="none" className="pb-section">
        <div className="pc-after border-t border-hairline pt-section-tight">
          <section id="support" aria-labelledby="support-title" className="panel">
            <span className="icon-tile self-start">
              <Clock aria-hidden="true" strokeWidth={1.75} />
            </span>
            <Eyebrow className="mt-6">Support</Eyebrow>
            <Heading id="support-title" size="h3" className="mt-3">
              After launch.
            </Heading>
            {/* The heading already says "After launch", so the line starts at the periods. */}
            <p className="mt-4 text-fg-muted measure">{supportDetail}</p>
            <p className="mt-auto pt-6">
              <TextLink href="/pricing#after-launch" arrow>
                Ongoing costs, line by line
              </TextLink>
            </p>
          </section>

          <section id="emergency" aria-labelledby="emergency-title" className="pc-emergency panel">
            <span className="icon-tile self-start" data-tone="stop">
              <LifeBuoy aria-hidden="true" strokeWidth={1.75} />
            </span>
            <Eyebrow className="mt-6">Website emergency</Eyebrow>
            <Heading id="emergency-title" size="h3" className="mt-3">
              If something breaks.
            </Heading>
            <p className="mt-4 text-fg-muted">
              The emergency line pages my phone{emergency.anyHour ? ", whatever the hour" : ""}. It’s for real
              outages:
            </p>
            <ul role="list" className="pc-situations mt-3 text-fg">
              {emergency.situations.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            {callback ? (
              <p className="mt-4 text-small text-fg-muted">
                If I haven’t called you back within {callback} minutes, call{" "}
                <a href={`tel:${site.phone.tel}`} className="link whitespace-nowrap tabular-nums">
                  {site.phone.display}
                </a>
                .
              </p>
            ) : null}
            <div className="mt-auto pt-6">
              <LinkButton href="/emergency" variant="port" size="lg" icon={<LifeBuoy strokeWidth={1.75} />}>
                Use the emergency line
              </LinkButton>
            </div>
          </section>
        </div>
      </Section>

      <CtaBand
        title="Start with step one."
        sub={callInvite}
        primary={{ href: "/contact", label: "Get a free homepage mockup" }}
        secondary={{ href: "/pricing", label: "See pricing" }}
      />

      {/* After the header, so the header stays <main>'s first child and slides
          up under the floating site bar (globals.css, .page-header). */}
      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION }),
          breadcrumbList([{ name: "How it works", path: PATH }]),
        )}
      />
    </>
  );
}
