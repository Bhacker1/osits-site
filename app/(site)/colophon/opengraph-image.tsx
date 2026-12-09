import { site } from "@/content/site";
import { OgHeadline, OgLabel, OgLockup, OgScene, renderOg } from "@/app/_og/scene";
import { NIGHT, alpha } from "@/app/_og/palette";
import { budgets } from "./_spec";

/**
 * /colophon card: the H1 and a small spec sheet (the privacy stance and the
 * main performance budget, labeled as a target).
 */

const lcp = budgets[0]!;
const ROWS: [string, string][] = [
  ["Analytics", "None"],
  ["Cookies", "None"],
  ["Third-party scripts", "None"],
  ["Main content, target", lcp.target],
];

export const alt = `How this site is built: the spec sheet for ${site.name}. ${ROWS.map(([k, v]) => `${k}: ${v}`).join(". ")}.`;
// Literal config exports, as in the Next.js docs (read when the route is built).
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CARD = { x: 648, y: 112, width: 480 };
const ROW_H = 88;

export default async function OpenGraphImage() {
  const horizon = CARD.y + ROW_H * ROWS.length + 44;
  return renderOg(
    <OgScene geometry={{ horizon, beaconX: 1148, ringX: 150, ringR: 250, beamAngle: null, reflection: 40 }}>
      <div style={{ position: "absolute", left: 72, top: 60, display: "flex" }}>
        <OgLockup />
      </div>

      <div style={{ position: "absolute", left: 72, top: 196, display: "flex", flexDirection: "column" }}>
        <OgLabel size={20} color={NIGHT.lamp}>
          Colophon
        </OgLabel>
        <OgHeadline plain="How this site" lit="is built." size={72} style={{ marginTop: 18 }} />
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
        }}
      >
        {ROWS.map(([term, value], i) => (
          <div
            key={term}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: ROW_H,
              paddingLeft: 30,
              paddingRight: 30,
              borderTop: i === 0 ? "none" : `1px solid ${NIGHT.hairline}`,
            }}
          >
            <OgLabel size={18} color={NIGHT.fog}>
              {term}
            </OgLabel>
            <span style={{ flexShrink: 0, whiteSpace: "nowrap", fontSize: 34, fontWeight: 600, letterSpacing: -0.8, color: NIGHT.moonlight }}>
              {value}
            </span>
          </div>
        ))}
      </div>

      <OgLabel size={19} style={{ position: "absolute", left: 72, top: horizon + 30 }}>
        The page shows how to check them
      </OgLabel>
    </OgScene>,
  );
}
