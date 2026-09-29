import { Check, LifeBuoy } from "@/components/ui/icons";
import { aiNative, buildFirst, callInvite, handover, handoverIntro, promises, steps, supportDetail } from "@/content/process";
import { emergency, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage } from "@/lib/schema";
import { CtaBand, Heading, JsonLd, Label, LinkButton, Lit, PageHeader, Section, TextLink } from "@/components/ui";
import { CourseLine } from "./_components/CourseLine";
import { ManualSection } from "./_components/ManualSection";

const PATH = "/process";
const TITLE = "How a website project works";
const firstCall = steps[0].title.replace(/\.$/, "");
// concept-A §4.4
const DESCRIPTION = `${firstCall}, a real homepage mockup before you sign, a fixed-fee proposal, then build, launch and handover. What AI-native means for you.`;

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"] as const;
const promiseCount = NUMBER_WORDS[promises.length] ?? String(promises.length);

const ON_THIS_PAGE = [
  { href: "#steps", label: "The steps" },
  { href: "#promises", label: "Promises" },
  { href: "#ai-native", label: "AI-native" },
  { href: "#build-first", label: "Building first" },
  { href: "#handover", label: "Handover" },
  { href: "#support", label: "Support" },
  { href: "#emergency", label: "Emergencies" },
] as const;

export default function ProcessPage() {
  const callback = emergency.callbackMinutes;
  return (
    <>
      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION }),
          breadcrumbList([{ name: "How it works", path: PATH }]),
        )}
      />

      <PageHeader
        tone="day"
        label="How it works"
        title={
          <>
            How a website project <Lit size="display">works.</Lit>
          </>
        }
        lede="From the first call to the day you get the keys, here’s every step."
      >
        <nav aria-labelledby="on-this-page">
          <p id="on-this-page" className="label text-fg-subtle">
            On this page
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-0.5">
            {ON_THIS_PAGE.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="link-quiet inline-flex min-h-8 items-center text-small text-fg-muted hover:text-fg"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      {/* ---------------------------------------------------------- steps */}
      <ManualSection
        id="steps"
        first
        layout="stack"
        label="The steps"
        title={`${NUMBER_WORDS[steps.length] ?? steps.length} steps, no surprises.`}
        intro="Every project runs the same way, whichever package you choose. Here’s what happens at each step, what you get from it, and what I’ll need from you."
      >
        <CourseLine />
      </ManualSection>

      {/* ------------------------------------------------------- promises */}
      <ManualSection
        id="promises"
        layout="stack"
        label="What you get"
        title={
          <>
            {promiseCount} promises <Lit>you can check.</Lit>
          </>
        }
        intro="Every web studio says “fast” and “easy to find.” Here’s what I actually do, and how to check it without taking my word for it."
      >
        <div
          aria-hidden="true"
          className="hidden gap-x-10 pb-4 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,4fr)]"
        >
          <span className="label text-fg-subtle">Promise</span>
          <span className="label text-fg-subtle">What I do</span>
          <span className="label text-fg-subtle lg:border-l lg:border-transparent lg:pl-10">How you can check</span>
        </div>
        <ul role="list">
          {promises.map((p) => (
            <li
              key={p.promise}
              className="grid gap-y-4 border-t border-hairline py-7 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,4fr)] lg:gap-x-10 lg:py-9"
            >
              <h3 className="text-h4 font-semibold text-fg">{p.promise}</h3>
              <div>
                <p className="label text-fg-muted lg:sr-only">What I do</p>
                <p className="mt-1.5 text-fg lg:mt-0">{p.whatIDo}</p>
              </div>
              <div className="lg:border-l lg:border-hairline lg:pl-10">
                <p className="label text-fg-muted lg:sr-only">How you can check</p>
                <p className="mt-1.5 text-fg-muted lg:mt-0">{p.howToCheck}</p>
                {"link" in p && p.link ? (
                  <p className="mt-3">
                    <TextLink href={p.link.href}>Open {p.link.label}</TextLink>
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </ManualSection>

      {/* ------------------------------------------------------ AI-native */}
      <ManualSection id="ai-native" label="AI-native" title="What “AI-native” means for you.">
        <p className="text-body-l text-fg measure">{aiNative.intro}</p>
        <ul role="list" className="mt-6 flex flex-col gap-4 measure">
          {aiNative.benefits.map((b) => (
            <li key={b} className="flex gap-3.5">
              <Check aria-hidden="true" strokeWidth={1.75} className="mt-1 size-5 shrink-0 text-link" />
              <span className="text-fg">{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 grid overflow-hidden rounded-card border border-hairline bg-surface shadow-card-day sm:grid-cols-2">
          {/* Plain divs: the h3s structure these, and they aren't page-level regions. */}
          <div className="p-6 sm:p-8">
            <h3 className="text-h4 font-semibold text-fg-muted">
              What AI does
            </h3>
            <ul role="list" className="mt-4 flex flex-col gap-3">
              {aiNative.aiDoes.map((item) => (
                <li key={item} className="flex gap-3 text-fg-muted">
                  <span aria-hidden="true" className="mt-[0.8em] h-px w-3 shrink-0 bg-edge" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-hairline bg-surface-raised/40 p-6 sm:border-l sm:border-t-0 sm:p-8">
            <h3 className="text-h4 font-semibold text-fg">
              What I do
            </h3>
            <ul role="list" className="mt-4 flex flex-col gap-3">
              {aiNative.iDo.map((item) => (
                <li key={item} className="flex gap-3 text-fg">
                  <span aria-hidden="true" className="mt-[0.8em] h-px w-3 shrink-0 bg-fg" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ManualSection>

      {/* ---------------------------------------------------- build first */}
      <ManualSection id="build-first" label="Building first" title={buildFirst.title}>
        <p className="text-body-l text-fg-muted measure">{buildFirst.body}</p>
      </ManualSection>

      {/* ------------------------------------------------------- handover */}
      <ManualSection id="handover" label="Handover" title="What you get at handover.">
        <p className="text-body-l text-fg-muted measure">{handoverIntro}</p>
        <ul
          role="list"
          aria-label="Handover checklist"
          className="mt-8 divide-y divide-hairline overflow-hidden rounded-card border border-hairline bg-surface shadow-card-day"
        >
          {handover.map((item) => (
            <li key={item} className="flex items-center gap-4 px-5 py-4 sm:px-6">
              <span
                aria-hidden="true"
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-[5px] border border-edge text-link"
              >
                <Check strokeWidth={2} className="size-4" />
              </span>
              <span className="text-fg">{item}</span>
            </li>
          ))}
        </ul>
      </ManualSection>

      {/* -------------------------------------------- support + emergency */}
      {/* Closes the day surface (the CTA band follows), so a full bottom pad. */}
      <Section tone="day" as="div" rhythm="none" className="pb-section">
        <div className="grid gap-6 border-t border-hairline pt-section-tight lg:grid-cols-2">
          <section
            id="support"
            aria-labelledby="support-title"
            className="flex flex-col rounded-card border border-hairline bg-surface p-6 shadow-card-day sm:p-8"
          >
            <Label>Support</Label>
            <Heading id="support-title" size="h3" className="mt-3">
              After launch.
            </Heading>
            {/* The H2 already says "After launch", so the line starts at the periods. */}
            <p className="mt-4 text-fg-muted measure">{supportDetail}</p>
            <p className="mt-auto pt-6">
              <TextLink href="/pricing#after-launch" arrow>
                Ongoing costs, line by line
              </TextLink>
            </p>
          </section>

          <section
            id="emergency"
            aria-labelledby="emergency-title"
            className="flex flex-col rounded-card border border-hairline border-t-2 border-t-port-deep bg-surface p-6 shadow-card-day sm:p-8"
          >
            <Label tone="stop" className="flex items-center gap-2">
              <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="size-4" />
              Website emergency
            </Label>
            <Heading id="emergency-title" size="h3" className="mt-3">
              If something breaks.
            </Heading>
            <p className="mt-4 text-fg-muted">
              The emergency line pages my phone{emergency.anyHour ? ", whatever the hour" : ""}. It’s for real
              outages:
            </p>
            <ul role="list" className="mt-3 flex flex-col gap-1.5">
              {emergency.situations.map((s) => (
                <li key={s} className="flex gap-3 text-fg">
                  <span aria-hidden="true" className="mt-[0.8em] h-px w-3 shrink-0 bg-stop" />
                  {s}
                </li>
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
    </>
  );
}
