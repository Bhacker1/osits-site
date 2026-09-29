import { site } from "@/content/site";
import { steps } from "@/content/process";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, contactPage, graph } from "@/lib/schema";
import { AvailabilityLine, DirectLine, JsonLd, Lit, PageHeader, Section, TextLink, listNumber } from "@/components/ui";
import { LifeBuoy } from "@/components/ui/icons";
import { LeadForm } from "@/components/forms/LeadForm";
import { replyWindow } from "@/components/forms/copy";

// The aside shows the availability line (content/site.ts → availability).
export const revalidate = 21600;

const description = `Tell me about your business and I’ll reply ${replyWindow}. Or call ${site.phone.display}. Website down right now? Use the emergency line.`;

export const metadata = pageMetadata({
  title: "Start a website project",
  description,
  path: "/contact",
});

const [call, mockup] = steps;

/** "What happens next": the first two steps of the process, after my reply. */
const nextSteps = [
  { title: `I read it myself and reply ${replyWindow}.`, body: null },
  { title: call.title, body: call.body },
  { title: mockup.title, body: mockup.body },
];

function EmergencyLink({ className }: { className?: string }) {
  return (
    <p className={className}>
      <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="mt-1 size-4 shrink-0 text-stop" />
      <span>
        Website down right now?{" "}
        <TextLink href="/emergency" arrow className="text-stop">
          Use the emergency line
        </TextLink>
      </span>
    </p>
  );
}

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={graph(
          contactPage({ path: "/contact", name: "Start a project", description }),
          breadcrumbList([{ name: "Contact", path: "/contact" }]),
        )}
      />

      <PageHeader
        label="Contact"
        title={
          <>
            Start a <Lit size="display">project.</Lit>
          </>
        }
        lede={`Tell me a little about your business. I read every message myself and reply ${replyWindow}.`}
      >
        <div className="flex flex-col gap-4">
          <AvailabilityLine reply={false} />
          {/* Phones first: people who'd rather call see the number before the form. */}
          <div className="flex flex-col gap-2 lg:hidden">
            <DirectLine layout="inline" />
            <EmergencyLink className="flex items-start gap-2 text-small text-fg-muted" />
          </div>
        </div>
      </PageHeader>

      <Section tone="abyss" as="div" rhythm="tight" className="pb-section">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-7">
            <LeadForm
              labelledBy="page-title"
              className="rounded-card border border-hairline bg-surface p-[clamp(1.25rem,0.6667rem+2.5926vw,3rem)] shadow-lift-night"
            />
          </div>

          <aside aria-label="Getting in touch" className="lg:col-span-4 lg:col-start-9">
            <div className="flex flex-col gap-12 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <div className="hidden lg:block">
                <h2 className="label text-fg-muted">
                  Or reach me directly
                </h2>
                <DirectLine className="mt-3 text-body-l" />
              </div>

              <div>
                <h2 className="label text-fg-muted">
                  What happens next
                </h2>
                <ol role="list" className="mt-5 flex flex-col">
                  {nextSteps.map((step, i) => (
                    <li
                      key={step.title}
                      className="grid grid-cols-[2.25rem_minmax(0,1fr)] border-t border-hairline py-4 last:border-b"
                    >
                      <span aria-hidden="true" className="list-num pt-[0.2rem]">
                        {listNumber(i)}
                      </span>
                      <div>
                        <p className="font-semibold text-fg">{step.title}</p>
                        {step.body ? <p className="mt-1 text-small text-fg-muted">{step.body}</p> : null}
                      </div>
                    </li>
                  ))}
                </ol>
                <TextLink href="/process" arrow className="mt-5 inline-block text-small">
                  The full process
                </TextLink>
              </div>

              <div className="hidden rounded-card border border-stop bg-surface p-6 lg:block">
                <h2 className="flex items-center gap-2.5 text-h4 font-semibold text-fg">
                  <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-stop" />
                  Website down right now?
                </h2>
                <p className="mt-2 text-fg-muted">Use the emergency line. It pages my phone.</p>
                <TextLink href="/emergency" arrow className="mt-4 inline-block font-semibold text-stop">
                  Website emergency
                </TextLink>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
