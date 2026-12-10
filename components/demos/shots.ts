import type { StaticImageData } from "next/image";
import saltHayHome from "@/app/_media/demos/salt-hay/home.jpg";
import saltHayOwner from "@/app/_media/demos/salt-hay/owner.jpg";
import slackTideHome from "@/app/_media/demos/slack-tide/home.jpg";
import slackTideOwner from "@/app/_media/demos/slack-tide/owner.jpg";
import burrBevelHome from "@/app/_media/demos/burr-and-bevel/home.jpg";
import burrBevelOwner from "@/app/_media/demos/burr-and-bevel/owner.jpg";

/**
 * Captures of the live demos' own pages (1440×900 window), taken from a
 * production build on the date below. They are pictures of working pages in
 * this same site, not mockups: /demos/<slug> and /demos/<slug>/owner.
 */
export const DEMO_SHOTS_CAPTURED_ON = "2026-12-09";

export type DemoShots = {
  home: StaticImageData;
  homeAlt: string;
  owner: StaticImageData;
  ownerAlt: string;
};

export const demoShots: Record<string, DemoShots> = {
  "salt-hay": {
    home: saltHayHome,
    homeAlt: "The Salt Hay Oyster Co. home page: a large serif headline about oysters pulled the morning after you order, a drawing of an oyster shell, and buttons to shop the harvest or start a farm share.",
    owner: saltHayOwner,
    ownerAlt: "The owner’s side of Salt Hay Oyster Co.: the day’s order count, dozens to pull and takings, a list of pickups by time window, and a harvest sheet by oyster variety.",
  },
  "slack-tide": {
    home: slackTideHome,
    homeAlt: "The Slack Tide Bouldering home page: an orange notice bar about a wall reset, a bold headline, a drawing of a climbing wall with holds, and buttons to plan a first visit or see the wall.",
    owner: slackTideOwner,
    ownerAlt: "The owner’s side of Slack Tide Bouldering: the front desk, with today’s expected climbers by class, whether each waiver is on file, check-in buttons, and the latest bookings from the website.",
  },
  "burr-and-bevel": {
    home: burrBevelHome,
    homeAlt: "The Burr & Bevel home page: a condensed headline, “Knives and tools, sharpened while you wait”, beside a panel listing the sharpening van’s five weekly stops and hours.",
    owner: burrBevelOwner,
    ownerAlt: "The owner’s side of Burr & Bevel: sharpening requests arriving as emails with each item, price and stop, and a count of requests per stop for the week.",
  },
};
