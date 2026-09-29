import { emergency, owner, site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage } from "@/lib/schema";
import { JsonLd, PageHeader, Section, TextLink } from "@/components/ui";
import { LifeBuoy } from "@/components/ui/icons";
import { CallButton } from "@/components/forms/CallButton";
import { EmergencyForm } from "@/components/forms/EmergencyForm";
import { callbackLine, pagesLine, replyWindow } from "@/components/forms/copy";

const description = `For a site that’s down, a broken checkout, exposed data or a security incident. This form pages ${owner.firstName}’s phone right away.`;

export const metadata = pageMetadata({
  title: "Website emergency line",
  description,
  path: "/emergency",
  noindex: true,
});

/** "This will wake Beni up." only while the owner promises any-hour paging. */
const title = emergency.anyHour ? `This will wake ${owner.firstName} up.` : `This pages ${owner.firstName}’s phone.`;

export default function EmergencyPage() {
  return (
    <>
      <JsonLd
        data={graph(
          webPage({ path: "/emergency", name: "Website emergency line", description }),
          breadcrumbList([{ name: "Website emergency", path: "/emergency" }]),
        )}
      />

      {/* 4px port band: the page itself is the warning. */}
      <div aria-hidden="true" className="h-1 bg-port-fill" />

      <PageHeader
        label={
          <span className="inline-flex items-center gap-2 text-stop">
            <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="size-4" />
            Website emergency
          </span>
        }
        title={title}
      >
        {/* On a phone, calling is faster: the button comes first. */}
        <CallButton block className="mb-8 lg:hidden" />
        <p className="lede lg:-mt-3">{pagesLine} Please use it only for a real emergency:</p>
        <ul className="mt-5 grid max-w-[46rem] gap-x-8 gap-y-2 sm:grid-cols-2">
          {emergency.situations.map((situation) => (
            <li key={situation} className="flex items-start gap-3 text-body-l text-fg">
              <span aria-hidden="true" className="mt-[0.72em] h-0.5 w-3 shrink-0 rounded-full bg-stop" />
              {situation}
            </li>
          ))}
        </ul>
      </PageHeader>

      <Section tone="abyss" as="div" rhythm="tight" className="pb-section">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-7">
            <EmergencyForm
              className="rounded-card border border-hairline border-t-2 border-t-port-fill bg-surface p-[clamp(1.25rem,0.6667rem+2.5926vw,3rem)] shadow-lift-night"
            />
          </div>

          <aside aria-label="Other options" className="lg:col-span-4 lg:col-start-9">
            <div className="flex flex-col gap-12 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <div className="hidden lg:block">
                <h2 className="label text-fg-muted">
                  Faster: call me
                </h2>
                <CallButton className="mt-4" />
                <p className="mt-4 text-small text-fg-muted">
                  If I don&rsquo;t pick up, send the form too. It goes straight to my phone.
                </p>
              </div>

              <div>
                <h2 className="label text-fg-muted">
                  After you send it
                </h2>
                <p className="mt-3 text-fg-muted">
                  I call you back at the number you give me as soon as I see the alert.
                  {callbackLine ? (
                    <>
                      {" "}
                      {callbackLine}{" "}
                      <a href={`tel:${site.phone.tel}`} className="link whitespace-nowrap tabular-nums">
                        {site.phone.display}
                      </a>
                      .
                    </>
                  ) : null}
                </p>
              </div>

              <div className="border-t border-hairline pt-8">
                <h2 className="text-h4 font-semibold text-fg">
                  Not an emergency?
                </h2>
                <p className="mt-2 text-fg-muted">Use the regular contact form. I reply {replyWindow}.</p>
                <TextLink href="/contact" arrow className="mt-4 inline-block font-semibold">
                  Start a project
                </TextLink>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
