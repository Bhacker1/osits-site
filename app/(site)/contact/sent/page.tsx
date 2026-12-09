import { owner } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbList, graph, webPage } from "@/lib/schema";
import { JsonLd, LinkButton, PageHeader, TextLink } from "@/components/ui";
import { LifeBuoy } from "@/components/ui/icons";
import { SuccessCheck } from "@/components/forms/SuccessCheck";
import { replyLine } from "@/components/forms/copy";

/**
 * Where a lead form lands after a plain HTML post (no JavaScript):
 * post/redirect/get, so a refresh never sends the message twice. It echoes
 * nothing personal (no name or email in the URL). Linked from nowhere.
 */
export const metadata = pageMetadata({
  title: "Message sent",
  description: `Thanks for getting in touch. ${replyLine(null)}`,
  path: "/contact/sent",
  noindex: true,
});

export default function ContactSentPage() {
  return (
    <>
      <JsonLd
        data={graph(
          webPage({ path: "/contact/sent", name: "Message sent" }),
          breadcrumbList([
            { name: "Contact", path: "/contact" },
            { name: "Message sent", path: "/contact/sent" },
          ]),
        )}
      />
      <PageHeader
        label={
          <span className="inline-flex items-center gap-3">
            <SuccessCheck className="size-7" />
            Message sent
          </span>
        }
        title="Got it, thanks."
        lede={
          <>
            {replyLine(null)} <span className="whitespace-nowrap">— {owner.firstName}</span>
          </>
        }
      >
        <p className="flex items-start gap-2 text-small text-fg-muted">
          <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0 text-stop" />
          <span>
            If your site is down right now, use the <TextLink href="/emergency">emergency line</TextLink> instead.
          </span>
        </p>
        <ul className="mt-10 flex flex-wrap gap-3">
          <li>
            <LinkButton href="/" variant="ghost">
              Back to the home page
            </LinkButton>
          </li>
          <li>
            <LinkButton href="/work" variant="ghost" arrow>
              See my work
            </LinkButton>
          </li>
        </ul>
      </PageHeader>
    </>
  );
}
