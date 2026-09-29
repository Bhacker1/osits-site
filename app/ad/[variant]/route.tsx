import type { ReactNode } from "react";
import { availability, owner, site } from "@/content/site";
import { guarantees, tiers } from "@/content/pricing";
import { promises } from "@/content/process";
import { meta } from "@/content/meta";
import { getAvailability } from "@/lib/availability";
import { OG_FONT } from "../../_og/assets";
import { DAY, NIGHT, alpha } from "../../_og/palette";
import { OgHeadline, OgLabel, OgLockup, OgScene, renderOg } from "../../_og/scene";

export const runtime = "nodejs";
// Rendered once at build (fonts and content are read from the repo then).
export const dynamic = "force-static";
// Only the variants from generateStaticParams exist. Any other /ad/<name>
// 404s from the router, without running the handler or writing a new cache
// entry per unknown URL.
export const dynamicParams = false;

/**
 * Static ad images at native ad-platform sizes, in the Night Harbor system.
 * Open one in a browser and save it as a PNG. Not indexed (robots.ts
 * disallows /ad/) and not in the sitemap.
 *
 *   /ad/identity   1080×1080  square: the mark at harbor scale
 *   /ad/editorial  1080×1350  4:5 feed: the headline and what you get
 *   /ad/landscape  1200×628   link-share / feed banner
 *   /ad/story      1080×1920  vertical story
 *   /ad/light      1080×1350  day surface: the three prices
 *
 * Every claim comes from content/*.ts: prices from content/pricing.ts, the
 * company line from content/site.ts, and the availability line from
 * getAvailability(). An ad lives on a platform for weeks, so the line only
 * appears in the dateless "open" mode ("Taking new projects"): never a
 * computed start month, a season or a slot count.
 */

const [plainLine, litLine] = (() => {
  const cut = site.tagline.indexOf(", ") + 1;
  return [site.tagline.slice(0, cut), site.tagline.slice(cut).trim()];
})();
const fromPrice = [...tiers].sort((a, b) => a.fromPrice - b.fromPrice)[0]!.priceLabel;
const PLACE = `Web design · ${site.town}, ${site.stateAbbr}`;
const CTA = "Get a free homepage mockup";
const MOCKUP_LINE = "See your new homepage before you pay a cent.";
const TRUST = [
  `Registered ${site.stateAbbr} LLC, est. ${meta.foundingYear}`,
  guarantees.find((g) => g.id === "fixed")?.title.replace(/\.$/, ""),
  promises.find((p) => p.promise === "Yours to keep")?.promise,
  `Straight to ${owner.firstName}`,
].filter((t): t is string => Boolean(t));
// The story ad sets the plain line on two lines: "Websites for" / "the shoreline,".
const plainWords = plainLine.split(" ");
const storyLines = [plainWords.slice(0, 2).join(" "), plainWords.slice(2).join(" ")];

/* ------------------------------------------------------------ pieces */

function Availability({ size = 20 }: { size?: number }) {
  if (availability.mode !== "open") return null;
  const a = getAvailability();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: Math.round(size * 0.6) }}>
      <div
        style={{
          display: "flex",
          width: Math.round(size * 0.45),
          height: Math.round(size * 0.45),
          borderRadius: 999,
          backgroundColor: NIGHT.starboard,
          boxShadow: `0 0 0 ${Math.round(size * 0.18)}px ${alpha(NIGHT.starboard, 0.18)}`,
        }}
      />
      <OgLabel size={size} color={NIGHT.moonlight}>
        {a.label}
      </OgLabel>
    </div>
  );
}

function Pill({ children, size = 22, day = false }: { children: ReactNode; size?: number; day?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: Math.round(size * 0.5),
        padding: `${Math.round(size * 0.72)}px ${Math.round(size * 1.3)}px`,
        borderRadius: 999,
        backgroundColor: day ? DAY.ink : NIGHT.lamp,
        color: day ? DAY.sail : NIGHT.abyss,
        fontSize: size,
        fontWeight: 600,
        letterSpacing: -0.005 * size,
        boxShadow: day ? "0 12px 28px -14px rgba(10, 23, 38, 0.5)" : `0 10px 32px -12px ${alpha(NIGHT.lamp, 0.5)}`,
      }}
    >
      <span>{children}</span>
      <span>→</span>
    </div>
  );
}

function Domain({ size = 18, color = NIGHT.fog }: { size?: number; color?: string }) {
  return (
    <OgLabel size={size} color={color} style={{ textTransform: "none", letterSpacing: 0.02 * size }}>
      {site.customDomain}
    </OgLabel>
  );
}

function TrustList({ size = 24, color = NIGHT.fog }: { size?: number; color?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: Math.round(size * 0.55) }}>
      {TRUST.map((t) => (
        <div key={t} style={{ display: "flex", alignItems: "center", gap: Math.round(size * 0.6) }}>
          <div style={{ display: "flex", width: Math.round(size * 0.9), height: 1.5, backgroundColor: alpha(NIGHT.lamp, 0.7) }} />
          <span style={{ fontSize: size, color }}>{t}</span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ variants */

/** 1. IDENTITY 1080×1080: the mark drawn at harbor scale, the name under it. */
function renderIdentity() {
  const W = 1080;
  const H = 1080;
  // Mark geometry (viewBox 36×24) at 22× — ring r 8.5, line 11→32, beacon at 32.
  const k = 22;
  const ox = (W - 36 * k) / 2 + 20;
  const cy = 470;
  const rx = ox + 11 * k;
  const bx = ox + 32 * k;
  return (
    <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", backgroundColor: NIGHT.abyss, backgroundImage: `linear-gradient(180deg, ${NIGHT.abyss} 0%, #07111F 40%, #0B1B2E 60%, ${NIGHT.abyss} 100%)`, color: NIGHT.moonlight, fontFamily: OG_FONT.sans }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="line" gradientUnits="userSpaceOnUse" x1={rx} y1={cy} x2={bx} y2={cy}>
            <stop offset="0" stopColor={NIGHT.moonlight} stopOpacity="0.55" />
            <stop offset="1" stopColor={NIGHT.moonlight} stopOpacity="0.95" />
          </linearGradient>
          <radialGradient id="glow">
            <stop offset="0" stopColor={NIGHT.lamp} stopOpacity="0.55" />
            <stop offset="0.35" stopColor={NIGHT.lamp} stopOpacity="0.16" />
            <stop offset="1" stopColor={NIGHT.lamp} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="refl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={NIGHT.lamp} stopOpacity="0.4" />
            <stop offset="1" stopColor={NIGHT.lamp} stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx={rx} cy={cy} r={8.5 * k} fill="none" stroke={NIGHT.moonlight} strokeOpacity="0.9" strokeWidth="3" />
        <line x1={rx} y1={cy} x2={bx} y2={cy} stroke="url(#line)" strokeWidth="3" strokeLinecap="round" />
        <circle cx={bx} cy={cy} r="120" fill="url(#glow)" />
        <rect x={bx - 1.5} y={cy + 30} width="3" height="140" fill="url(#refl)" />
        <circle cx={bx} cy={cy} r={2.4 * k * 0.5} fill={NIGHT.lamp} />
        <circle cx={bx} cy={cy} r={2.4 * k * 0.22} fill={NIGHT.filament} />
      </svg>

      <div style={{ position: "absolute", left: 80, right: 80, top: 72, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <OgLabel size={22}>{PLACE}</OgLabel>
        <Availability size={20} />
      </div>

      <div style={{ position: "absolute", left: 80, right: 80, top: 760, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <span style={{ fontSize: 64, fontWeight: 600, letterSpacing: -1.8, lineHeight: 1 }}>{site.name}</span>
        <span style={{ marginTop: 18, fontFamily: OG_FONT.italic, fontStyle: "italic", fontSize: 40, color: NIGHT.lamp }}>
          {site.tagline}
        </span>
      </div>

      <div style={{ position: "absolute", left: 80, right: 80, bottom: 72, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <OgLabel size={20}>{`Fixed prices from ${fromPrice}`}</OgLabel>
        <Domain size={20} />
      </div>
    </div>
  );
}

/** 2. EDITORIAL 1080×1350: the headline, what you get, the price floor. */
function renderEditorial() {
  return (
    <OgScene width={1080} height={1350} geometry={{ horizon: 1080, beaconX: 972, ringX: 150, ringR: 330, beamAngle: -97, reflection: 64 }}>
      <div style={{ position: "absolute", left: 88, top: 84, display: "flex" }}>
        <OgLockup markWidth={52} fontSize={26} />
      </div>

      <div style={{ position: "absolute", left: 84, top: 290, display: "flex", flexDirection: "column" }}>
        <OgLabel size={22} color={NIGHT.fog}>
          {PLACE}
        </OgLabel>
        <OgHeadline plain={plainLine} lit={litLine} size={88} style={{ marginTop: 28, width: 760 }} />
        <div style={{ display: "flex", marginTop: 64 }}>
          <TrustList size={28} color={NIGHT.moonlight} />
        </div>
      </div>

      <div style={{ position: "absolute", left: 88, right: 88, top: 1180, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <Availability size={20} />
          <OgLabel size={22}>{`Fixed prices from ${fromPrice}`}</OgLabel>
        </div>
        <Domain size={20} />
      </div>
    </OgScene>
  );
}

/** 3. LANDSCAPE 1200×628: the home card plus the call to action. */
function renderLandscape() {
  return (
    <OgScene width={1200} height={628} geometry={{ horizon: 470, beaconX: 1080, ringX: 150, ringR: 262, beamAngle: -103 }}>
      <div style={{ position: "absolute", left: 72, top: 58, display: "flex" }}>
        <OgLockup />
      </div>
      <OgHeadline plain={plainLine} lit={litLine} size={68} style={{ position: "absolute", left: 68, top: 170 }} />
      <div style={{ position: "absolute", left: 72, top: 360, display: "flex" }}>
        <Pill size={21}>{CTA}</Pill>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 524, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <OgLabel size={19}>{`${PLACE} · Fixed prices from ${fromPrice}`}</OgLabel>
        <Domain size={18} />
      </div>
    </OgScene>
  );
}

/** 4. STORY 1080×1920: stacked headline, the offer, the three prices. */
function renderStory() {
  return (
    <OgScene width={1080} height={1920} geometry={{ horizon: 1430, beaconX: 972, ringX: 140, ringR: 380, beamAngle: null, reflection: 90 }}>
      {/* Everything sits inside the ~250px top and bottom bands that story apps cover with their own UI. */}
      <div style={{ position: "absolute", left: 88, right: 88, top: 250, display: "flex", flexDirection: "column", gap: 32 }}>
        <OgLockup markWidth={56} fontSize={28} />
        <Availability size={22} />
      </div>

      <div style={{ position: "absolute", left: 84, right: 84, top: 436, display: "flex", flexDirection: "column" }}>
        <OgLabel size={24}>{PLACE}</OgLabel>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 32 }}>
          {storyLines.map((line) => (
            <span key={line} style={{ fontSize: 112, fontWeight: 600, lineHeight: 1.0, letterSpacing: -3.4 }}>
              {line}
            </span>
          ))}
          <span style={{ fontFamily: OG_FONT.italic, fontStyle: "italic", fontSize: 121, lineHeight: 1.06, letterSpacing: -1.2, color: NIGHT.lamp }}>
            {litLine}
          </span>
        </div>
        <span style={{ marginTop: 44, fontSize: 38, lineHeight: 1.3, color: NIGHT.fog }}>{MOCKUP_LINE}</span>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 52, borderTop: `1px solid ${NIGHT.hairline}` }}>
          {tiers.map((t) => (
            <div
              key={t.id}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 100, borderBottom: `1px solid ${NIGHT.hairline}` }}
            >
              <span style={{ fontSize: 36, fontWeight: 600, letterSpacing: -0.5 }}>{t.name}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <OgLabel size={20}>From</OgLabel>
                <span style={{ fontSize: 52, fontWeight: 600, letterSpacing: -1.6 }}>{t.priceLabel}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "absolute", left: 88, right: 88, top: 1478, display: "flex", flexDirection: "column", gap: 32 }}>
        <div style={{ display: "flex" }}>
          <Pill size={30}>{CTA}</Pill>
        </div>
        <Domain size={24} />
      </div>
    </OgScene>
  );
}

/** 5. LIGHT 1080×1350: the day surface: plain prices, fixed fees. */
function renderLight() {
  const W = 1080;
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: "84px 88px",
        backgroundColor: DAY.salt,
        color: DAY.ink,
        fontFamily: OG_FONT.sans,
      }}
    >
      {/* The horizon rule and beacon along the bottom, as on the site's day page headers. */}
      <svg width={W} height={4} viewBox={`0 0 ${W} 4`} style={{ position: "absolute", left: 0, top: 1180 }}>
        <defs>
          <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={DAY.slate} stopOpacity="0.08" />
            <stop offset="0.92" stopColor={DAY.slate} stopOpacity="0.38" />
          </linearGradient>
        </defs>
        <rect x="88" y="1.5" width={W - 176} height="1" fill="url(#rule)" />
      </svg>
      <div style={{ position: "absolute", left: W - 88 - 5, top: 1177, width: 10, height: 10, borderRadius: 999, backgroundColor: DAY.ink, boxShadow: "0 0 0 5px rgba(10, 23, 38, 0.08)", display: "flex" }} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <OgLockup markWidth={52} fontSize={26} color={DAY.ink} beacon={DAY.ink} />
        <OgLabel size={20} color={DAY.tideline}>
          {PLACE}
        </OgLabel>
      </div>

      <div style={{ display: "flex", flexDirection: "column", marginTop: 150 }}>
        <OgLabel size={22} color={DAY.saybrook}>
          Pricing
        </OgLabel>
        <OgHeadline plain="Plain prices." lit="Fixed fees." size={104} color={DAY.ink} litColor={DAY.saybrook} style={{ marginTop: 24 }} />
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: 72,
          borderRadius: 18,
          border: `1px solid ${DAY.hairline}`,
          backgroundColor: DAY.sail,
          boxShadow: "0 1px 2px rgba(10, 23, 38, 0.06), 0 12px 32px -16px rgba(10, 23, 38, 0.16)",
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
              height: 132,
              paddingLeft: 40,
              paddingRight: 40,
              borderTop: i === 0 ? "none" : `1px solid ${DAY.hairline}`,
            }}
          >
            {t.recommended ? (
              <div style={{ position: "absolute", left: 0, top: 22, bottom: 22, width: 3, backgroundColor: DAY.saybrook, display: "flex" }} />
            ) : null}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.5 }}>{t.name}</span>
              <OgLabel size={18} color={t.recommended ? DAY.saybrook : DAY.tideline}>
                {t.recommended ? "Recommended" : t.timeline}
              </OgLabel>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <OgLabel size={18} color={DAY.tideline}>
                From
              </OgLabel>
              <span style={{ fontSize: 56, fontWeight: 600, letterSpacing: -1.7 }}>{t.priceLabel}</span>
            </div>
          </div>
        ))}
      </div>

      <span style={{ marginTop: 56, fontSize: 30, lineHeight: 1.35, color: DAY.slate }}>
        {guarantees.find((g) => g.id === "mockup")?.title}
      </span>

      <div style={{ position: "absolute", left: 88, right: 88, top: 1226, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Pill size={22} day>
          {CTA}
        </Pill>
        <Domain size={20} color={DAY.tideline} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ handler */

const VARIANTS = {
  identity: { size: { width: 1080, height: 1080 }, render: renderIdentity },
  editorial: { size: { width: 1080, height: 1350 }, render: renderEditorial },
  landscape: { size: { width: 1200, height: 628 }, render: renderLandscape },
  story: { size: { width: 1080, height: 1920 }, render: renderStory },
  light: { size: { width: 1080, height: 1350 }, render: renderLight },
} as const;

type VariantName = keyof typeof VARIANTS;

export function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ variant: string }> }) {
  const { variant } = await ctx.params;
  const config = Object.hasOwn(VARIANTS, variant) ? VARIANTS[variant as VariantName] : undefined;
  if (!config) {
    return new Response(`Unknown ad variant "${variant}". Available: ${Object.keys(VARIANTS).join(", ")}`, {
      status: 404,
    });
  }
  return renderOg(config.render(), config.size);
}
