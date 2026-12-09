import { guarantees, ongoing, tiers } from "@/content/pricing";
import { OG_FONT } from "@/app/_og/assets";
import { OgHeadline, OgLabel, OgLockup, OgScene, renderOg } from "@/app/_og/scene";
import { NIGHT, alpha } from "@/app/_og/palette";

/**
 * /pricing card: "Plain prices. Fixed fees." and the three from-prices,
 * straight from content/pricing.ts, as a rate card (one container split by
 * hairlines; the recommended package marked by a 2px lamp edge and a label,
 * as on the site).
 */

export const alt = `Plain prices, fixed fees: ${tiers.map((t) => `${t.name} from ${t.priceLabel}`).join(", ")}. Care plans from ${ongoing.carePlanLabel}.`;
// Literal config exports, as in the Next.js docs (read when the route is built).
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fixedFee = guarantees.find((g) => g.id === "fixed")!.title.replace(/\.$/, "");

const CARD = { x: 632, y: 112, width: 496 };
const ROW_H = 118;

export default async function OpenGraphImage() {
  const horizon = CARD.y + ROW_H * tiers.length + 44;
  return renderOg(
    <OgScene geometry={{ horizon, beaconX: 1148, ringX: 150, ringR: 250, beamAngle: null, reflection: 40 }}>
      <div style={{ position: "absolute", left: 72, top: 60, display: "flex" }}>
        <OgLockup />
      </div>

      <div style={{ position: "absolute", left: 72, top: 196, display: "flex", flexDirection: "column" }}>
        <OgLabel size={20} color={NIGHT.lamp}>
          Pricing
        </OgLabel>
        <OgHeadline plain="Plain prices." lit="Fixed fees." size={72} style={{ marginTop: 18 }} />
      </div>

      <div
        style={{
          position: "absolute",
          left: CARD.x,
          top: CARD.y,
          width: CARD.width,
          display: "flex",
          flexDirection: "column",
          borderRadius: 16,
          border: `1px solid ${NIGHT.hairline}`,
          backgroundColor: alpha(NIGHT.harbor, 0.88),
          overflow: "hidden",
        }}
      >
        {tiers.map((t, i) => (
          <div
            key={t.id}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: ROW_H,
              paddingLeft: 32,
              paddingRight: 32,
              borderTop: i === 0 ? "none" : `1px solid ${NIGHT.hairline}`,
            }}
          >
            {t.recommended ? (
              <div
                style={{ position: "absolute", left: 0, top: 18, bottom: 18, width: 2, backgroundColor: NIGHT.lamp, display: "flex" }}
              />
            ) : null}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.4, color: NIGHT.moonlight }}>{t.name}</span>
              {t.recommended ? (
                <OgLabel size={16} color={NIGHT.lamp}>
                  Recommended
                </OgLabel>
              ) : (
                <OgLabel size={16} color={NIGHT.fog}>
                  {t.timeline}
                </OgLabel>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <OgLabel size={16} color={NIGHT.fog}>
                From
              </OgLabel>
              <span
                style={{
                  fontFamily: OG_FONT.sans,
                  fontSize: 46,
                  fontWeight: 600,
                  letterSpacing: -1.4,
                  color: NIGHT.moonlight,
                }}
              >
                {t.priceLabel}
              </span>
            </div>
          </div>
        ))}
      </div>

      <OgLabel size={19} style={{ position: "absolute", left: 72, top: horizon + 30 }}>
        {`${fixedFee} · Care plans from ${ongoing.carePlanLabel}`}
      </OgLabel>
    </OgScene>,
  );
}
