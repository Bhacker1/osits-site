import type { ReactNode } from "react";
import { promises, steps, supportLine } from "@/content/process";
import { Eyebrow, Heading, Lede, LinkButton, Section, TextLink, listNumber } from "@/components/ui";
import { Search } from "@/components/ui/icons";

type PromiseRow = (typeof promises)[number];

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

/**
 * How it works (day): the five steps as a numbered course (a line runs
 * through the numbers; the text never moves), the support line, then the
 * four promises as cards, each ending in how you can check it yourself.
 * Pricing follows under a hairline, so this section ends pb-section-tight
 * (the space is split around the rule; components/README.md §2).
 */
export function HowItWorks() {
  return (
    <Section tone="day" id="how-it-works" labelledBy="how-title" rhythm="none" className="pt-section pb-section-tight">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="max-w-[44rem]">
          <Eyebrow>How it works</Eyebrow>
          <Heading id="how-title" className="mt-4">
            See your new homepage before you pay a cent.
          </Heading>
          <Lede className="mt-5">Every project runs the same way, whichever package you choose.</Lede>
        </div>
        <LinkButton href="/process" variant="ghost" arrow>
          The full process
        </LinkButton>
      </div>

      {/* role="list": Safari drops list semantics when list-style is none. */}
      <ol role="list" className="hw-course mt-stack">
        {steps.map((step, i) => (
          <li key={step.n} className="hw-step">
            <p className="hw-num" aria-hidden="true">
              {listNumber(i)}
            </p>
            <h3 className="text-h4 font-semibold text-fg">{step.title}</h3>
            <p className="mt-2 text-small text-fg-muted">{step.body}</p>
          </li>
        ))}
      </ol>

      <p className="hw-support mt-10 text-fg lg:mt-12">{supportLine}</p>

      <div className="mt-16 lg:mt-20">
        <div className="max-w-[44rem]">
          <h3 id="promises-title" className="text-h3 font-semibold text-fg">
            Promises you can check.
          </h3>
          <p className="mt-3 text-fg-muted">
            Every studio says &ldquo;fast&rdquo; and &ldquo;easy to find.&rdquo; Here&rsquo;s what I do, and how
            you can check it without taking my word for it.
          </p>
        </div>

        <ul role="list" aria-labelledby="promises-title" className="hw-promises mt-8" data-reveal="">
          {promises.map((p) => (
            <li key={p.promise} className="hw-promise panel">
              <h4 className="text-h4 font-semibold text-fg">{p.promise}</h4>
              <p className="mt-2 text-small text-fg-muted">{p.whatIDo}</p>
              <div className="hw-check">
                <Search aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0 text-link" />
                <p className="text-small text-fg">
                  <span className="label block text-fg-subtle">How you can check</span>
                  <span className="mt-1 block">
                    <CheckText p={p} />
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
