import type { ReactNode } from "react";
import { stops, type ItemId, type StopId } from "./data";

/**
 * Flat silhouettes of what gets sharpened, drawn on a 160 × 48 grid with the
 * handle on the left and the edge on the right. `h` is the handle (ink), `s`
 * the steel, `p` a hole or rivet (paper), `x` a stroke. All decorative.
 */

/** Bread-knife blade: straight spine, rounded tip, scalloped edge. */
function serratedBlade(): string {
  let d = "M44 16H150C154 16 157 19 157 22.5C157 26 154 29 150 29";
  for (let x = 150; x > 50; x -= 5) d += `Q${x - 2.5} 25.6 ${x - 5} 29`;
  return `${d}H44z`;
}
const BREAD_BLADE = serratedBlade();

export type GlyphId = ItemId;

const GLYPHS: Record<GlyphId, ReactNode> = {
  chef: (
    <>
      <path className="h" d="M4 21.5A3.5 3.5 0 0 1 7.5 18H46v12H7.5A3.5 3.5 0 0 1 4 26.5z" />
      <path className="p" d="M18.6 24a1.6 1.6 0 1 0-3.2 0a1.6 1.6 0 1 0 3.2 0zM32.6 24a1.6 1.6 0 1 0-3.2 0a1.6 1.6 0 1 0 3.2 0z" />
      <path className="h" d="M46 15.5h6v17h-6z" />
      <path className="s" d="M52 16H120C138 16 150 19 157 24C146 32 126 37 102 37H52z" />
    </>
  ),
  paring: (
    <>
      <path className="h" d="M26 21A3 3 0 0 1 29 18H72v11H29A3 3 0 0 1 26 26z" />
      <path className="p" d="M41.5 23.5a1.5 1.5 0 1 0-3 0a1.5 1.5 0 1 0 3 0zM57.5 23.5a1.5 1.5 0 1 0-3 0a1.5 1.5 0 1 0 3 0z" />
      <path className="s" d="M72 18.5H112C122 18.5 129 20.5 135 23.5C127 28 117 31 104 31H72z" />
    </>
  ),
  bread: (
    <>
      <path className="h" d="M4 20.5A3.5 3.5 0 0 1 7.5 17H44v12H7.5A3.5 3.5 0 0 1 4 25.5z" />
      <path className="p" d="M17.6 23a1.6 1.6 0 1 0-3.2 0a1.6 1.6 0 1 0 3.2 0zM31.6 23a1.6 1.6 0 1 0-3.2 0a1.6 1.6 0 1 0 3.2 0z" />
      <path className="s" d={BREAD_BLADE} />
    </>
  ),
  cleaver: (
    <>
      <path className="h" d="M4 24.5A3.5 3.5 0 0 1 7.5 21H44v11H7.5A3.5 3.5 0 0 1 4 28.5z" />
      <path className="s" fillRule="evenodd" d="M44 7H150a4 4 0 0 1 4 4V37C154 40.5 151 42 147 42H44zM142 14.5a4 4 0 1 0-8 0a4 4 0 1 0 8 0z" />
    </>
  ),
  repair: (
    <>
      <path className="h" d="M4 21.5A3.5 3.5 0 0 1 7.5 18H46v12H7.5A3.5 3.5 0 0 1 4 26.5z" />
      <path className="h" d="M46 15.5h6v17h-6z" />
      <path className="s" d="M52 16H126L139 23.5L134 26.5C124 33 114 37 100 37H84L80.5 33L77 37H52z" />
      <path className="x" d="M143 16l3 3M147 24h4M143 31l3-3" />
    </>
  ),
  scissors: (
    <>
      <path className="h" fillRule="evenodd" d="M5 13a15 10 0 1 0 30 0a15 10 0 1 0-30 0zM11 13a9 5 0 1 0 18 0a9 5 0 1 0-18 0z" />
      <path className="h" fillRule="evenodd" d="M5 35a15 10 0 1 0 30 0a15 10 0 1 0-30 0zM11 35a9 5 0 1 0 18 0a9 5 0 1 0-18 0z" />
      <path className="h" d="M32 8L60 20.5L58 25L30 17zM30 31L58 23L60 27.5L32 40z" />
      <path className="s" d="M56 18.2L157 23.3L56 23.7zM56 24.3L157 23.9L56 29.8z" />
      <path className="p" d="M60.4 24a2.4 2.4 0 1 0-4.8 0a2.4 2.4 0 1 0 4.8 0z" />
    </>
  ),
  shears: (
    <>
      <path className="h" fillRule="evenodd" d="M4 12a12 8 0 1 0 24 0a12 8 0 1 0-24 0zM9 12a7 3.6 0 1 0 14 0a7 3.6 0 1 0-14 0z" />
      <path className="h" fillRule="evenodd" d="M3 35a19 11 0 1 0 38 0a19 11 0 1 0-38 0zM9 35a13 6 0 1 0 26 0a13 6 0 1 0-26 0z" />
      <path className="h" d="M26 7L52 20.5L50 25L24 15zM36 29L50 23L52 27.5L39 36z" />
      <path className="s" d="M48 18.5L158 23.3L48 23.7zM48 24.3L158 23.9L48 30z" />
      <path className="p" d="M52.4 24a2.4 2.4 0 1 0-4.8 0a2.4 2.4 0 1 0 4.8 0z" />
    </>
  ),
  pruners: (
    <>
      <path className="h" d="M8 9C36 10 64 14 92 19.5L90 25C62 21 36 18.5 8 18A4.5 4.5 0 0 1 8 9z" />
      <path className="h" d="M8 30C36 29.5 62 27 90 23L92 28.5C64 34 36 38 8 39A4.5 4.5 0 0 1 8 30z" />
      <path className="s" d="M86 21C104 11 126 7 152 9C140 18 120 25 96 27.5z" />
      <path className="h" d="M90 27C112 29.5 132 27 150 19C147 29 128 38 104 37L90 31z" />
      <path className="p" d="M96.5 24a2.5 2.5 0 1 0-5 0a2.5 2.5 0 1 0 5 0z" />
    </>
  ),
  loppers: (
    <>
      <path className="h" d="M4 13A3.5 3.5 0 0 1 7.5 9.5H40v8H7.5A3.5 3.5 0 0 1 4 14z" />
      <path className="h" d="M4 34A3.5 3.5 0 0 1 7.5 30.5H40v8H7.5A3.5 3.5 0 0 1 4 35z" />
      <path className="s" d="M40 11L118 20.5L117 24L40 16.5zM40 31.5L117 24L118 27.5L40 37z" />
      <path className="s" d="M113 21.5C125 14 140 10.5 157 12.5C149 20 135 25.5 120 27.5z" />
      <path className="h" d="M116 27C131 28 145 25 156 19C154 28 140 35 124 34L115 30z" />
      <path className="p" d="M120 24a2.2 2.2 0 1 0-4.4 0a2.2 2.2 0 1 0 4.4 0z" />
    </>
  ),
  hedge: (
    <>
      <path className="h" d="M4 14.5A3.5 3.5 0 0 1 7.5 11H46v8H7.5A3.5 3.5 0 0 1 4 15.5z" />
      <path className="h" d="M4 32.5A3.5 3.5 0 0 1 7.5 29H46v8H7.5A3.5 3.5 0 0 1 4 33.5z" />
      <path className="h" d="M46 11.5L70 20.5L68 25L46 19zM46 29L68 23L70 27.5L46 36.5z" />
      <path className="s" d="M66 16.5H148L158 23.2H66zM66 24.8H158L148 31.5H66z" />
      <path className="p" d="M71.6 24a2.6 2.6 0 1 0-5.2 0a2.6 2.6 0 1 0 5.2 0z" />
    </>
  ),
  mower: (
    <path className="s" fillRule="evenodd" d="M3 25L10 18.5H56L62 21H98L104 18.5H150L157 25L150 31H137L129 27.5H31L23 31H10zM84 24.5a4 4 0 1 0-8 0a4 4 0 1 0 8 0zM62 24.5a2.4 2.4 0 1 0-4.8 0a2.4 2.4 0 1 0 4.8 0zM102.8 24.5a2.4 2.4 0 1 0-4.8 0a2.4 2.4 0 1 0 4.8 0z" />
  ),
  hatchet: (
    <>
      <path className="h" d="M7 27C40 25 90 25 152 26V33C90 34 40 34 8 33A3 3 0 0 1 7 27z" />
      <path className="s" d="M121 41V25L111 8C123 1.5 143 1.5 155 6.5L147 25V41z" />
    </>
  ),
  chisel: (
    <>
      <path className="h" d="M4 19A5 5 0 0 1 9 14H44C50 14 54 17.5 58 20V28C54 30.5 50 34 44 34H9A5 5 0 0 1 4 29z" />
      <path className="s" d="M58 20H149L156 28H58z" />
    </>
  ),
  plane: (
    <>
      <path className="s" fillRule="evenodd" d="M22 10H146L156 38H22A4 4 0 0 1 18 34V14A4 4 0 0 1 22 10zM41 24a5 5 0 1 0-10 0a5 5 0 1 0 10 0zM44 24A3 3 0 0 1 47 21H94a3 3 0 0 1 0 6H47A3 3 0 0 1 44 24z" />
      <path className="h" d="M141 10H146L156 38H151z" opacity="0.35" />
    </>
  ),
};

export function ToolGlyph({ id, className }: { id: GlyphId; className?: string }) {
  return (
    <svg
      className={className ? `bb-glyph ${className}` : "bb-glyph"}
      viewBox="0 0 160 48"
      aria-hidden="true"
      focusable="false"
    >
      {GLYPHS[id]}
    </svg>
  );
}

/** The business's mark: a bevel on a whetstone-coloured tile. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className ?? "bb-mark"} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect className="bb-mark-tile" width="32" height="32" rx="3" />
      <path className="bb-mark-cut" d="M7 25L25 7V25z" />
    </svg>
  );
}

/** The owner's-side glyph: the same bevel, in the glyph's own ink. */
export function OwnerGlyph() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M3 16.5L16.5 3V16.5z" fill="currentColor" />
    </svg>
  );
}

/** The van, side on, on a ruled road. */
export function Van({ className }: { className?: string }) {
  return (
    <svg className={className ? `bb-van ${className}` : "bb-van"} viewBox="0 0 260 120" aria-hidden="true" focusable="false">
      <path className="bb-van-road" d="M0 111.5H260" />
      <path className="bb-van-body" d="M10 20A6 6 0 0 1 16 14H168V95H10z" />
      <path className="bb-van-body" d="M168 36H213C219 36 223 39 226 44L245 71C248 75 250 79 250 85V95H168z" />
      <path className="bb-van-glass" d="M178 44H211L227 68H178z" />
      <path className="bb-van-glass" d="M10 67.5H168V79.5H10z" />
      <path className="bb-van-stripe" d="M10 69.5H168V77.5H10z" />
      <path className="bb-van-glass" d="M174 76h12v3h-12z" />
      <g transform="translate(26 33) scale(0.78)">
        <path className="bb-van-glass" d="M4 21.5A3.5 3.5 0 0 1 7.5 18H46v12H7.5A3.5 3.5 0 0 1 4 26.5z" />
        <path className="bb-van-glass" d="M46 15.5h6v17h-6z" />
        <path className="bb-van-glass" d="M52 16H120C138 16 150 19 157 24C146 32 126 37 102 37H52z" />
      </g>
      <circle className="bb-van-well" cx="52" cy="96" r="19" />
      <circle className="bb-van-well" cx="207" cy="96" r="19" />
      <circle className="bb-van-wheel" cx="52" cy="96" r="15" />
      <circle className="bb-van-wheel" cx="207" cy="96" r="15" />
      <circle className="bb-van-glass" cx="52" cy="96" r="5.5" />
      <circle className="bb-van-glass" cx="207" cy="96" r="5.5" />
    </svg>
  );
}

/**
 * The route as a drawing (clearly not a real map): a harbor, a river, a few
 * roads, and the five stops as labelled pins in HTML so their text keeps its
 * size on a phone. `today` lights one pin after mount.
 */
export function RouteMap({ today, className }: { today?: StopId | null; className?: string }) {
  const label = `A drawing of the weekly route, not to scale: ${stops
    .map((s) => `${s.dayName}, ${s.place}`)
    .join("; ")}.`;
  return (
    <figure className={className ? `bb-map ${className}` : "bb-map"}>
      <div className="bb-map-art" role="img" aria-label={label}>
        <svg viewBox="0 0 640 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <rect className="bb-map-land" width="640" height="400" />
          <path className="bb-map-water" d="M0 318C70 300 120 334 196 322S320 286 404 304S548 340 640 312V400H0z" />
          <path className="bb-map-hatch" d="M24 352H112M150 366H262M300 346H380M420 372H520M556 350H620M60 384H170M236 390H330M462 392H600" />
          <path className="bb-map-river" d="M70 0C92 60 54 110 84 170S60 260 98 318" />
          <path className="bb-map-road" d="M0 248C120 236 220 252 300 244S470 222 640 214" />
          <path className="bb-map-road" d="M300 244C330 200 380 176 410 164S490 100 530 60S580 20 600 0" />
          <path className="bb-map-road" d="M0 128C80 136 150 132 200 132S300 150 410 164" />
          <path className="bb-map-lane" d="M200 132C196 180 204 210 196 246M410 164C420 210 440 240 460 300M300 244V310M90 250C120 210 160 190 200 132" />
          <path className="bb-map-route" d="M301 244C340 210 380 180 410 164C450 130 500 90 531 64C440 80 300 110 198 132C160 170 120 210 90 252" />
          <path className="bb-map-north" d="M604 76V44M596 54L604 42L612 54" />
        </svg>
        {stops.map((s) => (
          <span
            key={s.id}
            className="bb-pin"
            data-today={today === s.id ? "" : undefined}
            style={{ left: `${s.pin.x}%`, top: `${s.pin.y}%` }}
            aria-hidden="true"
          >
            {s.dayShort}
          </span>
        ))}
        <span className="bb-map-town" aria-hidden="true">
          Port Wren
        </span>
        <span className="bb-map-harbor" aria-hidden="true">
          Harbor
        </span>
      </div>
      <figcaption className="bb-map-cap">A drawing of the route, not to scale.</figcaption>
    </figure>
  );
}
