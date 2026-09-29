/** Home-page FAQ. Plain strings — no HTML, no dangerouslySetInnerHTML. */

import { owner } from "./site";

export type Faq = { q: string; a: string };

export const homeFaq: Faq[] = [
  {
    // The age comes from content/site.ts, whose re-confirmation date the honesty check enforces.
    q: `Why would I hire a ${owner.age}-year-old?`,
    a: "Fair question. Old Saybrook IT Solutions is a registered Connecticut LLC, I carry liability insurance, and every project runs on a signed, fixed-fee contract. And you’ll see a real mockup of your homepage before you sign anything, so you can judge the work itself.",
  },
  {
    q: "What does “AI-native” actually mean?",
    a: "I use modern AI coding assistants throughout every build. That lets a one-person studio move quickly and spend your budget on the site instead of on hours. I still make every decision about what your customers see, and I review everything that ships.",
  },
  {
    q: "Why not use a cheap AI website builder?",
    a: "If you want to build it yourself, they can be a good fit. The trade-offs: you rent the site instead of owning it, you pay the subscription for as long as the site is up, and when something breaks you’re in a support queue. With me you own the code, hosting typically costs $0–20 a month, and you can call the person who built it.",
  },
  {
    q: "Will I own my website?",
    a: "Yes. At launch the code moves to a Git repository in your name, and the domain and hosting accounts are yours. If you ever want a different developer, they can pick it up from there.",
  },
  {
    q: "Can I update it myself?",
    a: "Professional and Custom sites come with a content editor (Sanity or Payload), so you can change text, photos and menus without calling me.",
  },
  {
    q: "What happens if you’re not around in a few years?",
    a: "Your site doesn’t depend on me. The code is in a Git repository in your name, the domain and hosting are in your name, and it’s standard Next.js, React and TypeScript that any developer can pick up. Nothing proprietary, no lock-in.",
  },
  {
    q: "Do you work outside Connecticut?",
    a: "Yes. Remote projects are welcome, and I meet shoreline clients in person.",
  },
];

export const moneyFaq: Faq[] = [
  {
    q: "What does “from” mean?",
    a: "The number on each package is where it starts. Your proposal lists every line item and the total before you sign, and that total is fixed. If you later want something that wasn’t in it, I’ll quote it separately and you decide.",
  },
  {
    q: "How do payments work?",
    a: "In milestones set out in your proposal. You know every amount before you sign.",
  },
  {
    // Mirrors guarantees → "satisfaction" in content/pricing.ts (same terms, answered as "what it covers").
    q: "What does the guarantee cover?",
    a: "The final milestone. If, within 30 days of launch, you tell me your new site isn’t materially better than what you had, I refund it. Its amount is in your proposal.",
  },
  {
    q: "What will I pay after launch?",
    a: "Hosting typically costs $0–20 a month, billed to your own account. A care plan is optional and starts at $199 a month. There’s no website-builder subscription; if you take payments, the card processor charges its usual fee.",
  },
];
