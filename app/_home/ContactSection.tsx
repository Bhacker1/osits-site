import Link from "next/link";
import { QuickLeadForm } from "@/components/forms/QuickLeadForm";
import { replyWindow } from "@/components/forms/copy";
import { emergency, site } from "@/content/site";
import { steps } from "@/content/process";
import { getAvailability } from "@/lib/availability";
import { AvailabilityLine, DirectLine, Eyebrow, Section, listNumber } from "@/components/ui";
import { ArrowRight, LifeBuoy } from "@/components/ui/icons";

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const noDot = (s: string) => s.replace(/\.$/, "");

/**
 * Contact (night), concept-A §5.8: “The light’s on.”, placed in the town
 * where the studio is. The quick form posts to a Server Action and works
 * without JavaScript; the full form lives on /contact. The beacon after the
 * heading is steady (never flashes), shows as an unlit ring when
 * availability is paused, and never wraps away from the last word.
 */
export function ContactSection() {
  const lit = getAvailability().state === "open";
  const next = [
    `I read it and reply ${replyWindow}.`,
    `We have ${lowerFirst(noDot(steps[0].title))}.`,
    `You see a real mockup of your homepage before you sign anything.`,
  ];
  return (
    <Section tone="abyss" id="contact" labelledBy="contact-title" className="hc-section">
      <div className="ambient" aria-hidden="true" />
      <div className="grid gap-x-6 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Eyebrow>Contact</Eyebrow>
          <h2 id="contact-title" className="mt-4 text-h2 font-semibold text-fg">
            The light&rsquo;s on in{" "}
            <span className="whitespace-nowrap">
              {site.town}.
              <span className="hc-beacon" data-lit={lit ? "" : undefined} aria-hidden="true" />
            </span>
          </h2>
          <p className="lede mt-5">
            Tell me a little about your business. I read every message myself and reply {replyWindow}.
          </p>
          <div className="hc-form panel mt-10">
            <QuickLeadForm labelledBy="contact-title" />
          </div>
        </div>

        <div className="flex flex-col gap-8 lg:col-span-4 lg:col-start-9 lg:pt-2">
          <div className="panel panel-flat p-6">
            <h3 className="text-h4 font-semibold text-fg">Or reach me directly.</h3>
            <DirectLine className="mt-3" />
            <AvailabilityLine variant="text" className="mt-3" />
          </div>

          <div className="px-1">
            <h3 className="text-h4 font-semibold text-fg">What happens next</h3>
            <ol role="list" className="hc-next mt-4">
              {next.map((line, i) => (
                <li key={line}>
                  <span className="list-num" aria-hidden="true">
                    {listNumber(i)}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="hc-emergency">
            <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="size-6 text-stop" />
            <h3 className="mt-4 text-h4 font-semibold text-fg">Website down right now?</h3>
            <p className="mt-2 text-small text-fg-muted">
              Use the emergency line. It pages my phone{emergency.anyHour ? ", at any hour" : ""}.
            </p>
            <Link href="/emergency" className="hc-emergency-link">
              Website emergency
              <ArrowRight aria-hidden="true" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>
    </Section>
  );
}
