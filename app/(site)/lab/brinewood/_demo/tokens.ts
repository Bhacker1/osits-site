/**
 * Brinewood Boardworks: a FICTIONAL workshop. Everything in this file was
 * invented for the concept demo (see content/work.ts → brinewood.disclaimer):
 * the name, the address and phone number (placeholders), the boards, the
 * prices and the lead times.
 */

export const BRAND = {
  name: "Brinewood Boardworks",
  short: "Brinewood",
  domain: "brinewood.example",
  email: "hello@brinewood.example",
  phoneDisplay: "(860) 555-0178", // 555-01xx: the range reserved for fiction
  phoneTel: "+18605550178",
  address: "A workshop on the Connecticut shore (fictional)",
  line: "Hollow wooden paddleboards, built to order.",
} as const;

/**
 * Palette: bone paper, near-black ink, a deep brine green and a varnish
 * amber. WCAG contrast, measured (relative luminance):
 *   ink     on paper 15.42 · paper2 13.98 · card 16.1
 *   sub     on paper 7.14  · paper2 6.47 · backdrop edge 5.61
 *   mute    on paper 5.55  · paper2 5.03 · card 6.05
 *   brine   on paper 8.66 (paper on brine 8.66)
 *   amber   on paper 5.63  · card 6.14
 *   alert   on paper 5.72
 *   bone    on night 14.98 · nightSub on night 8.17 · nightMute 6.02
 *   edge    on paper 3.34  · card 3.64 (control boundaries, ≥ 3:1)
 */
export const C = {
  paper: "#F3EFE8",
  paper2: "#EAE4DA",
  card: "#FBF9F5",
  ink: "#16191A",
  sub: "#4D504C",
  mute: "#5E605B",
  edge: "#868279",
  brine: "#1E4A43",
  amber: "#8C4F1F",
  alert: "#A33A2E",
  night: "#121715",
  bone: "#EEE9E0",
  nightSub: "#A9B0A9",
  nightMute: "#8E9790",
  /** The studio sweep behind the board (light) and in "How they're made" (dark). */
  stageCenter: "#F8F5EF",
  stageEdge: "#DCD5C9",
  stageCenterDark: "#2B302D",
  stageEdgeDark: "#0F1311",
} as const;
