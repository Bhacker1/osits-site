/**
 * The example ads on /ads: ads the owner made for his own studio (not client
 * work), so every caption says so. Files are web copies in public/ads/ of the
 * masters in ~/osits-reels (720 px wide verticals, 1280×720 widescreen,
 * H.264 + faststart). Prices on screen are the ones in content/pricing.ts as
 * of each ad's date: if those change, re-render or retire the ad.
 *
 * `onScreen` is the ad's words in order, for screen readers and for anyone
 * who can't play video; keep it in step with the file.
 */

import { adTerms } from "./pricing";

export type AdExample = {
  slug: string;
  title: string;
  /** One line on the idea. */
  idea: string;
  src: string;
  poster: string;
  width: number;
  height: number;
  /** Seconds. */
  duration: number;
  /** False when the file has no sound, so the player offers no sound button. */
  sound: boolean;
  format: string;
  created: string;
  onScreen: string[];
};

export const adExamples: AdExample[] = [
  {
    slug: "straight-answer",
    title: "Straight Answer",
    idea: "A price question as the hook, answered with rolling numbers, a stamped proposal and a mockup that walks away.",
    src: "/ads/straight-answer-720x1280.mp4",
    poster: "/ads/straight-answer-poster.jpg",
    width: 720,
    height: 1280,
    duration: 15,
    sound: true,
    format: "15 s · vertical 9:16 · original music",
    created: "2026-10-12",
    onScreen: [
      "What does a website cost?",
      "Straight answer: from $1,499. Essentials, typically 2–3 weeks. Professional from $3,499, typically 4–6 weeks. Custom from $9,500, typically 8+ weeks.",
      "Every line item, in writing. Fixed fee. The price doesn’t creep.",
      "Before you sign anything: a real mockup of your homepage.",
      "Don’t love it? Walk away.",
      "Old Saybrook IT Solutions. Websites for the shoreline, built to be found. Get a free homepage mockup.",
    ],
  },
  {
    slug: "shoreline",
    title: "Shoreline",
    idea: "A night chart of the shoreline towns. A lighthouse beam finds each one, then the chart tilts into the horizon and becomes the logo.",
    src: "/ads/shoreline-720x1280.mp4",
    poster: "/ads/shoreline-poster.jpg",
    width: 720,
    height: 1280,
    duration: 15,
    sound: false,
    format: "15 s · vertical 9:16 · 3D map",
    created: "2026-10-12",
    onScreen: [
      "Is your business on this map?",
      "I’m your local web designer.",
      "First: a free homepage mockup.",
      "Then: a fixed fee, in writing.",
      "Websites from $1,499.",
      "Old Saybrook IT Solutions. Websites for the shoreline, built to be found. Get a free homepage mockup.",
    ],
  },
  {
    slug: "horizon",
    title: "Horizon",
    idea: "One continuous shot: the logo’s lamp draws a single horizon line through every step, then the line becomes the logo.",
    src: "/ads/horizon-1280x720.mp4",
    poster: "/ads/horizon-poster.jpg",
    width: 1280,
    height: 720,
    duration: 29.5,
    sound: true,
    format: "29.5 s · widescreen 16:9 · original music",
    created: "2026-10-13",
    onScreen: [
      "Great business. Hard to find?",
      "I build websites for the shoreline: Madison, Clinton, Killingworth, Westbrook, Chester, Deep River, Essex, Old Saybrook, Lyme, Old Lyme, East Lyme.",
      "01, the call: a free 30-minute call. No charge, no obligation.",
      "02, the mockup: a real mockup of your homepage, before you sign anything.",
      "03, the price: one fixed price, in writing. Essentials from $1,499, Professional from $3,499, Custom from $9,500.",
      "04, launch day: you own it. Code, domain and hosting in your name. No lock-in.",
      "Old Saybrook IT Solutions. Websites for the shoreline, built to be found. Get a free homepage mockup.",
    ],
  },
];

/** Static examples: posts from the studio's own campaign (1080×1350). Alt text is the words on each. */
export const staticExampleAlts = {
  hook: "Static ad: “Great business. Hard to find?” over a night horizon. “I build fast, custom websites for small businesses in Old Saybrook and along the Connecticut shoreline.”",
  mockup: "Static ad: “A real mockup of your homepage, before you sign anything,” with a drawn browser window. Free. If you don’t love it, walk away.",
  ownIt: "Static ad: “You own it. Code, domain and hosting in your name. No lock-in,” with an open padlock.",
} as const;

/** "What every motion ad gets" on /ads: how the examples were made, promised for yours. */
export const adCraft = [
  "A hook in the first second, written to work with the sound off.",
  "Music and sound effects made for the ad and timed to the picture.",
  "Laid out inside each platform’s safe zones, so its captions and buttons don’t cover your words.",
] as const;

/** Questions on /ads (and in llms.txt). Plain strings: shown word for word. */
export const adFaq = [
  {
    q: "Do you run the ads for me?",
    a: "No. I make the ad; you post it or run it from your own Instagram, Facebook, TikTok, YouTube or Google account. Ad spend isn’t included, and the platform bills you for it directly.",
  },
  {
    q: "What do you need from me?",
    a: "Your offer or message, your logo, and any photos you want in it. I write the words from that, and you approve them before anything is final.",
  },
  {
    q: "Can I use the ad anywhere?",
    a: "Yes. The finished files are yours to post and run wherever you like, for as long as you like. The music is made for your ad, so there’s no music license to renew.",
  },
  {
    q: "Can you make a longer or widescreen ad, like Horizon?",
    a: "Yes. Those take longer to make, so they’re quoted on a free call instead of sold here.",
  },
  {
    q: "What if my ad isn’t a fit?",
    a: adTerms.refund,
  },
] as const;
