import pkg from "@/package.json";

/**
 * The spec-sheet data for /colophon that is not a business fact: version
 * numbers (read from package.json at build, so they can't drift) and the
 * performance / accessibility budgets from SPEC §0 (targets, written in
 * plain words, never as badges).
 */

type Deps = Record<string, string | undefined>;
const deps: Deps = { ...pkg.dependencies, ...pkg.devDependencies };

/** "^16.2.4" → "16.2", "^4.3.5" → "4.3"; `parts` = how many numbers to keep. */
function version(name: string, parts: 1 | 2 = 2): string {
  const raw = deps[name];
  if (!raw) throw new Error(`colophon: ${name} is not in package.json`);
  const nums = raw.replace(/^[^\d]*/, "").split(".");
  return nums.slice(0, parts).join(".");
}

export type StackItem = { name: string; role: string; href: string };

export const stack: StackItem[] = [
  {
    name: `Next.js ${version("next")}, App Router`,
    // Every route is static (○/● in the build's route table) except the two
    // pages Stripe returns you to after paying, /ads/thanks and
    // /express/thanks, which render on request (checked 2026-12-09).
    role: "Every page is rendered on the server, and all but the two checkout thank-you pages are built ahead of time, so your browser receives finished HTML.",
    href: "https://nextjs.org",
  },
  {
    name: `React ${version("react")}`,
    // Client islands as of 2026-12-09: the Services menu (NavMenu) and the
    // phone menu, the forms, the section bar (SectionNav), the readout, the
    // package finder, the buy buttons, the ad players and the lab stage.
    role: "Server Components by default. Only small pieces, like the menus, the forms, the section bar on this page and the readout above, run code in your browser.",
    href: "https://react.dev",
  },
  {
    name: `TypeScript ${version("typescript", 1)}`,
    role: "Strict mode, so mistakes surface while I build, not while you browse.",
    href: "https://www.typescriptlang.org",
  },
  {
    name: `Tailwind CSS ${version("tailwindcss")}`,
    role: "Colors, type sizes and spacing live as design tokens in one stylesheet.",
    href: "https://tailwindcss.com",
  },
  {
    // The example ads on /ads are real videos (components/ads/AdVideo.tsx):
    // they play muted while on screen only when motion is allowed, and wait
    // for Play under reduced motion. Every other animation, the live demos'
    // included, is CSS inside prefers-reduced-motion: no-preference
    // (re-checked 2026-12-09, after the 3D lab demos and three.js were removed).
    name: "Plain CSS for motion, no animation library",
    role: "Apart from the example videos on the ads page, everything that moves here is plain CSS, the live demos included. All of it holds still when your device asks for reduced motion; the videos wait for you to press Play.",
    href: "https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion",
  },
  {
    name: "Lucide icons",
    role: "Drawn as inline SVG on the server. No icon font.",
    href: "https://lucide.dev",
  },
  {
    name: "Vercel",
    role: "Hosting. Pages are served from its global network.",
    href: "https://vercel.com",
  },
];

export type Budget = { measure: string; short?: string; target: string; meaning: string };

export const budgets: Budget[] = [
  {
    measure: "Main content on screen",
    short: "Largest Contentful Paint",
    target: "Under 2.0 s",
    meaning: "On a mid-range phone. Google calls anything under 2.5 s good.",
  },
  {
    measure: "Layout shift",
    short: "Cumulative Layout Shift",
    target: "Under 0.05",
    meaning: "How much the page jumps while it loads. Google calls under 0.1 good; I aim for half that.",
  },
  {
    measure: "Blocking time",
    short: "Total Blocking Time",
    target: "Under 150 ms",
    meaning: "How long the page is too busy running code to respond to a tap.",
  },
  {
    measure: "Smallest text",
    target: "13 px",
    // Checked 2026-12-09: the smallest size set anywhere, lab demos included,
    // is 0.8125rem, and outside the demos only label-type text uses it
    // (.label, .eyebrow, .list-num, .tag, the browser bar's URL). The next
    // size up is 0.875rem (the section bar, the Services menu's notes);
    // text-small is 15px; text-body is 17px at 360.
    meaning:
      "Nothing on the site is set smaller, and only short labels use it. On this site’s own pages, body text is 17 px or larger on a phone, and everything else is at least 14 px. The live demos set their headings in their made-up businesses’ own typefaces, which load only on those pages.",
  },
  {
    measure: "Tap targets",
    target: "24 px or larger",
    // Standalone links get this from TextLink's `link-standalone` (components/README.md §3.11).
    // Buttons: .btn 46px, .btn-lg 52px (app/globals.css).
    meaning:
      "Buttons and links that stand on their own. Main actions, like the buttons that start a project, are 46 to 52 px tall. A link inside a sentence is as tall as the line it sits in.",
  },
];
