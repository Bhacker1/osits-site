import pkg from "@/package.json";

/**
 * The spec-sheet data for /colophon that is not a business fact: version
 * numbers (read from package.json at build, so they can't drift) and the
 * performance / accessibility budgets from SPEC §0 (targets, written in
 * plain words, never as badges).
 */

type Deps = Record<string, string | undefined>;
const deps: Deps = { ...pkg.dependencies, ...pkg.devDependencies };

/** "^16.2.4" → "16.2", "^4" → "4"; `parts` = how many numbers to keep. */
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
    role: "Pages are rendered on the server and built ahead of time, so your browser receives finished HTML.",
    href: "https://nextjs.org",
  },
  {
    name: `React ${version("react")}`,
    role: "Server Components by default. Only small pieces, like the menu, the forms and the readout above, run code in your browser.",
    href: "https://react.dev",
  },
  {
    name: `TypeScript ${version("typescript", 1)}`,
    role: "Strict mode, so mistakes surface while I build, not while you browse.",
    href: "https://www.typescriptlang.org",
  },
  {
    name: `Tailwind CSS v${version("tailwindcss", 1)}`,
    role: "Colors, type sizes and spacing live as design tokens in one stylesheet.",
    href: "https://tailwindcss.com",
  },
  {
    name: `three.js r${version("three").split(".")[1]} and React Three Fiber, only inside the concept-lab demos`,
    role: "Real-time 3D for the lab demos, loaded only when you open one. Everything else that moves here is plain CSS, and it holds still when your device asks for reduced motion.",
    href: "https://threejs.org",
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
    // Checked 2026-09-23 (site) and 2026-10-15 (the lab demos): the smallest
    // size set anywhere is 0.8125rem (labels, captions); text-small (notes,
    // tables on a phone) is 15px; text-body is 17px at 360.
    meaning:
      "Nothing on the site is set smaller; labels and captions use it. On this site’s own pages, body text is 17 px or larger on a phone, and notes and tables are at least 15 px. The lab demos use their made-up businesses’ own type.",
  },
  {
    measure: "Tap targets",
    target: "24 px or larger",
    // Standalone links get this from TextLink's `link-standalone` (components/README.md §3.11).
    meaning:
      "Buttons and links that stand on their own. Main actions, like the buttons that start a project, are 44 to 48 px tall. A link inside a sentence is as tall as the line it sits in.",
  },
];
