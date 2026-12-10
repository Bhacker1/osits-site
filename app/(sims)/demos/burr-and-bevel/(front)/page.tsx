import Link from "next/link";
import { BASE, dollars, itemById, type ItemId } from "../_ui/data";
import { ToolGlyph, Van, type GlyphId } from "../_ui/glyphs";
import { TodayPanel } from "../_ui/TodayPanel";

const SHOWN: { id: GlyphId; label: string }[] = [
  { id: "chef", label: "Chef’s knives" },
  { id: "paring", label: "Paring knives" },
  { id: "bread", label: "Bread knives" },
  { id: "cleaver", label: "Cleavers" },
  { id: "scissors", label: "Kitchen scissors" },
  { id: "shears", label: "Fabric shears" },
  { id: "pruners", label: "Pruners" },
  { id: "loppers", label: "Loppers" },
  { id: "mower", label: "Mower blades" },
  { id: "hatchet", label: "Hatchets" },
  { id: "chisel", label: "Chisels" },
  { id: "plane", label: "Plane irons" },
];

const STEPS = [
  {
    title: "Count it up",
    body: "Every item has one flat price. Add up your list on the price page, and send it ahead if you’re bringing a lot.",
  },
  {
    title: "Bring it to a stop",
    body: "Wrap blades in a towel or a sleeve. At the van’s counter we go through each one together before it goes on the bench.",
  },
  {
    title: "Wait, or come back",
    body: "A few kitchen knives take 15 to 30 minutes. Bigger lists and mower blades are ready by the end of the stop. Pay at the van, cash or card.",
  },
];

const TEASER: ItemId[] = ["chef", "paring", "scissors", "pruners", "mower", "chisel"];

export default function Home() {
  return (
    <>
      <section className="bb-hero" aria-labelledby="bb-hero-h">
        <div className="bb-wrap bb-hero-grid">
          <div className="bb-hero-copy">
            <p className="bb-eyebrow">Port Wren, Connecticut&nbsp;· Tuesday to Saturday</p>
            <h1 id="bb-hero-h" className="bb-h1 bb-hero-h">
              Knives and tools, sharpened <span className="bb-lit">while you wait.</span>
            </h1>
            <p className="bb-lede">
              A sharpening workshop in a van, on the same five stops every week. Bring your kitchen knives, scissors,
              garden and workshop tools to a stop. Five items or fewer are done while you wait; bigger lists by the
              end of the stop.
            </p>
            <p className="bb-actions">
              <Link href={`${BASE}/prices`} className="bb-btn" data-variant="primary">
                See prices
              </Link>{" "}
              <Link href={`${BASE}/route`} className="bb-btn">
                This week’s route
              </Link>
            </p>
            <Van className="bb-hero-van" />
          </div>
          <TodayPanel />
        </div>
      </section>

      <section className="bb-sec" aria-labelledby="bb-what-h">
        <div className="bb-wrap">
          <div className="bb-sec-head">
            <h2 id="bb-what-h" className="bb-h2">
              What gets sharpened
            </h2>
            <p>If it has a steel edge and fits on the bench, it can almost always go home sharp.</p>
          </div>
          <ul className="bb-tools">
            {SHOWN.map((t) => (
              <li key={t.id} className="bb-tool">
                <ToolGlyph id={t.id} />
                <span className="bb-tool-name">{t.label}</span>
              </li>
            ))}
          </ul>
          <p className="bb-sec-foot">
            Not taken: ceramic knives, saw chains and saws, salon shears.{" "}
            <Link href={`${BASE}/prices#not-taken`}>Why not</Link>
          </p>
        </div>
      </section>

      <section className="bb-sec bb-sec-ruled" aria-labelledby="bb-how-h">
        <div className="bb-wrap">
          <div className="bb-sec-head" data-plain="">
            <h2 id="bb-how-h" className="bb-h2">
              How it works
            </h2>
          </div>
          <ol className="bb-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="bb-step-card">
                <span className="bb-step-n" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="bb-h3">{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bb-sec bb-sec-ruled" aria-labelledby="bb-tease-h">
        <div className="bb-wrap bb-tease">
          <div className="bb-sec-head">
            <h2 id="bb-tease-h" className="bb-h2">
              Prices
            </h2>
            <p>One flat price per item, the same at every stop.</p>
            <p>
              <Link href={`${BASE}/prices`} className="bb-btn">
                The full price list
              </Link>
            </p>
          </div>
          <ul className="bb-board bb-board-tease">
            {TEASER.map((id) => {
              const item = itemById(id);
              return (
                <li key={id} className="bb-line">
                  <ToolGlyph id={id} className="bb-line-glyph" />
                  <span className="bb-line-name">{item.name}</span>{" "}
                  <span className="bb-line-price">{dollars(item.price)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="bb-cta" aria-labelledby="bb-cta-h">
        <div className="bb-wrap bb-cta-in">
          <div>
            <h2 id="bb-cta-h" className="bb-h2">
              Bringing more than a few?
            </h2>
            <p>Send your list ahead and pick a stop. I reply by the evening before, so the stones are ready.</p>
          </div>
          <Link href={`${BASE}/request`} className="bb-btn" data-variant="paper">
            Start a request
          </Link>
        </div>
      </section>
    </>
  );
}
