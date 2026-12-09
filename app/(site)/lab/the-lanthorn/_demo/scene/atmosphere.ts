/**
 * From the sun's altitude and bearing to everything the scene's light needs:
 * sky colours, the sun's colour and strength, the lamps, the stars, the
 * lighthouse. Keyframed by altitude (degrees) and blended in linear colour.
 *
 * The room faces south-west (bearing 225°), so its local frame is:
 * -z = out of the window (225°), +x = north-west (315°), +y = up.
 */
import * as THREE from "three";

export const ROOM_BEARING = 225;

type Key = {
  a: number;
  zenith: string;
  horizon: string;
  glow: string;
  glowS: number;
  anti: string;
  sun: string;
  sunI: number;
  hemiSky: string;
  hemiGround: string;
  hemiI: number;
  water: string;
  cloudLit: string;
  cloudShade: string;
  sky: number;
};

const KEYS: Key[] = [
  { a: -20, zenith: "#040a1a", horizon: "#0c1730", glow: "#000000", glowS: 0, anti: "#000000", sun: "#000000", sunI: 0, hemiSky: "#3a5088", hemiGround: "#0a0b10", hemiI: 0.55, water: "#020812", cloudLit: "#141c34", cloudShade: "#080c18", sky: 1 },
  { a: -10, zenith: "#081230", horizon: "#16244a", glow: "#2a1c30", glowS: 0.25, anti: "#000000", sun: "#000000", sunI: 0, hemiSky: "#3d5290", hemiGround: "#0b0c10", hemiI: 0.55, water: "#040c1a", cloudLit: "#1b2340", cloudShade: "#0b1020", sky: 1 },
  { a: -4.5, zenith: "#0f1f48", horizon: "#3d3c62", glow: "#d86c50", glowS: 0.85, anti: "#4b3a5e", sun: "#000000", sunI: 0, hemiSky: "#3e4c80", hemiGround: "#16120f", hemiI: 0.45, water: "#091424", cloudLit: "#a0607a", cloudShade: "#262640", sky: 1 },
  { a: -0.8, zenith: "#24406c", horizon: "#e08a5c", glow: "#ff8446", glowS: 1.6, anti: "#ae8290", sun: "#ff6a2a", sunI: 0.6, hemiSky: "#6878a8", hemiGround: "#3a2a20", hemiI: 0.62, water: "#132539", cloudLit: "#ff9258", cloudShade: "#4e4460", sky: 1 },
  { a: 3, zenith: "#375c90", horizon: "#f3a663", glow: "#ffa050", glowS: 1.6, anti: "#c69f98", sun: "#ff9a46", sunI: 2.8, hemiSky: "#8ea0c2", hemiGround: "#6e4a2f", hemiI: 0.8, water: "#1b3247", cloudLit: "#ffc27c", cloudShade: "#86707a", sky: 1.05 },
  { a: 8, zenith: "#426ea6", horizon: "#f2c287", glow: "#ffc07c", glowS: 1.0, anti: "#c9b2a8", sun: "#ffbf78", sunI: 3.4, hemiSky: "#a6bbd8", hemiGround: "#8a6d50", hemiI: 0.95, water: "#21425a", cloudLit: "#ffe0b4", cloudShade: "#a8a2a8", sky: 1.15 },
  { a: 20, zenith: "#3a73bb", horizon: "#b8cfe5", glow: "#fff0d8", glowS: 0.45, anti: "#000000", sun: "#fff0dc", sunI: 3.9, hemiSky: "#b3c9e6", hemiGround: "#9a8a72", hemiI: 1.05, water: "#234e68", cloudLit: "#ffffff", cloudShade: "#c4cad6", sky: 1.3 },
  { a: 55, zenith: "#2c66b6", horizon: "#aec9e5", glow: "#ffffff", glowS: 0.3, anti: "#000000", sun: "#fff8ee", sunI: 4.3, hemiSky: "#b7cdea", hemiGround: "#a09682", hemiI: 1.12, water: "#1f5470", cloudLit: "#ffffff", cloudShade: "#cdd3de", sky: 1.4 },
];

const lin = (hexStr: string) => new THREE.Color(hexStr);
const KEY_COLORS = KEYS.map((k) => ({
  zenith: lin(k.zenith),
  horizon: lin(k.horizon),
  glow: lin(k.glow),
  anti: lin(k.anti),
  sun: lin(k.sun),
  hemiSky: lin(k.hemiSky),
  hemiGround: lin(k.hemiGround),
  water: lin(k.water),
  cloudLit: lin(k.cloudLit),
  cloudShade: lin(k.cloudShade),
}));

export type LightState = {
  altitude: number;
  azimuth: number;
  /** Unit vector toward the sun, room frame. */
  sunDir: THREE.Vector3;
  zenith: THREE.Color;
  horizon: THREE.Color;
  glow: THREE.Color;
  glowStrength: number;
  anti: THREE.Color;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  water: THREE.Color;
  cloudLit: THREE.Color;
  cloudShade: THREE.Color;
  /** 0 by day → 1 at full night. */
  night: number;
  /** 0 → 1 as the lamps come on (they start before sunset). */
  lamps: number;
  stars: number;
  /** The breakwater light, from dusk. */
  beam: number;
  /** Daylight through the window, 0 → 1. */
  day: number;
  skyGain: number;
};

export function createLightState(): LightState {
  return {
    altitude: 0,
    azimuth: 0,
    sunDir: new THREE.Vector3(0, 1, 0),
    zenith: new THREE.Color(),
    horizon: new THREE.Color(),
    glow: new THREE.Color(),
    glowStrength: 0,
    anti: new THREE.Color(),
    sunColor: new THREE.Color(),
    sunIntensity: 0,
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    hemiIntensity: 0,
    water: new THREE.Color(),
    cloudLit: new THREE.Color(),
    cloudShade: new THREE.Color(),
    night: 0,
    lamps: 0,
    stars: 0,
    beam: 0,
    day: 1,
    skyGain: 1,
  };
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/** Direction toward the sun in the room's frame. */
export function sunDirection(altitude: number, azimuth: number, out: THREE.Vector3): THREE.Vector3 {
  const h = THREE.MathUtils.degToRad(altitude);
  const d = THREE.MathUtils.degToRad(azimuth - ROOM_BEARING);
  return out.set(Math.sin(d) * Math.cos(h), Math.sin(h), -Math.cos(d) * Math.cos(h)).normalize();
}

export function computeLight(altitude: number, azimuth: number, s: LightState): LightState {
  s.altitude = altitude;
  s.azimuth = azimuth;
  sunDirection(altitude, azimuth, s.sunDir);

  const a = Math.min(KEYS[KEYS.length - 1]!.a, Math.max(KEYS[0]!.a, altitude));
  let i = 0;
  while (i < KEYS.length - 2 && a > KEYS[i + 1]!.a) i++;
  const k0 = KEYS[i]!;
  const k1 = KEYS[i + 1]!;
  const t = (a - k0.a) / (k1.a - k0.a);
  const c0 = KEY_COLORS[i]!;
  const c1 = KEY_COLORS[i + 1]!;
  const mix = (out: THREE.Color, key: keyof (typeof KEY_COLORS)[number]) => out.copy(c0[key]).lerp(c1[key], t);
  const num = (key: "glowS" | "sunI" | "hemiI" | "sky") => k0[key] + (k1[key] - k0[key]) * t;

  mix(s.zenith, "zenith");
  mix(s.horizon, "horizon");
  mix(s.glow, "glow");
  mix(s.anti, "anti");
  mix(s.sunColor, "sun");
  mix(s.hemiSky, "hemiSky");
  mix(s.hemiGround, "hemiGround");
  mix(s.water, "water");
  mix(s.cloudLit, "cloudLit");
  mix(s.cloudShade, "cloudShade");
  s.glowStrength = num("glowS");
  s.sunIntensity = num("sunI") * smooth(-1.2, 0.6, altitude);
  s.hemiIntensity = num("hemiI");
  s.skyGain = num("sky");

  s.night = 1 - smooth(-12, -2, altitude);
  s.lamps = 1 - smooth(-2, 9, altitude);
  s.stars = 1 - smooth(-11, -4.5, altitude);
  s.beam = 1 - smooth(-6, 1.5, altitude);
  s.day = smooth(-6, 10, altitude);
  return s;
}
