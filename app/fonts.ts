import { Instrument_Sans } from "next/font/google";
import localFont from "next/font/local";

/**
 * Two families, no mono.
 *
 * Instrument Sans — variable (wght 400–700 + wdth 75–100). Carries body, UI,
 * headings and the condensed "chart label" voice (font-stretch: 80%).
 * Latin woff2 measured at 57.1 KB.
 */
export const sans = Instrument_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-instrument",
  preload: true,
});

/**
 * Fraunces Italic — display-only "water voice": the lit accent in a page's
 * H1 and at most one other heading.
 *
 * Preloaded on every route, on purpose. It sets the H1's lit line above the
 * fold on /, /work, /pricing, /process, /about, /contact and /colophon;
 * without the preload the italic arrives later than the sans and the hero
 * heading visibly re-sets on swap. next/font can only preload per
 * route when the font is created in that route's own file, and the family is
 * declared once here for the whole site (one hashed, immutable URL and one
 * generated metric-matched fallback). Moving it out of next/font to preload
 * it only on those routes would mean hand-copying the @font-face and the
 * size-adjust / ascent / descent overrides that adjustFontFallback computes,
 * to save 42 KB on the routes whose H1 has no lit line (/emergency,
 * /privacy, 404, the case studies and lab pages), where it loads in
 * parallel and is usually already cached from an earlier page. Revisit if
 * those routes' LCP ever suffers.
 *
 * Why next/font/local instead of next/font/google (SPEC §1 byte rule):
 * next/font/google can only request the opsz axis together with the full
 * 100–900 weight range, and that latin woff2 measured 81.7 KB (> the 60 KB
 * ceiling). The static weight-400 fallback the spec allows (22.9 KB) is the
 * opsz 14 *text* cut, which looks heavy at 40–72px. This file is Google
 * Fonts' own latin subset of Fraunces Italic with the opsz axis (9–144) kept
 * and weight pinned at 400: 42.1 KB, so the browser's automatic optical
 * sizing still picks the right cut at every size.
 *   Source: fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@1,9..144,400 (v38)
 *   Licence: SIL Open Font License 1.1 (embedded in the font's name table).
 * Total webfont weight: ~99 KB (budget: 110 KB).
 */
export const italic = localFont({
  src: "./_fonts/fraunces-italic-opsz-latin.woff2",
  style: "italic",
  weight: "400",
  display: "swap",
  variable: "--font-fraunces",
  preload: true,
  adjustFontFallback: "Times New Roman",
  fallback: ["Iowan Old Style", "Palatino Linotype", "Georgia", "serif"],
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

/** Class names for <html>: exposes --font-instrument and --font-fraunces. */
export const fontVariables = `${sans.variable} ${italic.variable}`;
