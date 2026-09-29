import type { TierId } from "@/content/pricing";

/**
 * Package finder rules (concept-C §6.7). Pure and import-free (the TierId
 * import is type-only), so the client island stays tiny: prices, names and
 * page limits arrive as props from content/pricing.ts via the server page.
 *
 * Rules, in order:
 *   1. Logins, an online store or a web app → Custom.
 *   2. Otherwise, more than {professional} pages → Custom.
 *   3. Otherwise, {essentials+1}–{professional} pages, or you want to edit it
 *      yourself, or bookings/payments/email automation → Professional.
 *   4. Otherwise → Essentials.
 * "Not sure" on pages counts as up to {essentials}.
 */

export type PageLimits = { essentials: number; professional: number };

export type FinderTier = {
  id: TierId;
  name: string;
  priceLabel: string;
  timeline: string;
};

export type QuestionName = "pages" | "editor" | "needs";
export type Answers = Partial<Record<QuestionName, string>>;

export type Verdict = { id: TierId; why: string[]; unsure: boolean };

export function decide(a: Answers, limits: PageLimits): Verdict | null {
  if (!a.pages || !a.editor || !a.needs) return null;
  const { essentials: e, professional: p } = limits;
  const unsure = a.pages === "unsure";

  if (a.needs === "app") {
    return {
      id: "custom",
      why: ["You need customer logins, an online store or a web app. Those are Custom builds."],
      unsure,
    };
  }
  if (a.pages === "large") {
    return { id: "custom", why: [`More than ${p} pages is beyond Professional, which covers up to ${p}.`], unsure };
  }

  const why: string[] = [];
  if (a.pages === "medium") why.push(`${e + 1} to ${p} pages is more than Essentials covers (up to ${e}).`);
  if (a.editor === "self") {
    why.push("You want to edit the site yourself. That needs a content editor, which starts at Professional.");
  }
  if (a.needs === "bookings") why.push("Bookings, payments and email automation start at Professional.");
  if (why.length) return { id: "professional", why, unsure };

  return {
    id: "essentials",
    why: [`Up to ${e} pages, no content editor, and no bookings or logins: that’s what Essentials covers.`],
    unsure,
  };
}
