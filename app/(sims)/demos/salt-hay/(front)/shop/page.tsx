import { Jar, Knife, Shell } from "../../_ui/art";
import { EXTRAS, NOTE_LABELS, VARIETIES, price, type Variety } from "../../_ui/catalog";
import { ClosedNotice } from "../../_ui/Live";
import { ExtraControls, ProductControls } from "../../_ui/Shop";

export const metadata = { title: "Shop" };

function Notes({ notes }: { notes: Variety["notes"] }) {
  return (
    <dl className="sh-notes">
      {NOTE_LABELS.map(([key, label]) => (
        <div key={key}>
          <dt>{label}</dt>
          <dd>
            <span className="sh-bar" role="img" aria-label={`${notes[key]} of 5`}>
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} data-on={i <= notes[key] ? "" : undefined} />
              ))}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function ShopPage() {
  return (
    <div className="sh-wrap sh-page">
      <header className="sh-pagehead">
        <p className="sh-eyebrow">Shop</p>
        <h1>Tonight&rsquo;s harvest</h1>
        <p className="sh-lede">
          Order by 8 pm and we pull at the next morning&rsquo;s low tide. Buy by the dozen or by the bag of 50; a bag counts as
          four dozen against tonight&rsquo;s count.
        </p>
      </header>

      <ClosedNotice />

      <section aria-labelledby="sh-oysters-h" className="sh-shop-section">
        <h2 id="sh-oysters-h" className="sh-shop-h">
          Oysters
        </h2>
        <ul className="sh-products">
          {VARIETIES.map((v) => (
            <li key={v.id} id={v.id} className="sh-product">
              <div className="sh-product-art">
                {v.id === "smoked" ? <Jar smoked className="sh-art" /> : <Shell kind={v.id} className="sh-art" />}
              </div>
              <div className="sh-product-body">
                <h3>{v.name}</h3>
                <p className="sh-product-size">{v.size}</p>
                <p className="sh-product-blurb">{v.blurb}</p>
                <Notes notes={v.notes} />
                <ProductControls id={v.id} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sh-extras-h" className="sh-shop-section">
        <h2 id="sh-extras-h" className="sh-shop-h">
          For the table
        </h2>
        <ul className="sh-products" data-small="">
          {EXTRAS.map((e) => (
            <li key={e.id} id={e.id} className="sh-product">
              <div className="sh-product-art">{e.id === "knife" ? <Knife className="sh-art" /> : <Jar className="sh-art" />}</div>
              <div className="sh-product-body">
                <h3>{e.name}</h3>
                <p className="sh-product-size">{price(e.unit.cents, true)} each</p>
                <p className="sh-product-blurb">{e.blurb}</p>
                <ExtraControls id={e.id} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
