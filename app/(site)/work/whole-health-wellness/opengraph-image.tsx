import { KIND_LABEL, whw, workBySlug } from "@/content/work";
import { site } from "@/content/site";
import { imageDataUrl } from "@/app/_og/assets";
import {
  OgBrowserFrame,
  OgChip,
  OgCover,
  OgHeadline,
  OgLabel,
  OgLockup,
  OgScene,
  renderOg,
} from "@/app/_og/scene";
import { NIGHT } from "@/app/_og/palette";

/**
 * Case-study card: the real homepage screenshot in a browser frame with the
 * address where her site answers (content/work.ts → externalLabel, which
 * follows WHW_GATES), on the night scene. Gated by the client's consent
 * exactly like the page: if content/work.ts → consent.granted is false,
 * workBySlug() returns nothing and this renders a generic work card that
 * neither names nor shows the client.
 */

const SLUG = "whole-health-wellness";
const SHOT = "app/_media/work/whole-health-wellness/home-desktop.jpg";
const SHOT_SIZE = { width: 2880, height: 1800 };

const item = workBySlug(SLUG);
const clientName = whw.client.split(",")[0]!.trim();
const possessive = (name: string) => (name.endsWith("s") ? `${name}’` : `${name}’s`);

export const alt = item
  ? `Case study: ${item.title}. The ${item.title} homepage on desktop, with ${possessive(clientName)} portrait beside the headline, shown in a browser frame at ${item.externalLabel ?? "its web address"}.`
  : `Real work, labeled honestly: websites and products by ${site.name}, each labeled for what it is.`;
// Literal config exports, as in the Next.js docs (read when the route is built).
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FRAME = { x: 500, y: 88, width: 628, bar: 36 };
// Inside the 1px frame border; the screenshot's own 16:10, so nothing is cropped.
const IMAGE_W = FRAME.width - 2;
const IMAGE_H = Math.round((IMAGE_W * SHOT_SIZE.height) / SHOT_SIZE.width);

export default async function OpenGraphImage() {
  if (!item) {
    return renderOg(
      <OgScene geometry={{ horizon: 468, beaconX: 1080, ringX: 150, ringR: 262, beamAngle: -103 }}>
        <div style={{ position: "absolute", left: 72, top: 60, display: "flex" }}>
          <OgLockup />
        </div>
        <OgHeadline plain="Real work," lit="labeled honestly." size={76} style={{ position: "absolute", left: 68, top: 214 }} />
        <OgLabel size={21} style={{ position: "absolute", left: 72, top: 526 }}>
          {`Work · ${site.town}, ${site.stateAbbr}`}
        </OgLabel>
      </OgScene>,
    );
  }

  const shot = await imageDataUrl(SHOT);
  // "Whole Health Wellness" → "Whole Health" + the lit last word.
  const cut = item.title.lastIndexOf(" ");
  const horizon = FRAME.y + FRAME.bar + IMAGE_H + 30;

  return renderOg(
    <OgScene geometry={{ horizon, beaconX: 1148, ringX: 150, ringR: 250, beamAngle: null, reflection: 44 }}>
      <div style={{ position: "absolute", left: 72, top: 60, display: "flex" }}>
        <OgLockup />
      </div>

      <div style={{ position: "absolute", left: 72, top: 176, width: 380, display: "flex", flexDirection: "column" }}>
        <OgLabel size={20} color={NIGHT.lamp}>
          Case study
        </OgLabel>
        <OgHeadline plain={item.title.slice(0, cut)} lit={item.title.slice(cut + 1)} size={56} style={{ marginTop: 18 }} />
        <div style={{ display: "flex", marginTop: 28 }}>
          <OgChip kind="client" size={18}>
            {KIND_LABEL.client}
          </OgChip>
        </div>
      </div>

      <div style={{ position: "absolute", left: FRAME.x, top: FRAME.y, display: "flex" }}>
        <OgBrowserFrame width={FRAME.width} height={FRAME.bar + IMAGE_H + 2} barHeight={FRAME.bar} url={item.externalLabel}>
          <OgCover src={shot} natural={SHOT_SIZE} width={IMAGE_W} height={IMAGE_H} radius={15} corners="bottom" />
        </OgBrowserFrame>
      </div>

      <OgLabel size={19} style={{ position: "absolute", left: 72, top: horizon + 30 }}>
        {item.meta.slice(0, 3).join(" · ")}
      </OgLabel>
    </OgScene>,
  );
}
