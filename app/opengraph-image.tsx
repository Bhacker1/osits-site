import { site } from "@/content/site";
import { tiers } from "@/content/pricing";
import { OgHeadline, OgLabel, OgLockup, OgScene, renderOg } from "./_og/scene";
import { NIGHT } from "./_og/palette";

/**
 * Home / site-wide Open Graph card (concept-A §7.5): the hero scene at card
 * scale, the tagline as the H1 (lit line in Fraunces Italic), and a chart
 * label with the town and the price floor. Prerendered at build.
 */

const fromPrice = [...tiers].sort((a, b) => a.fromPrice - b.fromPrice)[0]!.priceLabel;
// "Websites for the shoreline, built to be found." → the plain line + the lit line.
const cut = site.tagline.indexOf(", ") + 1;
const plain = site.tagline.slice(0, cut);
const lit = site.tagline.slice(cut).trim();

export const alt = `${site.name}: ${site.tagline} Web design in ${site.town}, ${site.state}, with fixed prices from ${fromPrice}.`;
// Literal config exports, as in the Next.js docs (read when the route is built).
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return renderOg(
    <OgScene geometry={{ horizon: 468, beaconX: 1080, ringX: 150, ringR: 262, beamAngle: -103 }}>
      <div style={{ position: "absolute", left: 72, top: 60, display: "flex" }}>
        <OgLockup />
      </div>
      <OgHeadline plain={plain} lit={lit} size={76} style={{ position: "absolute", left: 68, top: 214 }} />
      <OgLabel size={21} color={NIGHT.fog} style={{ position: "absolute", left: 72, top: 526 }}>
        {`Web design · ${site.town}, ${site.stateAbbr} · Fixed prices from ${fromPrice}`}
      </OgLabel>
    </OgScene>,
  );
}
