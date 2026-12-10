# Simulation kit

Shared parts for the live demos in `app/(sims)/demos/<slug>/`. A demo is a
whole website for a business that does not exist, with two sides:

- the **customer side** at `/demos/<slug>` (the business's own header, pages
  and footer), and
- the **owner side** at `/demos/<slug>/owner` (a back office).

Both sides share one store, kept in the visitor's `sessionStorage`, so what
they do as a customer appears on the owner's side. Nothing is sent anywhere.
The studio adds one piece of chrome: a dock at the bottom of the screen
(what this is, Customer / Owner, "Try your name").

## Folder shape

```
app/(sims)/demos/<slug>/
  layout.tsx           server: metadata, viewport, display font, <SimFrame>
  state.ts             State type + `initial` (plain JSON, no "use client")
  <slug>.css           the demo's styles (imported by layout.tsx)
  icon.svg             optional: the business's own tab icon
  _ui/                 the demo's own components
  (front)/layout.tsx   the business's header + footer, <main id="main">
  (front)/page.tsx     home; other pages in (front)/<name>/page.tsx
  owner/layout.tsx     <OwnerShell nav={…} glyph={…}>
  owner/page.tsx       first owner page; others in owner/<name>/page.tsx
```

```tsx
// layout.tsx
import type { Viewport } from "next";
import { Young_Serif } from "next/font/google";
import { simInfo } from "@/content/demos";
import { SimFrame } from "../_kit/SimFrame";
import { simMetadata } from "../_kit/meta";
import { initial } from "./state";
import "./salt-hay.css";

const display = Young_Serif({ weight: "400", subsets: ["latin"], display: "swap", variable: "--sh-display" });
const sim = simInfo("salt-hay");

export const metadata = simMetadata(sim, "One plain sentence about the business.");
export const viewport: Viewport = { themeColor: "#f3efe6", colorScheme: "light" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SimFrame sim={sim} initial={initial} className={`sh ${display.variable}`}>
      {children}
    </SimFrame>
  );
}
```

`(front)/layout.tsx` wraps its content in `<div className="sim-front">` (that
class leaves room for the dock under the footer). Pages set their own tab
title with `export const metadata = { title: "Shop" }` → "Shop · Salt Hay
Oyster Co.".

## API (`_kit/store.tsx`, all client-side)

| Export | Use |
| --- | --- |
| `useSim<State>()` | `[data, update]`. `update((d) => ({ ...d, … }))`, never mutate. |
| `useSimReady()` | `false` on the server and the first client render, then `true` once the saved copy is read. |
| `useToday()` | `Date`, or `null` on the server and during hydration. |
| `useBrand()` | `{ name, defaultName, renamed, … }`: the visitor's name for the business if they typed one. |
| `<BrandName />` | The business name as text. Use it everywhere the name is printed. |
| `useAnnounce()` | `announce("Order K7Q2 is on the harvest sheet.")` after a customer action: shows a notice with a link to the owner's side and a dot on the dock. |
| `useSimInfo()` | `{ slug, base, name, kind, tier, accents }`. Build links as `` `${base}/shop` ``. |
| `simCode()` | "K7Q2". Call in event handlers only. |
| `money(cents, { trim })` | 4800 → "$48.00" (or "$48"). Keep amounts in whole cents. |

`_kit/SimPay.tsx`: `<SimPay amount="$48.00" label="Pay" onPay={…} disabled={…} />`
is the only payment step a demo may have (it never asks for a card), and
`<SimNote />` is the one quiet line to put under any other form.

`_kit/owner.tsx`: `<OwnerShell nav glyph>` (in `owner/layout.tsx`),
`<OwnerPage title lede actions>`, `<Stat label value note>`,
`<Pill tone="new|ok|warn|muted">`, `<Switch checked onChange label describedBy?>` (pass `describedBy` the id of the row's heading when one label repeats down a page).

Owner-side classes (kit.css): `simk-grid` (row of stats), `simk-cols`
(3fr/2fr from 1024px), `simk-stack`, `simk-card` (+ a direct `<h2>`),
`simk-table-wrap` > `simk-table` (`data-num` on numeric cells), `simk-rows`
(a `<ul>` of rows; `<small>` for the second line), `simk-btn`
(`data-variant="primary"`, `data-size="sm"`), `simk-field` / `simk-label` /
`simk-input` (`data-size="num"`), `simk-empty`, `simk-muted`. Put `data-yours`
on the row that came from the visitor's own action.

## CSS contract

Set these on the demo's root (`.sim.<prefix>`); the kit's payment step and
owner shell follow them:

```css
.sim.sh {
  --sim-accent-default: #2f5d50;  /* the business's colour */
  --sim-accent-ink: #fff;         /* text on it, 4.5:1 or better */
  --sim-ink: #16211f;  --sim-muted: #55615d;
  --sim-paper: #f3efe6;  --sim-card: #fbf9f4;  --sim-line: #d8d2c4;
  --sim-radius: 10px;
}
html:has([data-sim="salt-hay"]) { background-color: #f3efe6; }
```

Paint brand colour with `var(--sim-accent)` and text on it with
`var(--sim-accent-ink)`: a visitor can swap the accent (the choices are in
`content/demos.ts`), and both variables change together. The kit sets
`--focus` (the focus ring) to `--sim-ink`; on a dark band set `--focus` to a
light colour for that band.

## Rules

- **Hydration.** The server and the first client render must match: no
  `new Date()`, `Math.random()` or storage reads during render. Use
  `useToday()` / `useSimReady()` and render a clock-free default first.
- **No card fields, ever.** Payment is `<SimPay>`. No form posts anywhere.
- **Invented, and modest about it.** No reviews, ratings, testimonials,
  press or customer counts. Town: Port Wren, Connecticut (not a real
  place). Phones `(860) 555-01xx`, emails `@<slug>.example`. Sample people
  are a first name and an initial.
- **The name is live text.** Print it with `<BrandName />` and make sure a
  40-character name wraps or truncates instead of breaking the layout.
- **The footer says what this is**, once, quietly: "<BrandName /> is a
  made-up business in a made-up town. This site is a working simulation by
  Old Saybrook IT Solutions." with a link to `/demos`.
- No photos (there are none): inline SVG and CSS only. No requests to other
  origins (the site's CSP allows only itself). No new dependencies.
- Styles go in the demo's own CSS file, class names prefixed, inside
  `@layer components { … }` after the line
  `@layer theme, base, components, utilities;`.
