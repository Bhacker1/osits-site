import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage } from "@/lib/schema";
import { JsonLd, LinkButton, PageHeader } from "@/components/ui";
import { CallButton } from "@/components/forms/CallButton";
import { SuccessCheck } from "@/components/forms/SuccessCheck";
import { callbackLine, pagedTitle } from "@/components/forms/copy";

/**
 * Where the emergency form lands after a plain HTML post (no JavaScript):
 * post/redirect/get, so a refresh never pages twice. Nothing personal is
 * echoed (the phone number is not in the URL). Linked from nowhere.
 */
export const metadata = pageMetadata({
  title: "Paged",
  description: "Your emergency alert went through. Keep your phone nearby for the callback.",
  path: "/emergency/sent",
  noindex: true,
});

export default function EmergencySentPage() {
  return (
    <>
      <JsonLd
        data={graph(
          webPage({ path: "/emergency/sent", name: "Paged" }),
          breadcrumbList([
            { name: "Website emergency", path: "/emergency" },
            { name: "Paged", path: "/emergency/sent" },
          ]),
        )}
      />
      <div aria-hidden="true" className="h-1 bg-port-fill" />
      <PageHeader
        label={
          <span className="inline-flex items-center gap-3">
            <SuccessCheck className="size-7" />
            Alert sent
          </span>
        }
        title={pagedTitle}
        lede="I’ll call you back at the number you gave as soon as I see the alert. Keep your phone nearby."
      >
        {callbackLine ? (
          <p className="text-body-l text-fg-muted">
            {callbackLine}{" "}
            <a href={`tel:${site.phone.tel}`} className="link whitespace-nowrap tabular-nums">
              {site.phone.display}
            </a>
            .
          </p>
        ) : null}
        <div className={`${callbackLine ? "mt-8 " : ""}flex flex-col gap-3 sm:flex-row sm:flex-wrap`}>
          <CallButton />
          <LinkButton href="/" variant="ghost" size="lg">
            Back to the home page
          </LinkButton>
        </div>
      </PageHeader>
    </>
  );
}
