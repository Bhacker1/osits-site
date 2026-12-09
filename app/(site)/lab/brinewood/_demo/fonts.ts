import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";

/**
 * Brinewood's own type, self-hosted by next/font at build time (no request
 * to Google from the browser). Loaded only with the demo's chunk, so the lab
 * page itself never downloads it.
 *
 *   Instrument Serif 400: display, model names, prices, the engraving.
 *   Geist (variable):     body and UI.
 *   Geist Mono (variable): specs, build codes, small labels.
 */
export const serif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--bw-font-serif",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
});

export const sans = Geist({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--bw-font-sans",
  fallback: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Arial", "sans-serif"],
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--bw-font-mono",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

export const fontVars = `${serif.variable} ${sans.variable} ${mono.variable}`;
