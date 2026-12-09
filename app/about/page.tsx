import Image from "next/image";
import portrait from "@/public/img/beni-portrait-2.jpg";
import { claims, owner, serviceArea, site } from "@/content/site";
import { callInvite } from "@/content/process";
import { meta } from "@/content/meta";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, person, profilePage } from "@/lib/schema";
import { FilePen, MapPin, PanelsTopLeft, ShieldCheck, UserRound, Zap, type LucideIcon } from "@/components/ui/icons";
import { SectionNav } from "@/components/ui/SectionNav";
import {
  CtaBand,
  DirectLine,
  Eyebrow,
  JsonLd,
  Lit,
  ManualSection,
  TextLink,
  listNumber,
  toneClass,
} from "@/components/ui";
import { PLEDGES } from "./_pledges";
import "./about.css";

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

/** The answer to "why hire someone my age?", one proof per panel. */
const PROOFS: { icon: LucideIcon; text: string }[] = [
  {
    icon: ShieldCheck,
    text: `The studio is a registered ${site.state} LLC, established in ${meta.foundingYear}, with liability insurance.`,
  },
  { icon: FilePen, text: "Every project is a signed, fixed-fee contract." },
  {
    icon: PanelsTopLeft,
    text: "And before you sign anything, you’ll see a real mockup of your homepage, so you decide with the work in front of you.",
  },
];

const inPerson = `in person along ${serviceArea.inPerson}`;
// Pairs fill both columns from 640px up; the one long fact spans the row,
// so no row ends in a half-empty cell.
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
      {/* The page header with the portrait beside it: PageHeader has no media
          slot, so this is the same band (night, ambient light, horizon and
          beacon) built from its classes, in two columns from 1024px. */}
      <header className={`page-header ${toneClass("abyss")}`}>
        <div className="ambient" aria-hidden="true" />
        <div className="container-site relative">
          <div className="page-header-inner ab-hero">
            <div>
              <Eyebrow className="mb-5">About</Eyebrow>
              <h1 id="page-title" className="max-w-[14em] text-display-l font-semibold text-fg">
                I build websites for <Lit size="display">the place I grew up.</Lit>
              </h1>
              <p className="lede mt-6">
                {site.name} is a one-person web studio in {site.town}, {site.state}. I&rsquo;m {owner.name}, I&rsquo;m{" "}
                {owner.age}, and I design and build every site myself.
              </p>
              <ul role="list" className="ab-meta mt-8">
                <li>
                  <MapPin aria-hidden="true" strokeWidth={1.75} />
                  {`${site.town}, ${site.stateAbbr}`}
                </li>
                <li>
                  <ShieldCheck aria-hidden="true" strokeWidth={1.75} />
                  {claims.llc.text}
                </li>
              </ul>
            </div>
            <figure className="ab-portrait">
              {/* The LCP element on desktop (it outweighs the H1 beside it), so
                  it loads eagerly with fetchPriority="high". sizes = the
                  rendered width: 5 of 12 columns less the gap at lg, the 24rem
                  cap below that, the screen minus the gutters on a phone. */}
              <Image
                src={portrait}
                alt={`${owner.name} by the water on a clear evening, in a white shirt, dark vest and tie.`}
                sizes="(min-width: 1280px) 460px, (min-width: 1024px) 36vw, (min-width: 432px) 384px, calc(100vw - 32px)"
                quality={70}
                placeholder="blur"
                loading="eager"
                fetchPriority="high"
                className="aspect-[4/5] w-full object-cover object-[50%_25%]"
              />
              <figcaption>{`${owner.name}, ${owner.role.toLowerCase()} of ${site.name}`}</figcaption>
            </figure>
          </div>
          <div className="page-header-horizon" aria-hidden="true">
            <span className="page-header-rule" />
            <span className="page-header-beacon" />
          </div>
        </div>
      </header>
      <SectionNav
        items={[
          { id: "why", label: "Why my age" },
          { id: "how-i-work", label: "How I work" },
          { id: "pledges", label: "Pledges" },
          { id: "the-place", label: "The place" },
          { id: "facts", label: "Facts" },
        ]}
      />

      {/* ------------------------------------------------- why my age */}
      <ManualSection id="why" first label="The first question" title="Why hire someone my age?">
        <div className="flex flex-col gap-5 text-body-l text-fg-muted measure">
          <p className="ab-answer text-fg">
            It&rsquo;s usually the first question, so here&rsquo;s my answer:{" "}
            <strong className="font-semibold">judge the work, not the birthday.</strong>
          </p>
          <p>I&rsquo;ve been writing code for {yearsCodingWords()} years and counting.</p>
        </div>
        <ul role="list" className="ab-proofs panel mt-8">
          {PROOFS.map(({ icon: Icon, text }) => (
            <li key={text}>
              <span className="icon-tile">
                <Icon aria-hidden="true" strokeWidth={1.75} />
              </span>
              <p className="text-fg">{text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8">
          <TextLink href="/work" arrow>
            See the work
          </TextLink>
        </p>
      </ManualSection>

      {/* -------------------------------------------------- how I work */}
      <ManualSection id="how-i-work" label="Working together" title="How I work.">
        <ul role="list" className="ab-cards">
          <li className="panel">
            <span className="icon-tile self-start">
              <UserRound aria-hidden="true" strokeWidth={1.75} />
            </span>
            <p className="text-body-l text-fg-muted">
              <strong className="font-semibold text-fg">Directly.</strong>{" "}
              There’s no account manager between us: the person you talk to is the person building your site.
            </p>
          </li>
          <li className="panel">
            <span className="icon-tile self-start">
              <Zap aria-hidden="true" strokeWidth={1.75} />
            </span>
            <p className="text-body-l text-fg-muted">
              <strong className="font-semibold text-fg">With modern tools.</strong>{" "}
              I work in Next.js, React, TypeScript and Tailwind with modern AI assistants, which is how one person can
              move quickly without cutting corners.
            </p>
          </li>
        </ul>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          <TextLink href="/process" arrow>
            How a project works
          </TextLink>
          <TextLink href="/process#ai-native" arrow>
            What AI-native means for you
          </TextLink>
        </p>
      </ManualSection>

      {/* ---------------------------------------------------- pledges */}
      <ManualSection
        id="pledges"
        label="Pledges"
        title={
          <>
            What I <Lit>won&rsquo;t</Lit> do.
          </>
        }
      >
        <ol role="list" className="ab-pledges">
          {PLEDGES.map((pledge, i) => (
            <li key={pledge.lead} className="panel">
              <span aria-hidden="true" className="ab-pledge-num">
                {listNumber(i)}
              </span>
              <p className="pt-1.5 text-body-l text-fg-muted">
                <strong className="font-semibold text-fg">{pledge.lead}</strong>{" "}{pledge.rest}
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-8">
          <TextLink href="/colophon#honesty" arrow>
            The rules this site is built to
          </TextLink>
        </p>
      </ManualSection>

      {/* ---------------------------------------------------- the place */}
      {/* Names the town in a heading (the only other one is the H1's "the
          place I grew up"), without stuffing: the section is about it. */}
      <ManualSection id="the-place" label="Where I’m based" title={`The place: ${site.town}.`}>
        <p className="text-body-l text-fg-muted measure">
          {site.town}{" "}sits where the Connecticut River meets Long Island Sound. It’s where I grew up and where
          the studio is based.
        </p>
        <div className="panel mt-8 p-6 sm:p-8">
          <h3 className="text-h4 font-semibold text-fg">Towns I serve in person.</h3>
          <ul role="list" aria-label="Towns served in person" className="ab-towns mt-5">
            {serviceArea.towns.map((town) => (
              <li key={town}>
                <MapPin aria-hidden="true" strokeWidth={1.75} />
                {town}
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <TextLink href="/web-design-old-saybrook-ct" arrow>
              {`Web design in ${site.town}: costs, questions to ask, answers`}
            </TextLink>
          </p>
        </div>
      </ManualSection>

      {/* ------------------------------------------------------ facts */}
      <ManualSection id="facts" last label="Facts" title="At a glance.">
        <div className="ab-facts panel">
          <dl>
            {FACTS.map((fact) => (
              <div key={fact.term} data-wide={fact.wide ? "" : undefined}>
                <dt className="label text-fg-subtle">{fact.term}</dt>
                <dd className="mt-1.5 text-fg">{fact.detail}</dd>
              </div>
            ))}
            <div data-wide="">
              <dt className="label text-fg-subtle">Direct line</dt>
              <dd className="mt-1">
                <DirectLine layout="inline" />
              </dd>
            </div>
          </dl>
        </div>
      </ManualSection>

      <CtaBand
        title="See what I’d build for you."
        sub={callInvite}
        primary={{ href: "/contact", label: "Get a free homepage mockup" }}
        secondary={{ href: "/work", label: "See my work" }}
      />

      {/* After the header, so the header stays <main>'s first child and slides
          up under the floating site bar (globals.css, .page-header). */}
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
    </>
  );
}
