import { Instrument_Serif, Jost } from "next/font/google";

/**
 * The inn's own type, separate from the studio's: Instrument Serif for
 * display (regular + italic, one weight) and Jost for text and labels.
 * Self-hosted by next/font at build time (the CSP allows fonts from this
 * origin only). Not preloaded: this file is only imported by the demo's
 * lazy chunk, so nothing downloads until the demo starts.
 */
export const serif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--ln-font-serif",
  fallback: ["Iowan Old Style", "Palatino Linotype", "Georgia", "serif"],
});

export const sans = Jost({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--ln-font-sans",
  fallback: ["Avenir Next", "Futura", "Century Gothic", "Helvetica Neue", "Arial", "sans-serif"],
});

export const fontVars = `${serif.variable} ${sans.variable}`;
