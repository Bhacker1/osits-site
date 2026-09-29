/**
 * /web-design-old-saybrook-ct: the local page, and the facts llms.txt and the
 * JSON-LD repeat. Prices, timelines and towns are read from pricing.ts and
 * site.ts, so this file never restates a number.
 *
 * Written to be quoted: search engines and AI assistants lift single
 * sentences out of a page, so every answer below stands on its own and names
 * the business, the town and the fact. No superlatives: "best" is something
 * the reader decides, so the page gives them the questions to decide with
 * and answers them.
 */

import { ongoing, tiers } from "./pricing";
import { claims, owner, serviceArea, site } from "./site";

const [essentials, professional, custom] = tiers as [(typeof tiers)[number], (typeof tiers)[number], (typeof tiers)[number]];

/** "Old Saybrook, Westbrook and Essex" (or "… or Essex") */
export function listTowns(towns: readonly string[], conjunction: "and" | "or" = "and"): string {
  if (towns.length < 2) return towns.join("");
  return `${towns.slice(0, -1).join(", ")} ${conjunction} ${towns.at(-1)}`;
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** "Typically 4–6 weeks" → "4–6 weeks" */
export const weeks = (t: (typeof tiers)[number]) => lower(t.timeline.replace(/^Typically\s+/i, ""));

/** The one-paragraph answer to "who builds websites in Old Saybrook?". */
// Third person throughout: it is quoted on its own, where "I" would be nobody.
export const summary = `${site.name} is a web design studio based in ${site.town}, ${site.state}. Its founder, ${owner.name}, designs and builds fast, custom websites for small businesses in ${site.town} and along ${serviceArea.inPerson}, at fixed prices from ${essentials.priceLabel}, and every client owns their code, domain and hosting.`;

/** "At a glance": short labelled facts. */
export const facts: { term: string; detail: string }[] = [
  { term: "Who", detail: `${site.legalName}, a one-person studio. ${owner.name} designs and builds every site.` },
  { term: "Where", detail: `Based in ${site.town}, ${site.stateAbbr} ${site.postalCode}. In person on ${serviceArea.inPerson}; remote anywhere.` },
  {
    term: "What",
    detail: "Custom websites for small businesses: new sites, redesigns, online booking and payments, online stores, and emergency fixes when a site breaks.",
  },
  {
    term: "Price",
    detail: `Fixed fee, in writing. ${essentials.name} from ${essentials.priceLabel}, ${professional.name} from ${professional.priceLabel}, ${custom.name} from ${custom.priceLabel}.`,
  },
  {
    term: "Timeline",
    detail: `${essentials.timeline} for ${essentials.name}, ${weeks(professional)} for ${professional.name}, ${weeks(custom)} for ${custom.name}.`,
  },
  { term: "Before you pay", detail: "A free 30-minute call and a real mockup of your homepage before you sign anything." },
  { term: "After launch", detail: `Hosting typically ${ongoing.hostingLabel} on your own account. Care plans are optional, from ${ongoing.carePlanLabel}.` },
  { term: "Ownership", detail: "Code, domain and hosting are in your name at launch. No lock-in, no builder subscription." },
  { term: "Built with", detail: "Next.js, React and TypeScript: standard code any developer can pick up, served from a global edge network." },
  { term: "Business", detail: `${claims.llc.text}.` },
];

/**
 * "Questions to ask any web designer": each is a real buying criterion, and
 * each answer is checkable (a link, a page on this site, or the contract).
 */
export type Question = { q: string; why: string; mine: string; link?: { href: string; label: string } };

export const questions: Question[] = [
  {
    q: "Can I see my site before I pay?",
    why: "A portfolio shows someone else’s business. A mockup of yours shows whether they understood you.",
    mine: "Yes. You get a real mockup of your homepage before you sign anything. If you don’t love it, walk away.",
    link: { href: "/process", label: "How a project runs" },
  },
  {
    q: "Is the price fixed, and in writing?",
    why: "An hourly estimate can grow after you’ve committed. A fixed fee can’t.",
    mine: `Yes. Every line item and the total are signed before work starts. Packages start at ${essentials.priceLabel}, and the prices are published.`,
    link: { href: "/pricing", label: "See pricing" },
  },
  {
    q: "Will I own the code, the domain and the hosting?",
    why: "If a designer or a website builder owns any of the three, leaving means starting over.",
    mine: "Yes, all three are in your name at launch. The code moves to a Git repository you own.",
  },
  {
    q: "How fast does it load on a phone?",
    why: "Your customers will likely find you on a phone, often on a weak signal, and a slow page loses them before it loads.",
    mine: "Run this site, and any designer’s, through Google’s free PageSpeed Insights. My lab results for this site are on the colophon page, with the date and the settings.",
    link: { href: "/colophon", label: "How this site is built" },
  },
  {
    q: "What do you do so people can find it?",
    why: "“SEO included” can mean anything. Ask what, exactly.",
    mine: "Every package includes local SEO: a clear title and description on every page, your business details in structured data that search engines and AI assistants read, a sitemap, and pages written the way people here search.",
  },
  {
    q: "Who answers when it breaks?",
    why: "At an agency you may get a ticket queue; with a website builder, a help center.",
    mine: `I do. Call ${site.phone.display}, or use the website-emergency line, which pages my phone.`,
    link: { href: "/emergency", label: "Website emergency" },
  },
];

/**
 * What a site needs to do for the kinds of business common on the shoreline.
 * Written as "if you run…", never as past projects: the only client work is
 * what /work shows.
 */
export const businessTypes: { title: string; body: string }[] = [
  {
    title: "Restaurants and cafés",
    body: "A menu people can read on a phone, as real text rather than a PDF, with today’s hours, reservations or ordering, and a map. Seasonal hours change in one place and update everywhere.",
  },
  {
    title: "Marinas, charters and marine services",
    body: "Rates, seasons, slips or trips, and the forms that go with them, laid out so a boater can check them from the dock. Summer visitors and year-round customers search differently, and the site answers both.",
  },
  {
    title: "Contractors and trades",
    body: "What you do, the towns you cover, photos of real jobs, and a quote request that works on the first try. Service pages that match what people type, such as “roofer in Clinton.”",
  },
  {
    title: "Shops, galleries and wellness practices",
    body: "Hours, what’s in store or on the schedule, online booking or a small store, and a site you can update yourself when things change.",
  },
];

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] as const;
/** "six" — the count of `questions`, for sentences that refer to them. */
export const questionCount: string = NUMBER_WORDS[questions.length] ?? String(questions.length);

export type LocalFaq = { q: string; a: string };

/**
 * Asked the way people ask Google and AI assistants. Plain strings (they are
 * also emitted as FAQPage JSON-LD, which must match the visible text).
 */
export const localFaq: LocalFaq[] = [
  {
    q: `How much does a website cost in ${site.town}, ${site.stateAbbr}?`,
    a: `With ${site.name}, a fixed fee: from ${essentials.priceLabel} for a small-business site of up to five pages, from ${professional.priceLabel} for a site you can edit yourself with bookings or payments, and from ${custom.priceLabel} for web apps and online stores. Hosting typically costs ${ongoing.hostingLabel} on your own account, and a care plan is optional, from ${ongoing.carePlanLabel}.`,
  },
  {
    q: `Is there a web designer based in ${site.town}?`,
    a: `Yes. ${site.legalName} is registered in ${site.town}, ${site.state}, and ${owner.name} designs and builds every site himself. Call ${site.phone.display} or email ${site.email}.`,
  },
  {
    q: `Who is the best web designer in ${site.town}?`,
    a: `The one whose work, price and process you can check before you pay. Ask every designer you talk to the ${questionCount} questions on this page. ${site.name} publishes its prices, puts the fee in writing, shows you a real mockup of your homepage before you sign, and hands you the code, domain and hosting at launch.`,
  },
  {
    q: "How long does it take to build a website?",
    a: `${essentials.timeline} for an ${essentials.name} site, ${weeks(professional)} for ${professional.name}, and ${weeks(custom)} for ${custom.name} projects such as online stores and web apps. The timeline is in your proposal before you sign.`,
  },
  {
    q: "Can you redesign my existing website?",
    a: "Yes. Bring your current site to the free 30-minute call, and you’ll see a real mockup of your new homepage before you commit to anything.",
  },
  {
    q: `How do I get my business to show up on Google in ${site.town}?`,
    a: "Three things do most of the work: a Google Business Profile with the right category and your real service area, reviews from real customers, and a fast website that says plainly what you do and where. Every site I build covers the third: a clear title and description on every page, your business details in structured data, a sitemap, and pages that load quickly on a phone. The first two are free, and they should be in your own name.",
  },
  {
    q: "Do you meet in person?",
    a: `Yes, if your business is in ${listTowns(serviceArea.towns, "or")}, or nearby on ${serviceArea.inPerson}. Anywhere else, the free call is by phone and the project runs remotely.`,
  },
];
