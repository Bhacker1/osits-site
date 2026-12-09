import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

/**
 * Files the generated images read at build time: the static fonts in
 * app/_og/fonts and the site's own photos/screenshots.
 *
 * Fonts. Satori (next/og) only reads TTF/OTF/WOFF and draws a variable
 * font's default instance, so these are static cuts made from the official
 * google/fonts variable sources with fontTools (build-og-fonts.py, next to
 * the files): Instrument Sans at wdth 100 / wght 400 and 600, a condensed
 * label cut at wdth 80 / wght 560 (the site's "chart label" voice), and
 * Fraunces Italic at opsz 72 / wght 400 / SOFT 0 / WONK 0 (the same pins
 * as the site's woff2, with the WONK alternates baked into the cmap because
 * Satori does not run `rvrn`). Latin subset, 34–40 KB each.
 * Licence: SIL Open Font License 1.1 (OFL-*.txt beside the fonts).
 *
 * Paths are resolved from process.cwd() (the project root), as the Next.js
 * docs do for metadata images. Every image route is prerendered at build.
 */

// Everything here is read at build time (all image routes are prerendered),
// so keep the file tracer from pulling the whole project into a function.
const FONT_DIR = join(/*turbopackIgnore: true*/ process.cwd(), "app", "_og", "fonts");

/** Font family names to use in Satori styles. */
export const OG_FONT = {
  sans: "Instrument Sans",
  label: "Instrument Sans Condensed",
  italic: "Fraunces",
} as const;

type OgFont = {
  name: string;
  data: Buffer;
  weight: 400 | 500 | 600;
  style: "normal" | "italic";
};

const FONT_FILES: { file: string; name: string; weight: OgFont["weight"]; style: OgFont["style"] }[] = [
  { file: "InstrumentSans-Regular.ttf", name: OG_FONT.sans, weight: 400, style: "normal" },
  { file: "InstrumentSans-SemiBold.ttf", name: OG_FONT.sans, weight: 600, style: "normal" },
  { file: "InstrumentSans-CondensedMedium.ttf", name: OG_FONT.label, weight: 500, style: "normal" },
  { file: "Fraunces-Italic-Display.ttf", name: OG_FONT.italic, weight: 400, style: "italic" },
];

let fonts: Promise<OgFont[]> | undefined;

/** All OG fonts, read once per process. */
export function loadOgFonts(): Promise<OgFont[]> {
  fonts ??= Promise.all(
    FONT_FILES.map(async ({ file, ...rest }) => ({ ...rest, data: await readFile(/*turbopackIgnore: true*/ join(/*turbopackIgnore: true*/ FONT_DIR, file)) })),
  );
  return fonts;
}

const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png" };

/**
 * A project image as a data URL for <img src> inside ImageResponse.
 * `path` is relative to the project root, e.g. "public/img/beni-portrait-2.jpg".
 */
export async function imageDataUrl(path: string): Promise<string> {
  const mime = MIME[extname(path).toLowerCase()];
  if (!mime) throw new Error(`imageDataUrl: unsupported image type for ${path}`);
  const data = await readFile(join(/*turbopackIgnore: true*/ process.cwd(), path), "base64");
  return `data:${mime};base64,${data}`;
}
