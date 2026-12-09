"use client";

import { useState, type ChangeEvent } from "react";
import { Check } from "@/components/ui/icons";
import { LinkButton, TextLink } from "@/components/ui/LinkButton";
import { cx } from "@/components/ui/cx";
import { decide, type Answers, type FinderTier, type PageLimits, type QuestionName } from "./finder-logic";

type Question = { name: QuestionName; legend: string; options: ReadonlyArray<readonly [value: string, label: string]> };

/**
 * Package finder (concept-C §6.7): three fieldsets of native radios styled
 * as 44px chips in one panel, and a result card with the starting package,
 * the reason and a CTA (a dashed outline until there is an answer, then a
 * panel with the recommended package's ink edge). No submit: the result updates on change. Without JavaScript
 * the page shows the rules instead (`[@media(scripting:none)]` variants).
 *
 * Screen readers: the result card is a plain container, not a live region
 * (a live region is re-read in full on every change, links included, and
 * interrupts the next radio label). One short visually hidden status line
 * announces only the answer count, then the suggested package; it changes,
 * and so speaks, only when that sentence changes. The reasons and links sit
 * after the questions in reading order.
 *
 * Renders two grid children (the form and the result column) so the server
 * page can place the "How the finder decides" rules under the form.
 */
export function PackageFinder({ tiers, limits }: { tiers: FinderTier[]; limits: PageLimits }) {
  const [answers, setAnswers] = useState<Answers>({});
  const { essentials: e, professional: p } = limits;

  const questions: Question[] = [
    {
      name: "pages",
      legend: "How many pages do you think you need?",
      options: [
        ["small", `Up to ${e}`],
        ["medium", `${e + 1} to ${p}`],
        ["large", `More than ${p}`],
        ["unsure", "Not sure"],
      ],
    },
    {
      name: "editor",
      legend: "Who’ll update the site?",
      options: [
        ["me", "I’ll send changes to you"],
        ["self", "I want to edit it myself"],
      ],
    },
    {
      name: "needs",
      legend: "Does the site need any of these?",
      options: [
        ["none", "None of these"],
        ["bookings", "Bookings, payments or email automation"],
        ["app", "Customer logins, an online store or a web app"],
      ],
    },
  ];

  const onChange = (event: ChangeEvent<HTMLFormElement>) => {
    const input = event.target as unknown as HTMLInputElement;
    if (input.type === "radio") setAnswers((prev) => ({ ...prev, [input.name]: input.value }));
  };

  const verdict = decide(answers, limits);
  const tier = verdict ? tiers.find((t) => t.id === verdict.id) : undefined;
  const answered = questions.filter((q) => answers[q.name]).length;
  // Empty until the first answer, so nothing is announced on load.
  const status =
    verdict && tier
      ? `Suggested starting package: ${tier.name}, from ${tier.priceLabel}. The reasons follow the questions.`
      : answered > 0
        ? `${answered} of ${questions.length} answered.`
        : "";

  return (
    <>
      <form
        aria-label="Package finder"
        className="panel flex flex-col gap-8 p-6 sm:p-8 lg:col-span-7 lg:p-9 [@media(scripting:none)]:hidden"
        onChange={onChange}
        onSubmit={(event) => event.preventDefault()}
      >
        {questions.map((q, i) => (
          <fieldset key={q.name} className="min-w-0">
            <legend className="text-h4 font-semibold text-fg">
              <span className="label mb-1.5 block text-fg-muted">
                Question {i + 1} of {questions.length}
              </span>
              {q.legend}
            </legend>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {q.options.map(([value, label]) => (
                <label key={value} className="finder-chip">
                  <input type="radio" name={q.name} value={value} className="finder-input" />
                  <span className="finder-mark" aria-hidden="true">
                    <Check strokeWidth={2.25} />
                  </span>
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </form>

      <div className="lg:col-span-5 lg:row-span-2 [@media(scripting:none)]:hidden">
        <div className="lg:sticky lg:top-(--sticky-top)">
          <p role="status" className="sr-only">
            {status}
          </p>
          <div className={cx("finder-result panel", tier && "pp-tier-lit")} data-state={tier ? "result" : "empty"}>
            {verdict && tier ? (
              <>
                <h3 className="flex flex-col">
                  <span className="label text-fg-muted">Start with</span>{" "}
                  <span className="mt-2 text-h3 font-semibold text-fg">{tier.name}</span>
                </h3>
                <p className="mt-1 text-fg-muted tabular-nums">
                  From <strong className="font-semibold text-fg">{tier.priceLabel}</strong> · {tier.timeline}
                </p>
                <p className="label mt-6 text-fg-muted">Why</p>
                <ul role="list" className="mt-2 flex flex-col gap-2 text-fg">
                  {verdict.why.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                  {verdict.unsure ? <li>We’ll count pages together on the call.</li> : null}
                </ul>
                <p className="mt-4 text-small text-fg-muted">Your proposal will list exactly what’s included.</p>
                <div className="mt-6 flex flex-col items-start gap-3">
                  <LinkButton href={`/contact?plan=${tier.id}`} size="lg" arrow block>
                    Start with {tier.name}
                  </LinkButton>
                  <TextLink href={`#${tier.id}`} standalone>
                    See what {tier.name} includes
                  </TextLink>
                </div>
              </>
            ) : (
              <>
                <h3 className="label text-fg-muted">Your starting package</h3>
                <p className="mt-3 text-fg-muted">Answer the questions and it appears here, with the reason.</p>
                <p className="label mt-5 text-fg-subtle tabular-nums">
                  {answered} of {questions.length} answered
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
