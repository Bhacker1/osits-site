import type { CSSProperties, ReactElement, ReactNode } from "react";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { OG_FONT, loadOgFonts } from "./assets";
import { NIGHT, alpha } from "./palette";

/**
 * Night Harbor building blocks for generated images (Open Graph cards and
 * the /ad images). Satori subset of CSS: flexbox only, every element with
 * more than one child sets display:flex, and SVG for anything drawn.
 *
 * The scene is the site's hero at card scale (concept-A §3.2, §7.5): an
 * abyss sky, a faint O ring sitting on the horizon, the horizon line running
 * from the ring's centre to a lamp beacon, the beacon's short reflection,
 * and the beam at rest: still and faint, pointing up into the sky, clear of
 * the text.
 */

export const OG_SIZE = { width: 1200, height: 630 } as const;

/* ----------------------------------------------------------------- scene */

export type SceneGeometry = {
  /** y of the horizon, px from the top */
  horizon: number;
  /** x of the beacon (the horizon's right end) */
  beaconX: number;
  /** x of the O ring's centre (the horizon's left end) */
  ringX: number;
  /** O ring radius */
  ringR: number;
  /** beam direction in degrees: 0 = east, -90 = straight up; null = no beam */
  beamAngle?: number | null;
  /** length of the reflection under the beacon */
  reflection?: number;
};

function beamWedge(x: number, y: number, angle: number, spread: number, length: number): string {
  const rad = (d: number) => (d * Math.PI) / 180;
  const a1 = rad(angle - spread / 2);
  const a2 = rad(angle + spread / 2);
  const p = (a: number) => `${(x + Math.cos(a) * length).toFixed(1)},${(y + Math.sin(a) * length).toFixed(1)}`;
  return `${x},${y} ${p(a1)} ${p(a2)}`;
}

/** The drawn layer of the scene (decorative): ring, horizon, beam, beacon. */
function HarborSvg({ width, height, g }: { width: number; height: number; g: SceneGeometry }) {
  const { horizon: hy, beaconX: bx, ringX: rx, ringR: rr, beamAngle = -104, reflection = 72 } = g;
  const length = Math.hypot(width, height);
  const end = beamAngle === null ? null : {
    x: bx + Math.cos((beamAngle * Math.PI) / 180) * length,
    y: hy + Math.sin((beamAngle * Math.PI) / 180) * length,
  };
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <defs>
        <linearGradient id="horizon" gradientUnits="userSpaceOnUse" x1={rx} y1={hy} x2={bx} y2={hy}>
          <stop offset="0" stopColor={NIGHT.fog} stopOpacity="0.08" />
          <stop offset="1" stopColor={NIGHT.fog} stopOpacity="0.34" />
        </linearGradient>
        {end ? (
          <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1={bx} y1={hy} x2={end.x} y2={end.y}>
            <stop offset="0" stopColor={NIGHT.lamp} stopOpacity="0.2" />
            <stop offset="0.4" stopColor={NIGHT.lamp} stopOpacity="0.075" />
            <stop offset="0.85" stopColor={NIGHT.lamp} stopOpacity="0" />
          </linearGradient>
        ) : null}
        <linearGradient id="reflection" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={NIGHT.lamp} stopOpacity="0.34" />
          <stop offset="1" stopColor={NIGHT.lamp} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0" stopColor={NIGHT.lamp} stopOpacity="0.5" />
          <stop offset="0.35" stopColor={NIGHT.lamp} stopOpacity="0.18" />
          <stop offset="1" stopColor={NIGHT.lamp} stopOpacity="0" />
        </radialGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      <circle cx={rx} cy={hy} r={rr} fill="none" stroke={NIGHT.fog} strokeOpacity="0.11" strokeWidth="1.25" />
      <line x1={rx} y1={hy} x2={bx} y2={hy} stroke="url(#horizon)" strokeWidth="1.25" />

      {end ? (
        // Layered wedges approximate the hero's conic falloff: brightest on
        // the axis, soft at the edges.
        <g filter="url(#soft)">
          {[16, 11, 6.5, 3].map((spread) => (
            <polygon
              key={spread}
              points={beamWedge(bx, hy, beamAngle as number, spread, length)}
              fill="url(#beam)"
              fillOpacity="0.42"
            />
          ))}
        </g>
      ) : null}

      <rect x={bx - 1} y={hy + 7} width="2" height={reflection} fill="url(#reflection)" />
      <circle cx={bx} cy={hy} r="38" fill="url(#glow)" />
      <circle cx={bx} cy={hy} r="9" fill={NIGHT.lamp} fillOpacity="0.14" />
      <circle cx={bx} cy={hy} r="4.5" fill={NIGHT.filament} />
    </svg>
  );
}

/**
 * Full-bleed night card: abyss sky, horizon, night water below it, and the
 * drawn scene behind `children`.
 */
export function OgScene({
  width = OG_SIZE.width,
  height = OG_SIZE.height,
  geometry,
  style,
  children,
}: {
  width?: number;
  height?: number;
  geometry: SceneGeometry;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const h = (geometry.horizon / height) * 100;
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundColor: NIGHT.abyss,
        backgroundImage: `linear-gradient(180deg, ${NIGHT.abyss} 0%, #07111F ${(h * 0.55).toFixed(2)}%, #0B1B2E ${h.toFixed(2)}%, ${NIGHT.nightWater} ${(h + 0.05).toFixed(2)}%, ${NIGHT.abyss} 100%)`,
        color: NIGHT.moonlight,
        fontFamily: OG_FONT.sans,
        ...style,
      }}
    >
      <HarborSvg width={width} height={height} g={geometry} />
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ brand */

/** The mark (viewBox 36×24): O + horizon + beacon. Night: moonlight + lamp. */
export function OgMark({
  width = 44,
  stroke = NIGHT.moonlight,
  beacon = NIGHT.lamp,
}: {
  width?: number;
  stroke?: string;
  beacon?: string;
}) {
  // Optical stroke by rendered width, as components/brand/Mark.tsx.
  const sw = width <= 20 ? 2.4 : width <= 40 ? 2 : width >= 48 ? 1.6 : 2 - ((width - 40) / 8) * 0.4;
  return (
    <svg width={width} height={(width * 2) / 3} viewBox="0 0 36 24" fill="none">
      <circle cx="11" cy="12" r="8.5" stroke={stroke} strokeWidth={sw} />
      <line x1="11" y1="12" x2="32" y2="12" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
      <circle cx="32" cy="12" r="2.4" fill={beacon} />
    </svg>
  );
}

/** Mark + "Old Saybrook IT Solutions". */
export function OgLockup({
  markWidth = 44,
  fontSize = 22,
  color = NIGHT.moonlight,
  beacon = NIGHT.lamp,
}: {
  markWidth?: number;
  fontSize?: number;
  color?: string;
  beacon?: string;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: Math.round(markWidth * 0.32) }}>
      <OgMark width={markWidth} stroke={color} beacon={beacon} />
      <span style={{ fontSize, fontWeight: 600, letterSpacing: -0.01 * fontSize, color }}>{site.name}</span>
    </div>
  );
}

/* -------------------------------------------------------------------- type */

/** The site's chart label: condensed, uppercase, +0.08em. */
export function OgLabel({
  children,
  color = NIGHT.fog,
  size = 20,
  style,
}: {
  children: ReactNode;
  color?: string;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        fontFamily: OG_FONT.label,
        fontWeight: 500,
        fontSize: size,
        lineHeight: 1.2,
        letterSpacing: size * 0.08,
        textTransform: "uppercase",
        color,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Two-line display headline: Instrument Sans 600 + the lit line in Fraunces
 * Italic at 1.08em (the site's H1 treatment).
 */
export function OgHeadline({
  plain,
  lit,
  size = 72,
  color = NIGHT.moonlight,
  litColor = NIGHT.lamp,
  style,
}: {
  plain: ReactNode;
  lit: ReactNode;
  size?: number;
  color?: string;
  litColor?: string;
  style?: CSSProperties;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", ...style }}>
      <span style={{ fontSize: size, fontWeight: 600, lineHeight: 1.02, letterSpacing: -0.03 * size, color }}>
        {plain}
      </span>
      <span
        style={{
          fontFamily: OG_FONT.italic,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: size * 1.08,
          lineHeight: 1.04,
          letterSpacing: -0.01 * size,
          color: litColor,
        }}
      >
        {lit}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------- chips */

/** ◌ — the concept / personal glyph (dashed ring), as in components/ui/Tag. */
export function OgConceptGlyph({ size = 14, color = NIGHT.lamp }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10">
      <circle cx="5" cy="5" r="3.9" fill="none" stroke={color} strokeWidth="1.3" strokeDasharray="1.5 1.25" />
    </svg>
  );
}

/** ● — the client-work glyph. */
export function OgClientGlyph({ size = 14, color = NIGHT.moonlight }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10">
      <circle cx="5" cy="5" r="4" fill={color} />
    </svg>
  );
}

/**
 * Chip in the site's tag style. `concept` = dashed lamp outline on a 10%
 * lamp tint (the site's .tag-concept); `client` = solid edge outline.
 */
export function OgChip({
  kind,
  children,
  size = 20,
}: {
  kind: "concept" | "client";
  children: ReactNode;
  size?: number;
}) {
  const concept = kind === "concept";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: Math.round(size * 0.5),
        padding: `${Math.round(size * 0.42)}px ${Math.round(size * 0.7)}px`,
        borderRadius: 8,
        border: `1.5px ${concept ? "dashed" : "solid"} ${concept ? alpha(NIGHT.lamp, 0.6) : NIGHT.edge}`,
        backgroundColor: concept ? alpha(NIGHT.lamp, 0.1) : "transparent",
      }}
    >
      {concept ? <OgConceptGlyph size={Math.round(size * 0.7)} /> : <OgClientGlyph size={Math.round(size * 0.6)} />}
      <OgLabel size={size} color={concept ? NIGHT.lamp : NIGHT.moonlight}>
        {children}
      </OgLabel>
    </div>
  );
}

/* ---------------------------------------------------------------- frames */

/**
 * A browser frame like the site's ScreenshotFigure: 1px edge (solid for real
 * work, dashed for concepts), a bar with the real URL as text or "Concept ·
 * fictional" in lamp, and the content below. No fake traffic lights.
 */
export function OgBrowserFrame({
  width,
  height,
  url,
  concept = false,
  barHeight = 36,
  radius = 16,
  children,
}: {
  width: number;
  /** total height including the bar */
  height: number;
  url?: string;
  concept?: boolean;
  barHeight?: number;
  radius?: number;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        width,
        height,
        borderRadius: radius,
        overflow: "hidden",
        backgroundColor: NIGHT.channel,
        border: concept ? "none" : `1px solid ${NIGHT.edge}`,
        boxShadow: "0 24px 60px -24px rgba(0, 0, 0, 0.75)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: barHeight,
          flexShrink: 0,
          paddingLeft: 16,
          paddingRight: 16,
          backgroundColor: NIGHT.channel,
          borderBottom: `1px solid ${NIGHT.hairline}`,
        }}
      >
        <OgLabel size={Math.round(barHeight * 0.44)} color={concept ? NIGHT.lamp : NIGHT.fog} style={{ textTransform: "none", letterSpacing: 0.4 }}>
          {concept ? "Concept · fictional" : url}
        </OgLabel>
      </div>
      <div
        style={{
          display: "flex",
          flexGrow: 1,
          overflow: "hidden",
          position: "relative",
          // Satori does not clip children to the parent's radius: round the
          // content's own bottom corners to match.
          borderBottomLeftRadius: radius - 1,
          borderBottomRightRadius: radius - 1,
        }}
      >
        {children}
      </div>
      {concept ? (
        // Dashed outline drawn over the content, like components/ui/Frames' DashedFrame.
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <rect
            x="0.75"
            y="0.75"
            width={width - 1.5}
            height={height - 1.5}
            rx={radius - 0.75}
            fill="none"
            stroke={NIGHT.edge}
            strokeWidth="1.5"
            strokeDasharray="7 6"
          />
        </svg>
      ) : null}
    </div>
  );
}

/**
 * An image cropped to a box like CSS `object-fit: cover` with an
 * `object-position` focus (0–1 on each axis). Drawn as the box's background
 * so the box's own rounded corners clip it (Satori does not clip an <img>
 * to an ancestor's radius). Pass the source's natural size. Screenshots use
 * focus y = 0 (the site crops them from the top).
 */
export function OgCover({
  src,
  natural,
  width,
  height,
  focus = { x: 0.5, y: 0 },
  zoom = 1,
  radius = 0,
  corners = "all",
}: {
  src: string;
  natural: { width: number; height: number };
  width: number;
  height: number;
  focus?: { x: number; y: number };
  /** ≥ 1: crop tighter than cover (e.g. a portrait's head and shoulders) */
  zoom?: number;
  radius?: number;
  /** "bottom" = only the bottom corners (an image under a browser bar). */
  corners?: "all" | "bottom";
}) {
  const scale = Math.max(width / natural.width, height / natural.height) * Math.max(1, zoom);
  const w = Math.round(natural.width * scale);
  const h = Math.round(natural.height * scale);
  const left = Math.round((width - w) * focus.x);
  const top = Math.round((height - h) * focus.y);
  return (
    <div
      style={{
        display: "flex",
        width,
        height,
        backgroundImage: `url(${src})`,
        backgroundSize: `${w}px ${h}px`,
        backgroundPosition: `${left}px ${top}px`,
        backgroundRepeat: "no-repeat",
        ...(corners === "all"
          ? { borderRadius: radius }
          : { borderBottomLeftRadius: radius, borderBottomRightRadius: radius }),
      }}
    />
  );
}

/* --------------------------------------------------------------- render */

/** ImageResponse with the OG fonts loaded. */
export async function renderOg(element: ReactElement, size: { width: number; height: number } = OG_SIZE) {
  return new ImageResponse(element, { ...size, fonts: await loadOgFonts() });
}
