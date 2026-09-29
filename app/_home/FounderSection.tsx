import Image from "next/image";
import portrait from "@/public/img/beni-portrait-1.jpg";
import { claims, owner, site } from "@/content/site";
import { meta } from "@/content/meta";
import { DirectLine, Heading, Label, Lit, Section, TextLink } from "@/components/ui";

// concept-A §5.7. Insurance, experience and reply time are owner-stated claims.
const FACTS: { term: string; detail: string }[] = [
  { term: "Company", detail: claims.llc.text },
  { term: "Insurance", detail: claims.insured.text },
  { term: "Experience", detail: claims.yearsCoding.text },
  { term: "Reply time", detail: claims.reply24h.text },
];

/**
 * Founder (dusk), concept-A §5.7: the sunset portrait, used at dusk where it
 * belongs. Lazy; it fades up from 0.35 as it enters (media only).
 *
 * The day → dusk handoff (review V11): the section opens on a warm horizon
 * line and a faint afterglow above the portrait, over a sky that is a step
 * lighter at the top (.hf-dusk in home.css). Still, like every surface.
 * This is the page's one lit heading after the H1 (components/README.md §2).
 */
export function FounderSection() {
  return (
    <Section tone="dusk" id="founder" labelledBy="founder-title" className="hf-dusk">
      <div className="grid gap-x-6 gap-y-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5" data-reveal="media">
          <Image
            src={portrait}
            alt={`${owner.name} in a dark suit by the water at sunset.`}
            sizes="(min-width: 1280px) 490px, (min-width: 1024px) 38vw, (min-width: 640px) 28rem, calc(100vw - 32px)"
            quality={80}
            placeholder="blur"
            className="aspect-[4/5] w-full max-w-md rounded-media object-cover object-[50%_28%] lg:max-w-none"
          />
        </div>

        <div className="lg:col-span-6 lg:col-start-7" data-reveal="">
          <Label>Who you&rsquo;ll work with</Label>
          <Heading id="founder-title" className="mt-3">
            Hi, I&rsquo;m <Lit>{owner.firstName}.</Lit>
          </Heading>
          <div className="mt-6 flex flex-col gap-4 text-body-l text-fg-muted measure">
            <p>
              I grew up here on the shoreline, and in {meta.foundingYear} I started {site.name} to build the kind of
              websites local businesses deserve: fast, easy to find and easy to run. When you hire the studio, you get
              me. I design it, build it and answer the phone. No account managers, no hand-offs.
            </p>
            <p>I work in Next.js, React, TypeScript and Tailwind, with modern AI assistants.</p>
          </div>

          <dl className="hf-facts mt-8">
            {FACTS.map((f) => (
              <div key={f.term}>
                <dt className="label text-fg-subtle">{f.term}</dt>
                <dd className="mt-1.5 text-small text-fg">{f.detail}</dd>
              </div>
            ))}
          </dl>

          <DirectLine layout="inline" className="mt-7" />

          <p className="mt-4">
            <TextLink href="/about" arrow className="inline-flex min-h-11 items-center font-semibold">
              More about me
            </TextLink>
          </p>
        </div>
      </div>
    </Section>
  );
}
