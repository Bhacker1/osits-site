import { work } from "@/content/work";
import { C, NAV_LINKS, RESTAURANT } from "./_demo/tokens";
import { OG_FONT } from "../../_og/assets";
import {
  OgBrowserFrame,
  OgChip,
  OgLabel,
  OgLockup,
  OgScene,
  renderOg,
} from "../../_og/scene";
import { NIGHT } from "../../_og/palette";

/**
 * Concept card (concept-A §7.5): the night frame with "Concept · fictional"
 * in lamp, a dashed frame (concepts are never solid), and the demo's first
 * screen drawn in miniature from the demo's own tokens: the same dusk scene
 * as the site's TidemarkPoster, no photo, nothing real presented as the
 * restaurant.
 */

const item = work.find((w) => w.slug === "the-tidemark")!;
// "…map. The restaurant is made up; the website works." → the last sentence, in two lines.
const lastSentence = item.summary.slice(item.summary.lastIndexOf(". ") + 2);
const [madeUp, works] = lastSentence.split("; ");

export const alt = `${item.title}, a concept website for a fictional restaurant. ${item.summary} Shown as the demo’s home page in a dashed browser frame labeled “Concept · fictional”.`;
// Literal config exports, as in the Next.js docs (read when the route is built).
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FRAME = { x: 520, y: 88, width: 608, bar: 36, body: 380 };
const NAV_H = 46;
const HERO_H = FRAME.body - NAV_H;

/** The demo hero backdrop (see _poster/scene.module.css), as one SVG. */
function DuskScene({ width, height }: { width: number; height: number }) {
  const hy = Math.round(height * 0.58);
  const sunX = Math.round(width * 0.71);
  const land = [
    [0, 100], [8, 92], [18, 84], [30, 78], [44, 75], [52, 75], [52, 46], [61, 18], [70, 46],
    [70, 56], [82, 56], [82, 75], [92, 73], [100, 72], [100, 100],
  ];
  const pw = width * 0.4;
  const ph = pw / 7;
  const px = width - pw;
  const py = hy - ph + 1;
  const pt = (x: number, y: number) => `${(px + (x / 100) * pw).toFixed(1)},${(py + (y / 100) * ph).toFixed(1)}`;
  const windows = [
    [54.5, 55], [59.8, 55], [65.1, 55], [73.6, 61], [78.2, 61],
  ];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#081629" />
          <stop offset="0.3" stopColor="#0f2440" />
          <stop offset="0.54" stopColor="#1d3354" />
          <stop offset="0.76" stopColor="#3b4064" />
          <stop offset="0.92" stopColor="#5d4a68" />
          <stop offset="1" stopColor="#7a5670" />
        </linearGradient>
        <radialGradient id="sun" cx={sunX} cy={hy} r={width * 0.34} gradientUnits="userSpaceOnUse" gradientTransform={`translate(${sunX} ${hy}) scale(1 0.72) translate(${-sunX} ${-hy})`}>
          <stop offset="0" stopColor="#ffe2b2" stopOpacity="0.95" />
          <stop offset="0.22" stopColor="#f3a670" stopOpacity="0.66" />
          <stop offset="0.5" stopColor="#b06670" stopOpacity="0.32" />
          <stop offset="0.76" stopColor="#b06670" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#34385a" />
          <stop offset="0.12" stopColor="#1f2d4b" />
          <stop offset="0.4" stopColor="#142640" />
          <stop offset="1" stopColor="#0b1a2f" />
        </linearGradient>
        <radialGradient id="waterGlow" cx={sunX} cy={hy} r={width * 0.26} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#eca070" stopOpacity="0.4" />
          <stop offset="0.75" stopColor="#eca070" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hz" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffdeb8" stopOpacity="0.1" />
          <stop offset="0.71" stopColor="#ffe8c8" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffdeb8" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id="scrimLeft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#060e1a" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#060e1a" stopOpacity="0.22" />
          <stop offset="0.62" stopColor="#060e1a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="scrimBottom" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#060e1a" stopOpacity="0.62" />
          <stop offset="0.46" stopColor="#060e1a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width={width} height={hy} fill="url(#sky)" />
      <rect x="0" y="0" width={width} height={hy} fill="url(#sun)" />
      <circle cx={sunX} cy={hy + 4} r={width * 0.024} fill="#fff5df" />
      <rect x="0" y={hy} width={width} height={height - hy} fill="url(#water)" />
      <rect x="0" y={hy} width={width} height={height - hy} fill="url(#waterGlow)" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect
          key={i}
          x={sunX - width * (0.05 - i * 0.004)}
          y={hy + 6 + i * 9}
          width={width * (0.1 - i * 0.008)}
          height="2"
          fill="#ffe2b4"
          fillOpacity={0.62 - i * 0.07}
        />
      ))}
      <rect x="0" y={hy} width={width} height="1" fill="url(#hz)" />
      <polygon points={land.map(([x, y]) => pt(x!, y!)).join(" ")} fill="#06101d" />
      {windows.map(([x, y]) => (
        <rect
          key={x}
          x={px + (x! / 100) * pw}
          y={py + (y! / 100) * ph}
          width={pw * 0.024}
          height={ph * 0.13}
          fill="#ffd89c"
        />
      ))}
      <rect x="0" y="0" width={width} height={height} fill="url(#scrimLeft)" />
      <rect x="0" y="0" width={width} height={height} fill="url(#scrimBottom)" />
    </svg>
  );
}

/** The demo's first screen in miniature: nav + dusk hero + headline. */
function Poster({ width }: { width: number }) {
  const small = { fontSize: 13, fontWeight: 400, color: C.inkSub } as const;
  return (
    <div style={{ display: "flex", flexDirection: "column", width, height: FRAME.body }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: NAV_H,
          paddingLeft: 18,
          paddingRight: 14,
          backgroundColor: C.bg,
          borderBottom: `1px solid ${C.line}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 24,
              height: 24,
              borderRadius: 999,
              backgroundColor: C.navy,
              color: C.bg,
              fontFamily: OG_FONT.italic,
              fontStyle: "italic",
              fontSize: 14,
            }}
          >
            {RESTAURANT.initial}
          </div>
          <span style={{ fontFamily: OG_FONT.italic, fontStyle: "italic", fontSize: 19, color: C.ink }}>
            {RESTAURANT.name}
          </span>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {NAV_LINKS.map((l) => (
            <span key={l.id} style={small}>
              {l.label}
            </span>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            padding: "5px 12px",
            borderRadius: 999,
            backgroundColor: C.ink,
            color: C.bg,
            fontSize: 13,
          }}
        >
          Reserve
        </div>
      </div>
      <div style={{ position: "relative", display: "flex", width, height: HERO_H }}>
        <DuskScene width={width} height={HERO_H} />
        <div style={{ position: "absolute", left: 22, bottom: 24, display: "flex", flexDirection: "column", color: C.cream }}>
          <span style={{ fontSize: 13, letterSpacing: 2.4, textTransform: "uppercase", color: "rgba(251, 243, 228, 0.88)" }}>
            {RESTAURANT.tagline.replace(/\.$/, "")}
          </span>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 10 }}>
            {RESTAURANT.headline.map((line) => (
              <span
                key={line}
                style={{ fontFamily: OG_FONT.italic, fontStyle: "italic", fontSize: 36, lineHeight: 1.04, letterSpacing: -0.5 }}
              >
                {line}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <span style={{ display: "flex", padding: "6px 14px", borderRadius: 999, backgroundColor: C.bg, color: C.ink, fontSize: 13 }}>
              Reserve a table
            </span>
            <span
              style={{
                display: "flex",
                padding: "6px 14px",
                borderRadius: 999,
                border: "1px solid rgba(251, 243, 228, 0.45)",
                color: C.cream,
                fontSize: 13,
              }}
            >
              Tonight’s menu
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function OpenGraphImage() {
  const horizon = FRAME.y + FRAME.bar + FRAME.body + 30;
  return renderOg(
    <OgScene geometry={{ horizon, beaconX: 1148, ringX: 150, ringR: 250, beamAngle: null, reflection: 44 }}>
      <div style={{ position: "absolute", left: 72, top: 60, display: "flex" }}>
        <OgLockup />
      </div>

      <div style={{ position: "absolute", left: 72, top: 168, width: 420, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex" }}>
          <OgChip kind="concept" size={18}>
            Concept · fictional restaurant
          </OgChip>
        </div>
        <span style={{ marginTop: 26, fontSize: 60, fontWeight: 600, lineHeight: 1.02, letterSpacing: -1.8 }}>
          {item.title}
        </span>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 14,
            fontFamily: OG_FONT.italic,
            fontStyle: "italic",
            fontSize: 34,
            lineHeight: 1.12,
            letterSpacing: -0.3,
            color: NIGHT.lamp,
          }}
        >
          <span>{`${madeUp};`}</span>
          <span>{works}</span>
        </div>
      </div>

      <div style={{ position: "absolute", left: FRAME.x, top: FRAME.y, display: "flex" }}>
        <OgBrowserFrame width={FRAME.width} height={FRAME.bar + FRAME.body} barHeight={FRAME.bar} concept>
          <Poster width={FRAME.width} />
        </OgBrowserFrame>
      </div>

      <OgLabel size={19} style={{ position: "absolute", left: 72, top: horizon + 30 }}>
        Click through the menu and book a table
      </OgLabel>
    </OgScene>,
  );
}
