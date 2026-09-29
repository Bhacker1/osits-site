/**
 * Night Harbor colours for generated images (Open Graph cards, ad images).
 *
 * Satori cannot read CSS variables, so these mirror the tokens in
 * app/globals.css (@theme). Keep the two in step: change a token there,
 * change it here. Contrast ratios are the ones measured in globals.css /
 * concept-A §2.2.
 */
export const NIGHT = {
  abyss: "#050D18",
  harbor: "#0A1726",
  channel: "#112338",
  nightWater: "#081424",
  /** decorative dividers only */
  hairline: "#1C3350",
  /** UI boundaries (4.50 on abyss) */
  edge: "#5E7C9E",
  moonlight: "#EDF2F7", // 17.31 on abyss
  fog: "#A7B8CB", // 9.62 on abyss
  mist: "#8499B0", // 6.65 on abyss
  sound: "#7DB9EC",
  lamp: "#FFE6A8", // 15.91 on abyss
  filament: "#FFF7E3",
  /** sea-glass: the availability "open" dot only */
  starboard: "#6FD3A6",
} as const;

export const DAY = {
  salt: "#F4F7FA",
  sail: "#FFFFFF",
  shoal: "#E7EDF3",
  hairline: "#D5DEE8",
  edge: "#6B8097",
  ink: "#0A1726", // 16.79 on salt
  inkHover: "#15304D",
  slate: "#3A4F66", // 7.84 on salt
  tideline: "#52677E", // 5.43 on salt
  saybrook: "#1C5A8F", // 6.72 on salt
} as const;

/** `rgba()` from a #RRGGBB token, for the translucent layers of the scene. */
export function alpha(hex: string, a: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
