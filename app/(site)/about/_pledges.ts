/**
 * The pledges ("What I won’t do", concept-A §6.6 #4). One list, shown on
 * /about and repeated word for word as the first honesty rules on /colophon,
 * so the two pages can't drift apart.
 *
 * OWNER: agree to each before launch (OWNER-CHECKLIST.md, "What I won't do").
 */
export const PLEDGES = [
  { lead: "I won’t invent reviews, testimonials or numbers,", rest: "on my site or yours." },
  {
    lead: "I won’t publish a claim I can’t back up.",
    rest: "If I can’t verify something, it goes on a list for you to confirm.",
  },
  { lead: "I won’t lock you in.", rest: "Your code, domain and hosting are yours." },
  { lead: "I won’t fake urgency.", rest: "No countdowns, and no “only a few left.”" },
] as const;

export type Pledge = { lead: string; rest: string };
