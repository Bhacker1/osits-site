import Image from "next/image";
import portrait from "@/public/img/beni-portrait-1.jpg";
import { meta } from "@/content/meta";
import { claims, owner, serviceArea, site } from "@/content/site";
import { DirectLine, Eyebrow, Heading, Lit, Section, TextLink } from "@/components/ui";

// concept-A §5.7. Insurance, experience and reply time are owner-stated claims.
const FACTS: { term: string; detail: string }[] = [
  { term: "Company", detail: claims.llc.text },
  { term: "Insurance", detail: claims.insured.text },
  { term: "Experience", detail: claims.yearsCoding.text },
  { term: "Reply time", detail: claims.reply24h.text },
];

/**
 * Founder (dusk): the sunset portrait, used at dusk where it belongs, in a
 * glass frame with the place under it. Lazy; it fades up from 0.35 as it
 * enters (media only). The section opens on a warm horizon line and a faint
 * afterglow (.hf-dusk in home.css). Still, like every surface.
 * This is the page's one lit heading after the H1 (components/README.md §2).
 * It also says where the studio is, which used to be a band of its own.
 */
export function FounderSection() {
  return (
    <Section tone="dusk" id="founder" labelledBy="founder-title" className="hf-dusk">
      <div className="grid gap-x-6 gap-y-12 lg:grid-cols-12 lg:items-center">
        <figure className="hf-portrait lg:col-span-5" data-reveal="media">
          <Image
            src={portrait}
            alt={`${owner.name} in a dark suit by the water at sunset.`}
            sizes="(min-width: 1280px) 490px, (min-width: 1024px) 38vw, (min-width: 640px) 28rem, calc(100vw - 32px)"
            quality={80}
            placeholder="blur"
            className="aspect-[4/5] w-full object-cover object-[50%_28%]"
          />
          <figcaption>
            {`${site.town}, where the Connecticut River meets Long Island Sound.`}
          </figcaption>
        </figure>

        <div className="lg:col-span-6 lg:col-start-7" data-reveal="">
          <Eyebrow>Who you&rsquo;ll work with</Eyebrow>
          <Heading id="founder-title" className="mt-4">
            Hi, I&rsquo;m <Lit>{owner.firstName}.</Lit>
          </Heading>
          <div className="mt-6 flex flex-col gap-4 text-body-l text-fg-muted measure">
            <p>
              I grew up here on the shoreline, and in {meta.foundingYear} I started {site.name} to build the kind of
              websites local businesses deserve: fast, easy to find and easy to run. When you hire the studio, you get
              me. I design it, build it and answer the phone. No account managers, no hand-offs.
            </p>
            <p>
              I meet clients in person along {serviceArea.inPerson}
              {serviceArea.remote ? ", and remote projects are welcome" : ""}. I work in Next.js, React, TypeScript and
              Tailwind, with modern AI assistants.
            </p>
          </div>

          <dl className="hf-facts panel panel-flat mt-8">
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
