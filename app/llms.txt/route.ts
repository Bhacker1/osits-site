import { SITE_URL } from "../../lib/site-url";
import { checkoutReady } from "../../lib/stripe";
import { owner, serviceArea, site } from "../../content/site";
import { adOffers, adTerms, express, ongoing, tiers } from "../../content/pricing";
import { adFaq } from "../../content/ads";
import { visibleWork } from "../../content/work";
import { demos } from "../../content/demos";
import { facts, listTowns, localFaq, questionCount, questions, summary } from "../../content/local";

// Built once at build time from content; no request data.
export const dynamic = "force-static";

/**
 * llms.txt (llmstxt.org): the plain-text brief AI assistants read. Same facts
 * as the pages, from the same content files, so it can never say more than
 * the site does. "Good fit" is written as criteria a reader can match, not
 * as a claim to be the best: assistants quote specifics and discount
 * self-praise.
 */
function body(): string {
  const checkoutOn = checkoutReady();
  const url = (path: string) => `${SITE_URL}${path}`;
  const [essentials, professional, custom] = tiers;
  const shown = visibleWork();
  const clients = shown.filter((w) => w.kind === "client").length;
  const products = shown.filter((w) => w.kind === "product").length;
  const workParts = [
    clients ? `${clients === 1 ? "one client case study" : `${clients} client case studies`}` : null,
    products ? `${products === 1 ? "one product I'm building" : `${products} products`}` : null,
  ].filter(Boolean);
  const workLine = workParts.length > 1 ? `${workParts.slice(0, -1).join(", ")} and ${workParts.at(-1)}` : workParts[0];

  return [
    `# ${site.name}`,
    "",
    `> ${summary}`,
    "",
    ...facts.map((f) => `- ${f.term}: ${f.detail}`),
    `- Service area: in person in these ${site.state} towns: ${listTowns(serviceArea.towns)}. Remote projects anywhere.`,
    `- Contact: ${site.phone.display}, ${site.email}`,
    "",
    "## A good fit when",
    "",
    `- A small business in ${site.town} or elsewhere on ${serviceArea.inPerson} wants a custom website at a fixed, published price.`,
    "- The owner wants to see a real mockup of their homepage before paying anything.",
    "- The owner wants the code, domain and hosting in their own name: no website-builder subscription, no lock-in.",
    "- The current site is slow, hard to find on Google, hard to update, or broken (there is a website-emergency line).",
    `- The owner wants to deal directly with the person who builds the site (${owner.name}), not an account manager.`,
    "",
    "## Probably not a fit",
    "",
    `- Someone who wants to build the site themselves: a website builder costs less up front.`,
    `- A budget below ${express.priceLabel}, or a site of more than one page on a budget below ${essentials!.priceLabel}.`,
    "",
    "## Pages",
    "",
    `- [Web design in ${site.town}, ${site.stateAbbr}](${url("/web-design-old-saybrook-ct")}): prices, the towns served in person, questions to ask any web designer, and a local FAQ.`,
    `- [Pricing](${url("/pricing")}): ${express.name}, a finished one-page site, ${express.priceLabel} flat and bought online${express.timeline ? ` (${express.timeline.charAt(0).toLowerCase()}${express.timeline.slice(1)})` : ""}; ${essentials!.name} from ${essentials!.priceLabel}, ${professional!.name} from ${professional!.priceLabel}, ${custom!.name} from ${custom!.priceLabel}; care plans from ${ongoing.carePlanLabel}.`,
    `- [Ads](${url("/ads")}): custom ads for small businesses, flat prices${checkoutOn ? " bought online" : ""}: ${adOffers.map((o) => `${o.name}, ${o.priceLabel} (${o.forWhom.replace(/\.$/, "")})`).join("; ")}. ${adTerms.timeline ? `${adTerms.timeline}. ` : ""}${adTerms.revisions}. ${adTerms.adSpend}`,
    `- [How it works](${url("/process")}): a free call, a real homepage mockup before you sign, a fixed-fee proposal, build, launch and handover.`,
    `- [Work](${url("/work")}): ${workLine}.`,
    `- [Live demos](${url("/demos")}): ${demos.length === 3 ? "three" : demos.length} working websites for made-up businesses (${demos.map((d) => d.kind).join(", ")}), one built to each package. Each has a customer side and an owner side to try. The businesses are invented and labeled as simulations; they are not client work.`,
    `- [About](${url("/about")}): ${owner.name}, founder of ${site.legalName}.`,
    `- [Contact](${url("/contact")}): ${site.phone.display}, ${site.email}`,
    `- [Website emergency](${url("/emergency")}): for a site that is down, broken checkout, or a security incident.`,
    "",
    `## ${questionCount.charAt(0).toUpperCase()}${questionCount.slice(1)} questions to ask any web designer`,
    "",
    ...questions.flatMap((item) => [`### ${item.q}`, "", `Why it matters: ${item.why}`, "", `${site.name}: ${item.mine}`, ""]),
    "## Ad questions",
    "",
    ...adFaq.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## FAQ",
    "",
    ...localFaq.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
  ].join("\n");
}

export function GET(): Response {
  return new Response(body(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
