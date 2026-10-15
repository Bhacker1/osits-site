# Night Harbor — components and design system

The shared primitives every page is built from. Everything here is a **Server
Component** except the four client islands: `NavLinks`, `MobileMenu`,
`PerfReadout` (all in `components/site/`) and `Dialog` (`components/ui/Dialog.tsx`).

```tsx
import { Section, Heading, Lit, Label, LinkButton } from "@/components/ui";
import { ScreenshotFigure } from "@/components/ui/Screenshot"; // not in the barrel
import { ArrowRight, Check } from "@/components/ui/icons";      // not in the barrel
```

**The barrel holds no client modules** (apart from `next/link` inside
`LinkButton`, which the header loads on every page anyway). A `"use client"`
module re-exported from it becomes a client reference on *every* route that
imports anything from `@/components/ui`, so these are imported from their own
files: `Dialog` (`@/components/ui/Dialog`), `ScreenshotFigure`
(`@/components/ui/Screenshot`, it uses `next/image`), the icons
(`@/components/ui/icons`) and `useHydrated` (`@/components/ui/use-hydrated`).
In a **client** component, import files directly (`@/components/ui/LinkButton`).

**Content in client components:** import `content/brand.ts` (name, short name,
tagline, town, phone, email, the owner's name), never `content/site.ts`, which
carries each claim's provenance (verified / owner-stated and its source). That
must not ship in a visitor's JavaScript. `site.ts` spreads `brand.ts` in, so
server code keeps using `site.*` and every fact is still written once. For
anything else a client form needs (the reply window, the emergency promises),
build the string on the server and pass it as a prop.

---

## 1. Surfaces (night / day / dusk)

Sections are art-directed; they never follow `prefers-color-scheme`.

| Tone | Class set by `<Section tone>` | Canvas | Cards (`bg-surface`) | Use |
|---|---|---|---|---|
| `abyss` | `night tone-abyss` | `#050D18` | harbor | hero, contact, 404, page headers |
| `night` (default) | `night tone-night` | harbor `#0A1726` | channel | work, lab, CTA bands |
| `dusk` | `night tone-dusk` | `#0F1C2E` | channel | founder section |
| `day` | `day tone-day` | salt `#F4F7FA` | sail (white) | pricing, process, about, case-study bodies |

`.night` / `.day` set **semantic tokens**; write components against these and
they work on every surface:

| Utility | Night | Day |
|---|---|---|
| `text-fg` | moonlight | ink |
| `text-fg-muted` | fog | slate |
| `text-fg-subtle` | mist (never inside the hero beam) | tideline |
| `text-link` | sound | saybrook |
| `text-lit` (lit/italic accent) | lamp | saybrook |
| `border-edge` (UI boundaries, ≥3:1) | edge-night | edge-day |
| `border-hairline` / `bg-hairline` (decorative) | hairline-night | hairline-day |
| `bg-canvas`, `bg-surface`, `bg-surface-raised` | per tone (above) | salt / sail / shoal |
| `text-go`, `bg-go` | sea-glass starboard `#6FD3A6` | starboard-deep |
| `text-stop` | port | port-deep |
| `text-error` | error-night | port-deep |
| focus ring (automatic) | moonlight, 2px, 3px offset | saybrook |

Raw palette utilities also exist (`bg-abyss`, `text-lamp`, `border-hairline-night`,
`bg-port-fill`, …). **Tailwind's default palette is removed** — `text-slate-500`,
`bg-emerald-500` etc. do not exist. Only `white` and `black` are kept.

**Colour rules**
- Primary CTA = **lamp pill on night**, **ink pill on day**. `variant="primary"` picks the right one.
- Sea-glass green (`starboard`/`go`) is **never** a button or decoration: only the
  availability "open" dot, a success check, a "selected" check.
- Port red only for emergency entry points and errors. Red/green are never the only signal: always a label + icon.
- `mist` / `text-fg-subtle` never sits inside the hero beam path.

## 2. Tokens

**Type** (all fluid 360 → 1440px; utilities set size + line-height + tracking):
`text-display-xl` 40→72 · `text-display-l` 34→60 · `text-h2` 28→44 · `text-h3` 21→28 ·
`text-h4` 19→21 · `text-lead` 18→21 · `text-body-l` 18→19 · `text-body` 17→18 (body default) ·
`text-small` 15 · `text-label` 13 · `text-price` 36→52. `text-xs` is raised to 13px.
**Nothing on the site is below 13px.**

Families: `font-sans` (Instrument Sans, variable wght + wdth) and `font-italic`
(Fraunces Italic, opsz 9–144, weight 400 only, **display only**; never body copy).
There is no mono webfont; Tailwind's `font-mono`/`font-serif` are system stacks.
Fraunces has no upright face: anything set in `font-italic` renders italic.

Helper utilities: `label` (chart label: 13px, 560, uppercase, +0.08em, `font-stretch: 80%`, tabular),
`lede` (lead size, muted, max 34em), `lit` (Fraunces italic, lit colour), `measure` (68ch),
`list-num` (the numbered-list marker, below), `container-site` (1200px content + gutters 16/24/32),
`container-narrow` (768), `container-wide` (1440).

**Typography rules.** Curly apostrophes and quotes in visible copy (’ “ ”; `&rsquo;` in JSX is fine).
When JSX text meets an `{expression}` or a tag across a line break, write the space as `{" "}`.
The Fraunces `lit` accent appears only in a page's H1 and **at most one other heading** per page;
never in body copy, labels, list markers or the footer.

**Numbered lists: one style site-wide.** "01", "02"… as a chart label: `listNumber(i)`
(from `@/components/ui`) inside an `aria-hidden` element with the `list-num` utility, in an
`<ol role="list">` (which already numbers the items for assistive tech). `list-num` sets the
size, weight, tabular figures and colour (fog / slate); don't add a text colour or `lit` to it.
Long-form `<ol>` inside `Prose` gets the same "01" markers automatically.

```tsx
<ol role="list" className="border-t border-hairline">
  {items.map((item, i) => (
    <li key={item.id} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-2 border-b border-hairline py-5">
      <span aria-hidden="true" className="list-num">{listNumber(i)}</span>
      <p>{item.text}</p>
    </li>
  ))}
</ol>
```

**Spacing:** 4px base, on the owner's scale (commit fc2b44a, "Reduce section density").
`py-section` **40→60** · `py-section-tight` **32→44** · `mt-stack` / `gap-stack` 32→48
(heading block → content) · `px-gutter` · `h-header` (56 / 64px). CSS vars: `--gutter`, `--header-h`.
The same tokens exist as `pt-/pb-/mt-/mb-section(-tight)`.

- **Sections divided by a hairline** (the owner's-manual sections on /pricing, /process, /about,
  case-study sections, the home pricing band): split the space around the rule instead of stacking
  two full paddings. Put `pb-section-tight` on the section (space above the next rule) and
  `border-t border-hairline pt-section-tight` on its inner wrapper, so there are ≈ 44 + 44px around
  each rule at 1440 instead of 88 + 88. The first section under a `PageHeader` keeps `py-section`
  and no rule (the header's horizon already divides them).
- **Adjacent top-level surfaces overlap by 1px** (`main > .tone-*` + `.tone-*`, and the same one
  level down, e.g. inside the home page's wrapper): this closes the sub-pixel seam where the abyss
  body showed through as a grey rule between day sections at DPR 1. Nothing to do in pages; just
  don't reset `margin-top` on those sections, and don't put content in a section's last 1px.

**Radii:** `rounded-chip` 6 · `rounded-control` 10 · `rounded-card` 14 · `rounded-media` 20 · CTAs `rounded-full`.
**Shadows:** `shadow-card-day`, `shadow-lift-night`, `shadow-lamp`, `shadow-beacon` (glows come only from lights).
**Easing:** `ease-out`, `ease-in-out`, `ease-lamp`. Durations (CSS vars): `--dur-instant` 100 · `--dur-quick` 160 · `--dur-base` 240 · `--dur-slow` 480ms.

## 3. Rules for page agents

1. **No animation libraries** in site code. three.js / React Three Fiber live only inside a lab
   concept's `_demo/` (`app/lab/<slug>/_demo/`), loaded lazily through `app/lab/_stage/LabStage`.
2. **No text starts hidden.** Never `opacity: 0` on text, no `whileInView`, no JS reveals.
3. **Reveals are CSS only:** `data-reveal` on a text block (translate 16px → 0) or
   `data-reveal="media"` on an image/figure. Media may fade from 0.35, **text never dims**: when
   the block contains a `.browser-bar` or a `<figcaption>`, the block only rises and scales, and
   just its picture (`.screenshot-viewport`, or a bare `img`) fades, on the block's own view
   timeline. A bare image wrapper still fades as a whole. A CSS poster (`role="img"`) with text in
   it is not faded. **Never inside the first viewport** of any page (not in the hero, not in a
   `PageHeader`). Browsers without scroll-driven animations simply show everything.
4. Every animation or transform transition goes inside
   `@media (prefers-reduced-motion: no-preference)`. No infinite animations. No smooth-scroll JS.
5. One `<h1>` per page (`PageHeader` renders it). Give sections `labelledBy` + an `id` on the H2.
6. Icons: `import { ArrowRight } from "@/components/ui/icons"` (Lucide's paths as plain server
   SVG, same names and props as `lucide-react`; `type LucideIcon` works too). Not `lucide-react`:
   its components are client components, so each icon became a client reference in the RSC
   payload. `strokeWidth={1.75}`, `aria-hidden="true"` (the default), next to a text label.
   To add an icon, copy its `__iconNode` into `icons.tsx` (see the file header).
   Fixed meanings: ShieldCheck = registered/insured · FilePen = fixed fee · KeyRound = you own it ·
   UserRound = straight to Beni · Timer = timeline · Check = inclusion · LifeBuoy = emergency only ·
   ArrowRight = internal · ArrowUpRight = external · Phone/Mail = direct line · Handshake = guarantee.
   Banned motifs: anchors, ship wheels, compass roses, waves, gulls, Sparkles.
7. Facts come from `content/*.ts` only. The build runs `scripts/honesty-check.mjs` first
   (ratings, review counts, slot counts, hard-coded seasons, agency voice, banned puffery,
   compliance-badge claims such as a WCAG version or SOC number, foreign `*.vercel.app` links).
   Write budgets on `/colophon` as targets in plain words, not as badge-style claims.
8. Metadata: `export const metadata = pageMetadata({...})` from `lib/metadata.ts`; JSON-LD via
   `<JsonLd data={graph(...)} />` with builders from `lib/schema.ts` (the layout already emits org/website/person).
9. Pages that show `AvailabilityLine` export `export const revalidate = 21600;` (6h; a literal,
   because Next reads route-segment config statically). The root layout sets
   `revalidate = 86400`, so every other page re-renders daily (the footer's © year).
10. **Links to an #anchor** (`#professional`, `/pricing#after-launch`, `/work#concept-lab`) go
   through `TextLink` / `LinkButton` (they render a plain `<a>` for any href with a `#`) or a plain
   `<a>`, **never `next/link`**. next/link cancels the browser's fragment navigation, so keyboard
   and screen-reader position stayed behind (or fell to `<body>` on another page); a native jump
   moves both to the target. **Don't put `tabIndex={-1}` on anchor targets**: a focusable section
   takes focus on every click inside it and the next Tab jumps back to its top. `html` has
   `scroll-padding-top` (header + 16px), so targets land below the sticky header.
11. **Tap targets ≥ 24px** for buttons and standalone links. `TextLink` adds `link-standalone`
   (inline-flex, min 24px) automatically for `arrow` and external links; pass `standalone` for
   another link that stands alone (e.g. "See what Professional includes"), or `standalone={false}`
   for an external link inside a sentence.

## 4. Hooks into the chrome

- **Clear header over a night hero:** put `data-page="home"` (home) or `data-header="clear"` on any
  element of the page. The header then starts transparent and tints to abyss/.9 + blur over the
  first 80px of scroll (CSS scroll-driven; solid everywhere else and under reduced motion).
  To pull a hero under the sticky header use `-mt-[var(--header-h)]` + matching top padding.
- **Header beacon sync (home only):** the header mark's beacon has `.header-beacon` (+ a
  `.header-beacon-glow` halo) and the svg carries `data-beacon="lit"`. CSS in `globals.css`
  brightens it **once** (1.1s) after `--beacon-sync-delay` (default `3.3s`) when
  `html:has([data-page="home"])` and `<html>` is not yet `data-first-light="done"`; the same
  declaration stays applied once `data-first-light="done"` is set, so the glow is never cut off
  and never replays on client-side navigation. The Home agent only needs to: set
  `data-page="home"` on its root `<div>`, and have `FirstLightDone` set
  `document.documentElement.dataset.firstLight = "done"` on the beam's `animationend`.
  To retune: `:root { --beacon-sync-delay: 3.5s }` (it must be on `:root`; the header is outside the page).
- **Skip link** → `#main` (the layout's `<main id="main">`, no tabindex: the native jump moves the
  keyboard starting point, and a focusable `<main>` would take focus on every click).
- **Footer nav** has `id="footer-nav"`: the mobile Menu control links there before JS loads.
- **Scroll offsets:** `html { scroll-padding-top: header + 16px }`, so `#anchors` land below the header.

## 5. Catalog

### Brand — `components/brand/`
| Component | Props | Notes |
|---|---|---|
| `Mark` | `size?` px width (36) · `tone?` `"night"\|"day"\|"current"` · `lit?` (true) · `sync?` · `className?` | O + horizon + beacon, viewBox 36×24. Night: moonlight + lamp beacon; day: all ink; current: currentColor. `lit={false}` = unlit beacon ring (404, paused). Stroke 2.4 ≤20px, 2.0 ≤40, 1.6 ≥48. Always `aria-hidden`. |
| `Lockup` | `variant?` `"primary"\|"compact"\|"responsive"\|"footer"` · `tone?` · `lit?` · `sync?` · `markSize?` | Not a link: wrap in `<Link href="/" aria-label="Old Saybrook IT Solutions, home">`. The footer variant's place line is `aria-hidden`, so that link name still contains everything announced (label-in-name). Reads `content/brand.ts` (it renders inside the client menu). |

```tsx
<Mark size={96} lit={false} />
<Link href="/" aria-label="Old Saybrook IT Solutions, home"><Lockup variant="footer" /></Link>
```

### Layout — `components/ui/`
| Component | Props | Notes |
|---|---|---|
| `Section` | `tone?` `"night"\|"day"\|"dusk"\|"abyss"` · `id?` · `labelledBy?` · `container?` (true \| `"narrow"` \| `"wide"` \| false) · `rhythm?` `"default"\|"tight"\|"none"` · `as?` · `className?` | Applies `.night/.day` + `tone-*` + `py-section`. Wraps children in a `Container` unless `container={false}`. |
| `Container` | `size?` `"default"\|"narrow"\|"wide"` · `as?` · `className?` | 1200 / 768 / 1440px of content + gutters. |
| `toneClass(tone)` | — | The class string a tone applies (for custom wrappers). |

```tsx
<Section tone="day" id="pricing" labelledBy="pricing-title">
  <Label>Pricing</Label>
  <Heading id="pricing-title" className="mt-3">Plain prices. <Lit>Fixed fees.</Lit></Heading>
  <div className="mt-stack">…</div>
</Section>
```

### Type — `components/ui/Typography.tsx`
| Component | Props | Notes |
|---|---|---|
| `Label` | `as?` (p) · `tone?` `"muted"\|"fg"\|"subtle"\|"lit"\|"go"\|"stop"` · `id?` | Chart label. |
| `Heading` | `as?` h1–h4/p (h2) · `size?` `"display-xl"\|"display-l"\|"h2"\|"h3"\|"h4"` · `id?` | Sans 600, balanced. Size defaults from level. |
| `Lit` | `as?` (em) · `size?` `"display"` (1.08em, the H1 lit line) \| `"inline"` (1.05em) \| `"inherit"` | Fraunces italic in lamp/saybrook. |
| `Lede` | `id?` · `className?` | Lead paragraph. |
| `Prose` | `as?` · `className?` | 68ch long-form: spacing, lists with hairline bullets, link styling for bare `<a>`. |

```tsx
<h1 className="text-display-xl font-semibold">
  <span className="block">Websites for the shoreline,</span>
  <Lit size="display" className="block">built to be found.</Lit>
</h1>
```

### Actions — `components/ui/LinkButton.tsx`
| Component | Props | Notes |
|---|---|---|
| `LinkButton` | `href` · `variant?` `"primary"\|"lamp"\|"ink"\|"ghost"\|"port"` · `size?` `"md"` (44px) \| `"lg"` (48px) · `arrow?` · `icon?` · `block?` · `external?` · `newTab?` + anchor attrs | Pill. Internal → `next/link`; `http(s)` → `<a rel="noopener">` with ↗; `tel:`/`mailto:` and any href with a `#` → plain `<a>` (rule 10). Hover: lamp → filament + bloom; arrow nudges 2px; press .98. For a name that differs from the visible text (e.g. "Start with a free call: Essentials"), pass `aria-label`; don't append an `sr-only` span (Chrome adds a space before it). |
| `Button` | same styling props + button attrs (`type` defaults to `"button"`) | For forms and dialog triggers. |
| `TextLink` | `href` · `arrow?` · `external?` · `newTab?` · `variant?` `"link"\|"quiet"` · `standalone?` (default: `arrow` or external) | Underline lights edge → currentColor, 1 → 2px. External links get ↗. `standalone` → `link-standalone` (≥ 24px tall, rule 11). Same `#` rule as `LinkButton`. |
| `buttonClasses({variant,size,block,className})` | — | The class string, for custom elements. |

```tsx
<LinkButton href="/contact" size="lg" arrow>Get a free homepage mockup</LinkButton>
<LinkButton href="/pricing" variant="ghost" size="lg">See pricing</LinkButton>
<LinkButton href="/emergency" variant="port" icon={<LifeBuoy strokeWidth={1.75} />}>Website emergency</LinkButton>
<TextLink href="/process" arrow>The full process</TextLink>
```

### Labels and proof — `components/ui/Tag.tsx`, `Availability.tsx`, `DirectLine.tsx`
| Component | Props | Notes |
|---|---|---|
| `Tag` | `kind` `"client"\|"product"\|"concept"\|"personal"\|"info"\|"port"` · `children?` | Work kinds show their glyph and default to `KIND_LABEL[kind]`. Concept = dashed + lamp; personal = dashed + muted; product/info = link tint; port = red tint. |
| `KindGlyph` | `kind` (work kind) | ● client · ■ product · ◌ concept/personal, as SVG from `KIND_GLYPH` (readable in grayscale/forced colours). Use it in the /work legend. |
| `AvailabilityLine` | `variant?` `"label"\|"text"` · `reply?` (true) | `getAvailability()` + steady dot (sea-glass open / unlit ring paused) + "Replies within 24 hours". No flashing. |
| `BeaconDot` | `state` `"open"\|"paused"` | The 8px dot alone (decorative; pair with text). |
| `DirectLine` | `layout?` `"stack"\|"inline"` | Phone + email links (44px targets). |
| `EmailText` | `email` | The address with a `<wbr>` after the `@`, so it wraps there, not mid-word. Keep `[overflow-wrap:anywhere]` on the link only as the last resort for a column narrower than the domain. |

```tsx
<Tag kind="concept">Concept · fictional restaurant</Tag>
<AvailabilityLine />
```

### Frames and media — `components/ui/Frames.tsx`, `BrowserBar.tsx`, `Screenshot.tsx`
| Component | Props | Notes |
|---|---|---|
| `Frame` | `as?` · `radius?` `"card"\|"media"\|"control"` | Solid 1px edge = real work. Brightens on hover of itself or a `[data-card]` ancestor. |
| `DashedFrame` | `as?` · `radius?` · `innerClassName?` (backgrounds/padding go here) | SVG rect, `stroke-dasharray 6 5` = concept/personal. |
| `BrowserBar` | `url?` · `concept?` | 28px bar: the real URL as text, or "Concept · fictional" in lamp. No fake traffic lights, no invented URLs. |
| `ScreenshotFigure` | `image` (static import) · `alt` · `sizes` · `url?` · `concept?` · `bar?` · `caption?` · `capturedOn?` (ISO) · `aspect?` (e.g. `"16/10"`) · `peek?` · `preload?` · `reveal?` · `radius?` · `quality?` (70\|80) · `children?` | **Import from `@/components/ui/Screenshot`** (not in the barrel: `next/image`). `<figure>` + frame + bar + `next/image` (blur placeholder, AVIF/WebP) + caption "Captured Sep 22, 2026". `concept` → dashed. Pass `children` instead of `image` for a CSS poster. Only use `preload` for a genuinely above-the-fold image. `reveal`: the figure rises, only the picture fades. |
| `displayUrl(url)` · `formatCaptured(iso)` · `listNumber(i)` | — | In `format.ts` (and the barrel): "whole-health-wellness.com" · "Sep 22, 2026" · "01". |

- **Peek** (work cards, SPEC §2): set `peek` and an `aspect` wider than the screenshot; the image pans
  top → bottom over 4s on hover (fine pointers, motion allowed). Put `data-peek-host` on the card
  so hovering anywhere on the card triggers it. Add `data-card` to a card to get the 2px lift and
  the frame brightening on hover/focus-within.

```tsx
import whwHome from "@/app/_media/work/whole-health-wellness/home-desktop.jpg";
<article data-card data-peek-host className="relative">
  <ScreenshotFigure image={whwHome} alt="Whole Health Wellness homepage on desktop: …"
    sizes="(min-width: 1024px) 760px, 100vw" url="https://whole-health-wellness.com"
    aspect="16/9" peek capturedOn="2026-09-22" reveal />
  …
</article>
```

### Page furniture — `components/ui/`
| Component | Props | Notes |
|---|---|---|
| `PageHeader` | `label?` · `title` (the H1) · `lede?` · `tone?` `"night"\|"day"` · `titleId?` ("page-title") · `children?` | Inner-page header with a static horizon rule + beacon (lamp on night, ink on day) along the bottom. Night uses the abyss surface. |
| `CtaBand` | `title` · `sub?` · `primary {href,label}` · `secondary?` · `titleId?` ("cta-title") · `tone?` (night) | Closing band: H2 + sub + primary (lamp) + ghost. Use a unique `titleId` if two appear on a page. |
| `Details` | `summary` · `children` · `name?` (exclusive group) · `open?` · `id?` | Native `<details>`, ≥48px summary, hairline divider, chevron. Height animates in Chromium only. Zero JS. Wrap a list in `border-t border-hairline`. |
| `Dialog` (client; **import from `@/components/ui/Dialog`**) | `title` · `description?` · `triggerLabel` · `triggerVariant?` (ghost) · `triggerSize?` · `triggerClassName?` · `fallbackHref?` · `size?` `"sm"\|"md"\|"lg"\|"full"` · `tone?` · `closeLabel?` · `onOpenChange?` (client callers only) | Native `showModal()`: focus → Close button, Esc/backdrop close, focus returns to the trigger, scroll lock, `@starting-style` entry. With `fallbackHref` the trigger is a link until JS loads. |
| `JsonLd` | `data` (a `graph(...)` or node) | Escapes `<`. |

```tsx
<PageHeader label="Pricing" title="Plain prices. Fixed fees." tone="day"
  lede="Every project is a fixed fee, line-itemed and signed before work starts." />

<CtaBand title="Want yours on this page?" sub="Start with a free call."
  primary={{ href: "/contact", label: "Start a project" }} />

{homeFaq.map((f) => <Details key={f.q} summary={f.q} name="faq"><p>{f.a}</p></Details>)}

<Dialog title="Example" size="full" triggerLabel={<><Maximize2 aria-hidden /> Full screen</>}>…</Dialog>
```

### Site chrome — `components/site/` (used by `app/layout.tsx`; pages don't render these)
| Component | Notes |
|---|---|
| `SiteHeader` | Sticky, night, 56/64px. Nav from `content/site.ts` (`/lab/*` marks Work current). Desktop phone link + lamp "Start a project →"; mobile 44px call button + Menu. Mark is unlit when availability is paused. Fits 320px: below 360px "Menu" is visually hidden and the control is a 44px icon button (its name stays "Menu"). |
| `NavLinks` (client) | `aria-current="page"` on the exact page, `"true"` inside a section; 4px lamp dot under the current link. |
| `MobileMenu` (client) | Native dialog sheet; see §4. |
| `SiteFooter` | Brand block (lockup + tagline in sans) / Studio / Lab / Help / Reach, legal line with the © year (America/New_York, right within a day of New Year: the layout revalidates daily), `PerfReadout` last. lg: brand row, then nav \| reach; xl: three columns. |
| `PerfReadout` (client) | `variant="line"` (footer) or `"panel"` (for `/colophon`: TTFB, first content, LCP, CLS, transferred bytes, `n/a` when the browser doesn't report one, "Measure again"). Measures in the browser only. Waits for load **and** the first contentful paint (5s cap), with `buffered` observers, then updates on late LCP / layout-shift entries. Every number is rounded **up** at the precision shown. Says "main content" only when LCP was reported (otherwise "finished loading"). Labels soft-navigated numbers as "the first page you opened". |

## 6. lib helpers

- `lib/metadata.ts` — `pageMetadata({ title, description, path, noindex?, ogImage?, absoluteTitle?, ogType? })`
  → canonical, OG, Twitter (always with an image). Pass the bare title; the layout adds " · Old Saybrook IT".
  Pass `ogImage: null` if the route has its own `opengraph-image.tsx`. The default image is the root
  `app/opengraph-image.tsx` card at `/opengraph-image?v=<fingerprint>` with `DEFAULT_OG_ALT` (name,
  tagline, place, price floor). The fingerprint changes whenever the card's text or
  `meta.contentUpdatedOn` changes, so share previews refresh; Next's own `?hash` isn't exposed to code
  and is computed from the .tsx source, so it would miss a price change in `content/pricing.ts`.
- `lib/schema.ts` — `graph(...)`, `org()`, `website()`, `person()`, `webPage({path,name,description})`,
  `breadcrumbList([{name,path}])` (Home is prepended), `offerCatalog()`, `creativeWork({...})`,
  `softwareApplication({...})` (no offers), `contactPage(...)`, `profilePage(...)`; ids `ORG_ID`,
  `WEBSITE_ID`, `PERSON_ID`, `CATALOG_ID`. No ratings, reviews or FAQPage — ever. `org()` carries
  `logo` (the 180px `/apple-icon` mark) and `image` (the default OG card); `website()` carries
  `alternateName` (short name + "OSITS"). A page whose graph references `PERSON_ID` as `mainEntity`
  (e.g. /about's `profilePage`) should also include `person()` in its own `graph(...)`, so the node
  resolves inside the same script for validators that don't join blocks.

```tsx
export const metadata = pageMetadata({
  title: "Website pricing, fixed fee from $1,499",
  description: "Essentials from $1,499, …",
  path: "/pricing",
});
<JsonLd data={graph(webPage({ path: "/pricing", name: "Pricing" }), breadcrumbList([{ name: "Pricing", path: "/pricing" }]), offerCatalog())} />
```

## 7. Legacy

The old tokens (`ink-*`, `brand-*`, `font-editorial`, `font-display`) and `app/_components/` are
gone; the lab demos live in `app/lab/<slug>/_demo/`, framed by `app/lab/_stage/`.
