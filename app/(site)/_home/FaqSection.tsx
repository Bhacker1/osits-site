import { homeFaq } from "@/content/faq";
import { site } from "@/content/site";
import { replyWindow } from "@/components/forms/copy";
import { Details, EmailText, Eyebrow, Heading, Section, TextLink } from "@/components/ui";

/**
 * FAQ (day), concept-A §5.6 + SPEC §4.6 (seven questions, the last added by
 * the SPEC). Native <details>, one open at a time, none open by default,
 * zero JS. No FAQPage schema (concept-A §4.5). Hairline above: the space is
 * split around the rule (pt-section-tight; Pricing ends pb-section-tight).
 */
export function FaqSection() {
  return (
    <Section tone="day" id="faq" labelledBy="faq-title" rhythm="none" className="pb-section">
      <div className="grid gap-x-6 gap-y-10 border-t border-hairline pt-section-tight lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow>Questions</Eyebrow>
          <Heading id="faq-title" className="mt-4">
            Questions people ask first.
          </Heading>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <div className="border-t border-hairline">
            {homeFaq.map((f) => (
              <Details key={f.q} summary={f.q} name="home-faq">
                <p>{f.a}</p>
              </Details>
            ))}
          </div>
          <p className="mt-6 text-fg-muted">
            Something else? Email{" "}
            <TextLink href={`mailto:${site.email}`}>
              <EmailText email={site.email} />
            </TextLink>
            . I reply {replyWindow}.
          </p>
        </div>
      </div>
    </Section>
  );
}
