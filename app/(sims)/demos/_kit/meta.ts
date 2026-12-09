import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE } from "@/lib/metadata";
import { brand } from "@/content/brand";
import type { SimInfo } from "./types";

/**
 * Metadata for a simulation's root layout. Simulations are never indexed
 * (the business does not exist), their tab titles are the business's own,
 * and a shared link shows the studio's card, saying what it is.
 */
export function simMetadata(sim: SimInfo, description: string): Metadata {
  const shareTitle = `${sim.name}: a working simulation by ${brand.name}`;
  return {
    // `absolute` keeps the studio's own title template off the simulation's home page.
    title: { absolute: sim.name, default: sim.name, template: `%s · ${sim.name}` },
    description,
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: brand.name,
      title: shareTitle,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [DEFAULT_OG_IMAGE] },
  };
}
