import type { StaticImageData } from "next/image";
import { work, type Shot } from "@/content/work";
import whwHomeDesktop from "@/app/_media/work/whole-health-wellness/home-desktop.jpg";
import whwHomeMobile from "@/app/_media/work/whole-health-wellness/home-mobile.jpg";
import whwServicesDesktop from "@/app/_media/work/whole-health-wellness/services-desktop.jpg";
import whwTrainingDesktop from "@/app/_media/work/whole-health-wellness/training-desktop.jpg";
import leadforgeStoreHeadline from "../_media/leadforge-store-headline.jpg";
import leadforgeStoreHeadlineCard from "../_media/leadforge-store-headline-card.jpg";
import decadeHomeDesktop from "@/app/_media/work/the-decade/home-desktop.jpg";

/**
 * Every screenshot shown on /work and the case studies, with alt text that
 * describes what is actually in the capture (checked against each image).
 * All were captured on the same day; the date is printed under each one.
 *
 * Whole Health Wellness, phones: whole-health-wellness/home-mobile.jpg is her
 * home page at a true 390 × 844 layout viewport (device pixel ratio 3, so
 * 1170 × 2532), taken after the page's entrance animations had finished.
 * WorkShot art-directs it: phones get this capture, cropped from the top to
 * whole blocks of her page (the ratios below), and wider screens get the
 * desktop capture. One alt text serves both, so it only describes what both
 * show.
 *
 * Whole Health Wellness, addresses: the bars show her site where every page
 * answers (content/work.ts → WHW_URL; her own domain serves only the root
 * until it is attached to the deployment).
 *
 * LeadForge: app/work/_media/leadforge-store-headline.jpg is a straight crop
 * (rows 365–955, columns 480–2400, no other edits) of
 * app/_media/work/leadforge/store-home-desktop.jpg, and
 * leadforge-store-headline-card.jpg is its centred part (columns 690–2190)
 * for the /work card. Both hold the headline only. The rest of the capture
 * (the paragraph under the headline, a price on the buy button, the store's
 * own "1,380 tests" line) isn't shown: the product isn't on sale, and SPEC §5
 * uses the counted test numbers instead. The caption says it's cropped.
 * No URL either while it's pre-launch: the store isn't taking orders, so the
 * bar carries a label instead of an address.
 */

export type ScreenshotShot = Shot & {
  image: StaticImageData;
  /** Art direction: the capture phones get instead, and the frame ratio it's cropped to (top-anchored). */
  mobile?: { image: StaticImageData; aspect: string };
};

const CAPTURED_ON = "2026-09-22";

const whwItem = work.find((w) => w.slug === "whole-health-wellness");
const whwUrl = whwItem?.externalUrl ?? "";
const decadeUrl = work.find((w) => w.slug === "the-decade")?.externalUrl ?? "";
const leadforgeItem = work.find((w) => w.slug === "leadforge");
const leadforgeLive = leadforgeItem?.status === "live" && Boolean(leadforgeItem.externalUrl);

/** Paths checked against the client's project (src/app/services, src/app/personal-training). */
const onWhw = (path: string) => `${whwUrl.replace(/\/$/, "")}${path}`;

/**
 * Crops of the phone capture, in CSS px of the 390px layout (see above):
 * 0–440 ends between her introduction and the credential chips; 0–750 ends
 * after "Read my story", just above her portrait.
 */
const WHW_MOBILE_CARD = "390 / 440";
const WHW_MOBILE_HERO = "390 / 750";

/** Both LeadForge crops show the same part of the same capture. */
const leadforgeCrop = {
  url: leadforgeLive ? leadforgeItem?.externalUrl : undefined,
  barLabel: leadforgeLive ? undefined : "LeadForge store · pre-launch",
  capturedOn: CAPTURED_ON,
  caption: "The store’s home page before launch, cropped to its headline. It isn’t taking orders yet.",
  alt: "The LeadForge store’s home page on desktop, cropped to its headline, “Every lead arrives with the evidence attached.”",
};

const whwHomeBase = {
  image: whwHomeDesktop,
  url: whwUrl,
  capturedOn: CAPTURED_ON,
  caption: "The homepage.",
};

export const shots = {
  /** /work card: phones see the capture down to the end of her introduction. */
  whwHome: {
    id: "whw-home",
    ...whwHomeBase,
    mobile: { image: whwHomeMobile, aspect: WHW_MOBILE_CARD },
    alt: "Whole Health Wellness homepage: the headline “Hi, I’m Jennifer Higgins.” and a short introduction to her counseling practice in Old Saybrook.",
  },
  /** Case-study hero: phones see her whole first screen, down to both buttons. */
  whwHomeHero: {
    id: "whw-home-hero",
    ...whwHomeBase,
    mobile: { image: whwHomeMobile, aspect: WHW_MOBILE_HERO },
    alt: "Whole Health Wellness homepage: the headline “Hi, I’m Jennifer Higgins.”, a short introduction to her counseling practice in Old Saybrook, and buttons to book a free consultation and to read her story.",
  },
  whwServices: {
    id: "whw-services",
    image: whwServicesDesktop,
    url: onWhw("/services"),
    capturedOn: CAPTURED_ON,
    caption: "Services: one card per service, each leading to its own page.",
    alt: "The Whole Health Wellness services page on desktop: the headline “Care built around the whole you.” above a card for integrative mental health counseling, with a short description on the left and what it includes on the right.",
  },
  whwTraining: {
    id: "whw-training",
    image: whwTrainingDesktop,
    url: onWhw("/personal-training"),
    capturedOn: CAPTURED_ON,
    caption: "Personal training: a card for each trainer, each leading to their own page.",
    alt: "The Whole Health Wellness personal-training page on desktop: the headline “Strength, coached properly.” and a short introduction above two trainer cards, each with a photo.",
  },
  leadforgeStore: { id: "leadforge-store", image: leadforgeStoreHeadline, ...leadforgeCrop },
  leadforgeStoreCard: { id: "leadforge-store-card", image: leadforgeStoreHeadlineCard, ...leadforgeCrop },
  decadeHome: {
    id: "decade-home",
    image: decadeHomeDesktop,
    url: decadeUrl,
    capturedOn: CAPTURED_ON,
    caption: "The opening screen.",
    alt: "THE DECADE’s opening screen on desktop: the title in large type, with “DECADE” in a green-to-red gradient, above the line “How technology changed America, 2000 to 2010.”",
  },
} satisfies Record<string, ScreenshotShot>;
