/** How a project runs — shared by the home page and /process. */

export const steps = [
  {
    n: "01",
    title: "A free 30-minute call.",
    body: "We talk about your business, your customers and what the site needs to do. No charge, no obligation.",
    youGet: "A clear picture of what I’d build and roughly what it would cost.",
    iNeed: "Half an hour of your time, and your current website if you have one.",
  },
  {
    n: "02",
    title: "A real mockup before you sign.",
    body: "You see a real mockup of your new homepage before you commit to anything.",
    youGet: "Your homepage, designed for your business, to judge the work itself.",
    iNeed: "Your logo, a few photos and anything you’d like me to read about your business.",
  },
  {
    n: "03",
    title: "A fixed-fee proposal.",
    body: "Every line item and the total, in writing, signed before work starts. The price doesn’t creep.",
    youGet: "One fixed price and a timeline, in writing.",
    iNeed: "Your go-ahead and a signature.",
  },
  {
    n: "04",
    title: "Build and launch.",
    body: "Typically 2–3 weeks for Essentials, 4–6 for Professional, and 8 or more for Custom.",
    youGet: "Your site, built and launched on hosting in your name.",
    iNeed: "Your content and quick answers to questions along the way.",
  },
  {
    n: "05",
    title: "Handover.",
    body: "The code moves to a Git repository you own. The domain and hosting are in your name. No lock-in.",
    youGet: "The keys to everything: code, domain, hosting and logins.",
    iNeed: "Accounts in your name for the domain and hosting (I’ll walk you through it).",
  },
] as const;

/** The support periods and the care plan, without a lead-in (for a spot that already says "after launch"). */
export const supportDetail =
  "30 days of support with Essentials, 90 days with Professional, and 12 months of priority support with Custom. Care plans start at $199 a month.";

export const supportLine = `After launch: ${supportDetail}`;

/** The closing call-to-action line under "Start with a free call." style bands (/pricing, /process, /about). */
export const callInvite = "Thirty minutes, no charge. Bring your current site if you have one.";

/** "Promises you can check" — each one says how to verify it without taking my word for it. */
export const promises = [
  {
    promise: "Fast on a phone",
    whatIDo:
      "Pages are built ahead of time and served from a global network close to your visitors, with images sized for each screen. No page builders and no pile of plugins.",
    howToCheck:
      "Look at the load time at the bottom of this page, measured in your own browser. Or run any site through Google’s free PageSpeed Insights.",
    link: { href: "https://pagespeed.web.dev/", label: "PageSpeed Insights" },
  },
  {
    promise: "Easy to find",
    whatIDo:
      "Local SEO from day one: a clear title and description on every page, your business details in the format search engines read, a sitemap, and pages written the way people here search.",
    howToCheck:
      "After launch, search your business name and your town. You can also view the page source and see your business details yourself.",
  },
  {
    promise: "Easy to update",
    whatIDo:
      "Professional and Custom sites come with a content editor (Sanity or Payload), so you can change text, photos, menus and hours without me.",
    howToCheck: "You get your own login at launch. Change something and watch it go live.",
  },
  {
    promise: "Yours to keep",
    whatIDo:
      "The code lives in a Git repository that’s transferred to you at launch. Your domain and hosting are in your name. No lock-in, and no website-builder subscription.",
    howToCheck: "It’s written into the contract, and the repository is in your account at launch.",
  },
] as const;

export const aiNative = {
  intro:
    "I build with modern AI coding assistants from the first day of every project. Here’s what that changes for you:",
  benefits: [
    "More of your budget goes into the site itself, not into billable hours.",
    "Changes turn around quickly.",
    "Standard, modern code (Next.js, React, TypeScript) that any developer can pick up. Nothing proprietary.",
    "A person makes every call: what your customers need to see, what to leave out, and what ships. That person is me.",
  ],
  aiDoes: [
    "Drafts and checks code quickly",
    "Explores more layout and wording options than I could by hand",
    "Catches mistakes early with automated checks",
  ],
  iDo: [
    "Decide what goes on the page and what stays off it",
    "Make sure every fact on your site is true",
    "Design how it looks and feels",
    "Review everything before it ships, and answer the phone",
  ],
} as const;

export const buildFirst = {
  title: "Sometimes I build first.",
  body: "If I think I can help a local business, I’ll sometimes build a working demo of its homepage before I ever get in touch. Every fact comes from the business’s own website and materials. Anything I couldn’t verify goes on a list for the owner to confirm. The preview is never linked from this site and stays out of search results until the owner says go. If they’re not interested, it stays that way.",
} as const;

/** The line above the handover checklist on /process. */
export const handoverIntro = "On launch day, everything below is in your name:";

export const handover = [
  "Git repository in your name",
  "Domain in your name",
  "Hosting account in your name",
  "Logins for your content editor (Professional and Custom)",
] as const;
