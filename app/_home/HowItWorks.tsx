import type { CSSProperties, ReactNode } from "react";
import { promises, steps, supportLine } from "@/content/process";
import { Heading, Label, Lede, Section, TextLink, listNumber } from "@/components/ui";

type PromiseRow = (typeof promises)[number];

/** Links the phrase the check sentence already names (e.g. "PageSpeed Insights"). */
function CheckText({ p }: { p: PromiseRow }) {
  const link = "link" in p ? p.link : undefined;
  if (!link) return <>{p.howToCheck}</>;
  const at = p.howToCheck.indexOf(link.label);
  const anchor: ReactNode = <TextLink href={link.href} standalone={false}>
      {link.label}
    </TextLink>;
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
 * How it works (day), SPEC §4.4: the offer line, the five steps on a course
 * line (it draws itself as you scroll, CSS only; the text never moves), the
 * support line, and the four promises with how to check each one.
 * Pricing follows under a hairline, so this section ends pb-section-tight
 * (the space is split around the rule; components/README.md §2).
 */
export function HowItWorks() {
  return (
    <Section tone="day" id="how-it-works" labelledBy="how-title" rhythm="none" className="pt-section pb-section-tight">
      <div className="max-w-[44rem]">
        <Label>How it works</Label>
        <Heading id="how-title" className="mt-3">
          See your new homepage before you pay a cent.
        </Heading>
        <Lede className="mt-5">Every project runs the same way, whichever package you choose.</Lede>
      </div>

      {/* role="list": Safari drops list semantics when list-style is none. */}
      <ol role="list" className="hw-course mt-stack">
        {steps.map((step, i) => (
          <li key={step.n} className="hw-step" style={{ "--i": i } as CSSProperties}>
            <span className="hw-waypoint" aria-hidden="true" />
            <p className="list-num" aria-hidden="true">
              {listNumber(i)}
            </p>
            <h3 className="mt-2 text-h4 font-semibold text-fg">{step.title}</h3>
            <p className="mt-2 text-small text-fg-muted">{step.body}</p>
          </li>
        ))}
      </ol>

      <p className="hw-support mt-12 text-fg measure lg:mt-14">{supportLine}</p>

      <div className="mt-16 lg:mt-20">
        <div className="grid gap-x-10 gap-y-3 lg:grid-cols-12 lg:items-end">
          <h3 id="promises-title" className="text-h3 font-semibold text-fg lg:col-span-5">
            Promises you can check.
          </h3>
          <p className="text-fg-muted measure lg:col-span-7">
            Every studio says &ldquo;fast&rdquo; and &ldquo;easy to find.&rdquo; Here&rsquo;s what I do, and how
            you can check it without taking my word for it.
          </p>
        </div>

        <div className="mt-8" data-reveal="">
          <div className="hw-promise-head" aria-hidden="true">
            <span>Promise</span>
            <span>What I do</span>
            <span>How you can check</span>
          </div>
          <ul role="list" aria-labelledby="promises-title" className="hw-promises">
            {promises.map((p) => (
              <li key={p.promise} className="hw-promise">
                <h4 className="text-h4 font-semibold text-fg">{p.promise}</h4>
                <div>
                  <p className="hw-cell-label label text-fg-subtle">What I do</p>
                  <p className="text-small text-fg-muted">{p.whatIDo}</p>
                </div>
                <div>
                  <p className="hw-cell-label label text-fg-subtle">How you can check</p>
                  <p className="text-small text-fg">
                    <CheckText p={p} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-8">
        <TextLink href="/process" arrow className="inline-flex min-h-11 items-center font-semibold">
          The full process
        </TextLink>
      </p>
    </Section>
  );
}
