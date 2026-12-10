import type { Metadata } from "next";
import { dollars, groups, itemsIn, notTaken } from "../../_ui/data";
import { EstimateBuilder } from "../../_ui/EstimateBuilder";
import { ToolGlyph } from "../../_ui/glyphs";
import { PAGES } from "../../_ui/pages";

export const metadata: Metadata = { title: PAGES.prices.title, description: PAGES.prices.description };

export default function PricesPage() {
  return (
    <>
      <header className="bb-pagehead">
        <div className="bb-wrap">
          <p className="bb-eyebrow">Flat, per item</p>
          <h1 className="bb-h1">Prices</h1>
          <p className="bb-lede">
            One price per item, the same at every stop. Pay at the van when you collect, cash or card. Nothing is
            charged for a knife that can’t be helped.
          </p>
        </div>
      </header>

      <section className="bb-sec bb-sec-tight" aria-label="Price list">
        <div className="bb-wrap bb-board-grid">
          {groups.map((g) => (
            <section key={g.id} className="bb-board-group" aria-labelledby={`bb-g-${g.id}`}>
              <div className="bb-board-head">
                <h2 id={`bb-g-${g.id}`} className="bb-board-h">
                  {g.name}
                </h2>{" "}
                <p className="bb-board-method">{g.method}</p>
              </div>
              <ul className="bb-board">
                {itemsIn(g.id).map((item) => (
                  <li key={item.id} className="bb-line">
                    <ToolGlyph id={item.id} className="bb-line-glyph" />
                    <span className="bb-line-text">
                      <span className="bb-line-name">{item.name}</span>{" "}
                      <span className="bb-line-note">{item.note}</span>
                    </span>{" "}
                    <span className="bb-line-price">{dollars(item.price)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section id="not-taken" className="bb-sec bb-sec-tight" aria-labelledby="bb-not-h">
        <div className="bb-wrap">
          <div className="bb-notbox">
            <h2 id="bb-not-h" className="bb-board-h">
              Not taken
            </h2>
            <ul className="bb-not">
              {notTaken.map((n) => (
                <li key={n.name}>
                  <span className="bb-not-name">{n.name}</span>{" "}
                  <span className="bb-not-why">{n.why}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="estimate" className="bb-sec bb-sec-ruled" aria-labelledby="bb-est-h">
        <div className="bb-wrap">
          <div className="bb-sec-head">
            <h2 id="bb-est-h" className="bb-h2">
              Build an estimate
            </h2>
            <p>Count up what you’re bringing. The total is what you pay at the van, and you can send the list ahead.</p>
          </div>
          <EstimateBuilder />
        </div>
      </section>
    </>
  );
}
