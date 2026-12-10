import type { Metadata } from "next";
import Link from "next/link";
import { BASE, EMAIL, PHONE, PHONE_HREF, SHARPENER } from "../../_ui/data";
import { ToolGlyph, type GlyphId } from "../../_ui/glyphs";
import { PAGES } from "../../_ui/pages";

export const metadata: Metadata = { title: PAGES.about.title, description: PAGES.about.description };

const METHOD: { glyph: GlyphId; title: string; body: string }[] = [
  {
    glyph: "chef",
    title: "Kitchen knives: water stones",
    body: "A coarse stone to set the edge, a 1000 grit to refine it and a 6000 grit to polish, then a few passes on a leather strop. The angle follows the knife: about 15 degrees a side for thin Japanese blades, about 20 for heavier German ones. No grinding wheels, so the steel never gets hot.",
  },
  {
    glyph: "bread",
    title: "Serrated knives: one scallop at a time",
    body: "Each serration is honed with a tapered ceramic rod, then the burr is taken off the flat side. The teeth keep their shape.",
  },
  {
    glyph: "pruners",
    title: "Garden tools: the belt",
    body: "Pruners, loppers, hedge shears, hatchets and mower blades go on a slow belt grinder with a water bath beside it, dipped often so the edge keeps its temper. Then a file and a hone by hand, sap cleaned off and pivots oiled. Mower blades are balanced on a cone before they go back.",
  },
  {
    glyph: "scissors",
    title: "Scissors and shears: the original angle",
    body: "Each blade is honed flat at the angle it left the factory with, the pivot is cleaned and set, and they’re tested on cloth. Never on paper, which dulls them again.",
  },
  {
    glyph: "chisel",
    title: "Workshop edges: flat and square",
    body: "Chisels and plane irons get their backs flattened on a stone, then the bevel is honed in a guide so it stays square to the sides.",
  },
];

const CARE = [
  { title: "Wash by hand, dry straight away.", body: "A dishwasher knocks edges against other things and the heat loosens handles." },
  { title: "Cut on wood or plastic.", body: "Glass, stone and plates roll an edge over in a few strokes." },
  { title: "Store it so the edge touches nothing.", body: "A block, a magnetic strip or a blade guard. Not loose in a drawer." },
  { title: "Hone before you cook.", body: "A few light strokes on a steel straighten the edge. It doesn’t sharpen it, but it keeps a sharp knife sharp longer." },
  { title: "Wipe garden tools after use.", body: "Sap and soil hold water. Wipe the blades, oil the pivot, hang them up dry." },
  { title: "Bring them wrapped.", body: "A towel, a sleeve or the box they came in. Loose blades in a tote bag lose their tips." },
];

export default function AboutPage() {
  return (
    <>
      <header className="bb-pagehead">
        <div className="bb-wrap">
          <p className="bb-eyebrow">About</p>
          <h1 className="bb-h1">One person, one van, five stops</h1>
        </div>
      </header>

      <section className="bb-sec bb-sec-tight" aria-labelledby="bb-who-h">
        <div className="bb-wrap bb-about">
          <div className="bb-about-copy">
            <h2 id="bb-who-h" className="bb-h2">
              The sharpener
            </h2>
            <p>
              I’m {SHARPENER}. I cooked on restaurant lines for years, and I was always the one sharpening everyone
              else’s knives at the end of a Sunday shift. The van came later: an old box truck, fitted out with a
              bench, a rack of water stones, a belt grinder for garden tools and a tank of water to keep everything
              cool.
            </p>
            <p>
              Every edge is done by me, at the counter on the side of the van, usually while you watch. If a knife is
              too far gone to be worth the price, I say so before I start.
            </p>
            <p className="bb-about-contact">
              <a href={PHONE_HREF}>{PHONE}</a>
              <span aria-hidden="true"> · </span>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>
          <dl className="bb-facts">
            <div>
              <dt>Route</dt>
              <dd>Tuesday to Saturday, five stops</dd>
            </div>
            <div>
              <dt>Turnaround</dt>
              <dd>While you wait, or by the end of the stop</dd>
            </div>
            <div>
              <dt>Payment</dt>
              <dd>At the van, cash or card</dd>
            </div>
            <div>
              <dt>Off days</dt>
              <dd>Sunday and Monday: flattening stones, servicing the van</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="bb-sec bb-sec-ruled" aria-labelledby="bb-method-h">
        <div className="bb-wrap">
          <div className="bb-sec-head">
            <h2 id="bb-method-h" className="bb-h2">
              The method
            </h2>
            <p>Water stones for knives, a belt for garden tools, and the right angle for each.</p>
          </div>
          <ul className="bb-method">
            {METHOD.map((m) => (
              <li key={m.title} className="bb-method-item">
                <ToolGlyph id={m.glyph} className="bb-method-glyph" />
                <h3 className="bb-h3">{m.title}</h3>
                <p>{m.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bb-sec bb-sec-ruled" aria-labelledby="bb-care-h">
        <div className="bb-wrap">
          <div className="bb-sec-head">
            <h2 id="bb-care-h" className="bb-h2">
              Keeping an edge
            </h2>
            <p>A sharp knife stays sharp for months with a little care. Six habits that make the difference:</p>
          </div>
          <ol className="bb-care">
            {CARE.map((c, i) => (
              <li key={c.title}>
                <span className="bb-care-n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p>
                  <strong>{c.title}</strong> {c.body}
                </p>
              </li>
            ))}
          </ol>
          <p className="bb-sec-foot">
            When it does go dull, <Link href={`${BASE}/route`}>the van is out Tuesday to Saturday</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
