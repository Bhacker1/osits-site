import type { ReactNode } from "react";
import { LinkButton } from "./LinkButton";
import { Section, type Tone } from "./Section";

type Cta = { href: string; label: string };

type Props = {
  title: ReactNode;
  sub?: ReactNode;
  primary: Cta;
  secondary?: Cta;
  /** id of the H2 (default "cta-title"); the band is labelled by it. */
  titleId?: string;
  tone?: Exclude<Tone, "day">;
  className?: string;
};

/**
 * Closing call to action (night): one lit glass panel with the lamp low in
 * its corner, holding the H2, a line of support copy, the primary (lamp)
 * and an optional secondary (ghost) button.
 */
export function CtaBand({ title, sub, primary, secondary, titleId = "cta-title", tone = "night", className }: Props) {
  return (
    <Section tone={tone} labelledBy={titleId} className={className}>
      <div className="cta-band panel panel-lit">
        <div className="ambient" aria-hidden="true" />
        <div>
          <h2 id={titleId} className="text-h2 font-semibold text-fg max-w-[18em]">
            {title}
          </h2>
          {sub ? <p className="lede mt-4">{sub}</p> : null}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">
          <LinkButton href={primary.href} variant="primary" size="lg" arrow>
            {primary.label}
          </LinkButton>
          {secondary ? (
            <LinkButton href={secondary.href} variant="ghost" size="lg">
              {secondary.label}
            </LinkButton>
          ) : null}
        </div>
      </div>
    </Section>
  );
}
