import { owner, site } from "@/content/site";
import { OG_FONT, imageDataUrl } from "@/app/_og/assets";
import { OgCover, OgLabel, OgMark, OgScene, renderOg } from "@/app/_og/scene";
import { NIGHT } from "@/app/_og/palette";

/**
 * /about card (concept-A §7.5): portrait-2 in its own daylight (no night
 * grading, concept-A §2.7), the owner's name, and the studio in the lit
 * italic voice.
 */

const PORTRAIT = "public/img/beni-portrait-2.jpg";
const PORTRAIT_SIZE = { width: 1350, height: 1800 };

export const alt = `${owner.name}, ${owner.role.toLowerCase()} of ${site.name}, standing by the water on a clear evening in a white shirt, dark vest and tie.`;
// Literal config exports, as in the Next.js docs (read when the route is built).
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PHOTO = { x: 764, y: 64, width: 364, height: 455 }; // 4:5

export default async function OpenGraphImage() {
  const portrait = await imageDataUrl(PORTRAIT);
  const horizon = PHOTO.y + PHOTO.height + 30;
  return renderOg(
    <OgScene geometry={{ horizon, beaconX: 1148, ringX: 150, ringR: 250, beamAngle: null, reflection: 40 }}>
      <div style={{ position: "absolute", left: 72, top: 60, display: "flex", alignItems: "center", gap: 14 }}>
        <OgMark width={44} />
        <OgLabel size={20} color={NIGHT.lamp}>
          About
        </OgLabel>
      </div>

      <div style={{ position: "absolute", left: 72, top: 214, display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 84, fontWeight: 600, lineHeight: 1, letterSpacing: -2.5, color: NIGHT.moonlight }}>
          {owner.name}
        </span>
        <span
          style={{
            marginTop: 14,
            fontFamily: OG_FONT.italic,
            fontStyle: "italic",
            fontSize: 44,
            lineHeight: 1.1,
            letterSpacing: -0.4,
            color: NIGHT.lamp,
          }}
        >
          {site.name}
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          left: PHOTO.x,
          top: PHOTO.y,
          display: "flex",
          borderRadius: 20,
          boxShadow: "0 24px 60px -24px rgba(0, 0, 0, 0.75)",
        }}
      >
        <OgCover src={portrait} natural={PORTRAIT_SIZE} width={PHOTO.width} height={PHOTO.height} focus={{ x: 0.47, y: 0.12 }} zoom={1.5} radius={20} />
      </div>

      <OgLabel size={19} style={{ position: "absolute", left: 72, top: horizon + 30 }}>
        {`${owner.role} · I design and build every site myself`}
      </OgLabel>
    </OgScene>,
  );
}
