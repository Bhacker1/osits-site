import Image from "next/image";
import portrait from "@/public/img/beni-portrait-2.jpg";
import { claims, owner, serviceArea, site } from "@/content/site";
import { callInvite } from "@/content/process";
import { meta } from "@/content/meta";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, person, profilePage } from "@/lib/schema";
import { CtaBand, DirectLine, JsonLd, Label, Lit, TextLink, cx, listNumber } from "@/components/ui";
import { ManualSection } from "../process/_components/ManualSection";
import { PLEDGES } from "./_pledges";

const PATH = "/about";
const TITLE = `About ${owner.name}, ${owner.role.toLowerCase()}`;
// concept-A §4.4
const DESCRIPTION = `${site.name} is a registered ${site.state} LLC run by ${owner.name}, ${owner.age}, who grew up on the shoreline. You work with him directly.`;

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, ogImage: null, ogType: "profile" });

/**
 * "5+ years writing code" (owner-stated, content/site.ts) → 5, for the
 * sentence in "Why hire someone my age?". Fails the build rather than guess
 * if the claim's wording changes.
 */
function yearsCodingWords(): string {
  const n = Number(/^(\d+)\+ years/.exec(claims.yearsCoding.text)?.[1]);
  if (!Number.isInteger(n)) throw new Error(`content/site.ts: can't read a year count from "${claims.yearsCoding.text}"`);
  const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  return words[n] ?? String(n);
}

const inPerson = `in person along ${serviceArea.inPerson}`;
// Pairs fill both columns from 640px up; the one long fact spans the row,
// so no row ends in a half-empty cell with a half-width rule.
const FACTS: { term: string; detail: string; wide?: boolean }[] = [
  { term: "Legal name", detail: site.legalName },
  { term: "Company", detail: claims.llc.text },
  { term: "Insurance", detail: claims.insured.text },
  { term: "Experience", detail: claims.yearsCoding.text },
  { term: "Based in", detail: `${site.town}, ${site.stateAbbr} ${site.postalCode}` },
  { term: "Reply time", detail: claims.reply24h.text },
  {
    term: "Works with clients",
    detail: serviceArea.remote
      ? `${inPerson[0]!.toUpperCase()}${inPerson.slice(1)}; remote projects welcome`
      : inPerson,
    wide: true,
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={graph(
          profilePage({ path: PATH, name: `About ${owner.name}`, description: DESCRIPTION }),
          // The ProfilePage's mainEntity, in the same script so it resolves
          // for validators that don't join JSON-LD blocks (same @id as the
          // layout's node, so the two merge).
          person(),
          breadcrumbList([{ name: "About", path: PATH }]),
        )}
      />

      {/* Split hero: PageHeader has no media slot, so this reuses its horizon
          classes around a two-column grid. */}
      <header className="page-header day tone-day">
        <div className="container-site relative">
          <div className="grid gap-y-8 pb-[clamp(2.5rem,2rem+2.2222vw,4rem)] pt-[clamp(1.5rem,0.5rem+4.4444vw,5rem)] lg:grid-cols-12 lg:items-center lg:gap-x-6 lg:pt-[clamp(3rem,2.3333rem+2.963vw,5rem)]">
            <div className="lg:col-span-6 lg:row-start-1">
              <Label className="mb-4">About</Label>
              <h1 id="page-title" className="max-w-[14em] text-display-l font-semibold text-fg">
                I build websites for <Lit size="display">the place I grew up.</Lit>
              </h1>
              <p className="lede mt-5">
                {site.name} is a one-person web studio in {site.town}, {site.state}. I&rsquo;m {owner.name}, I&rsquo;m{" "}
                {owner.age}, and I design and build every site myself.
              </p>
            </div>
            <div className="order-first lg:order-none lg:col-span-5 lg:col-start-8 lg:row-start-1">
              <div className="relative aspect-[4/5] w-full max-w-[48svh] overflow-hidden rounded-media bg-surface-raised lg:max-w-none">
                {/* The LCP element at every width (it sits above the H1 on a
                    phone, and outweighs the H1 beside it on desktop), so it
                    keeps fetchPriority="high". sizes = the rendered width:
                    5 of 12 columns at lg, the 48svh cap from sm, and the
                    screen minus the 16px gutters on a phone. */}
                <Image
                  src={portrait}
                  alt={`${owner.name} by the water on a clear evening, in a white shirt, dark vest and tie.`}
                  fill
                  sizes="(min-width: 1280px) 486px, (min-width: 1024px) 38vw, (min-width: 640px) 480px, calc(100vw - 32px)"
                  quality={70}
                  placeholder="blur"
                  loading="eager"
                  fetchPriority="high"
                  className="object-cover object-[50%_25%]"
                />
              </div>
            </div>
          </div>
          <div className="page-header-horizon" aria-hidden="true">
            <span className="page-header-rule" />
            <span className="page-header-beacon" />
          </div>
        </div>
      </header>

      {/* ------------------------------------------------- why my age */}
      <ManualSection id="why" first title="Why hire someone my age?">
        <div className="flex flex-col gap-5 text-body-l text-fg-muted measure">
          <p>
            It&rsquo;s usually the first question, so here&rsquo;s my answer:{" "}
            <strong className="font-semibold text-fg">judge the work, not the birthday.</strong>{" "}
            I&rsquo;ve been writing code for {yearsCodingWords()} years and counting. The studio is a registered{" "}
            {site.state} LLC, established in {meta.foundingYear}, with liability insurance. Every project is a signed,
            fixed-fee contract.
          </p>
          <p>
            And before you sign anything, you&rsquo;ll see a real mockup of your homepage, so you decide with the work
            in front of you.
          </p>
          <p>
            <TextLink href="/work" arrow>
              See the work
            </TextLink>
          </p>
        </div>
      </ManualSection>

      {/* -------------------------------------------------- how I work */}
      <ManualSection id="how-i-work" title="How I work.">
        <div className="flex flex-col gap-5 text-body-l text-fg-muted measure">
          <p>
            <strong className="font-semibold text-fg">Directly.</strong>{" "}
            There’s no account manager between us: the person you talk to is the person building your site.
          </p>
          <p>
            I work in Next.js, React, TypeScript and Tailwind with modern AI assistants, which is how one person can
            move quickly without cutting corners.
          </p>
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <TextLink href="/process" arrow>
              How a project works
            </TextLink>
            <TextLink href="/process#ai-native" arrow>
              What AI-native means for you
            </TextLink>
          </p>
        </div>
      </ManualSection>

      {/* ---------------------------------------------------- pledges */}
      <ManualSection
        id="pledges"
        title={
          <>
            What I <Lit>won&rsquo;t</Lit> do.
          </>
        }
      >
        <ol role="list">
          {PLEDGES.map((pledge, i) => (
            <li
              key={pledge.lead}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-2 border-b border-hairline py-6 first:pt-0 last:border-b-0 last:pb-0"
            >
              <span aria-hidden="true" className="list-num">
                {listNumber(i)}
              </span>
              <p className="text-body-l text-fg-muted">
                <strong className="font-semibold text-fg">{pledge.lead}</strong>{" "}{pledge.rest}
              </p>
            </li>
          ))}
        </ol>
      </ManualSection>

      {/* ---------------------------------------------------- the place */}
      {/* Names the town in a heading (the only other one is the H1's "the
          place I grew up"), without stuffing: the section is about it. */}
      <ManualSection id="the-place" title={`The place: ${site.town}.`}>
        {/* The shoreline photo that sat here came off on 2026-09-29: its
            license couldn't be confirmed (see app/_home/Daybreak.tsx). */}
        <p className="text-body-l text-fg-muted measure">
          {/* Where I meet clients is under "At a glance", so it isn't repeated here. */}
          {site.town}{" "}sits where the Connecticut River meets Long Island Sound. It’s where I grew up and where
          the studio is based.
        </p>
      </ManualSection>

      {/* ------------------------------------------------------ facts */}
      <ManualSection id="facts" last label="Facts" title="At a glance.">
        <dl className="grid border-t border-hairline sm:grid-cols-2 sm:gap-x-10">
          {FACTS.map((fact) => (
            <div key={fact.term} className={cx("border-b border-hairline py-4", fact.wide && "sm:col-span-2")}>
              <dt className="label text-fg-muted">{fact.term}</dt>
              <dd className="mt-1.5 text-fg">{fact.detail}</dd>
            </div>
          ))}
          <div className="border-b border-hairline py-4 sm:col-span-2">
            <dt className="label text-fg-muted">Direct line</dt>
            <dd className="mt-1">
              <DirectLine layout="inline" />
            </dd>
          </div>
        </dl>
      </ManualSection>

      <CtaBand
        title="See what I’d build for you."
        sub={callInvite}
        primary={{ href: "/contact", label: "Get a free homepage mockup" }}
        secondary={{ href: "/work", label: "See my work" }}
      />
    </>
  );
}
