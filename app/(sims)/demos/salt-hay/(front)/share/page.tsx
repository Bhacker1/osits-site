import { Shell } from "../../_ui/art";
import { SHARE_PRICES, price } from "../../_ui/catalog";
import { ShareForm } from "../../_ui/ShareForm";

export const metadata = { title: "Farm share" };

export default function SharePage() {
  return (
    <div className="sh-wrap sh-page">
      <header className="sh-pagehead">
        <p className="sh-eyebrow">Farm share</p>
        <h1>A standing order from the flats</h1>
        <p className="sh-lede">
          Every week or every other week, two or four dozen oysters set aside for you on the day you choose. There&rsquo;s no
          8 pm cutoff to remember: shares are set aside before each night&rsquo;s count goes up in the shop.
        </p>
      </header>

      <div className="sh-share">
        <div className="sh-share-info">
          <Shell kind="selects" className="sh-share-art" />
          <h2>How it works</h2>
          <ol className="sh-numbered">
            <li>
              Choose how often, how many, and a pickup day from Tuesday to Saturday. Collect in either window on that day.
            </li>
            <li>
              Each share is a mix of what&rsquo;s best on the flats that week: mostly Flats Selects, with Wren Petites or Channel
              Deep Cups when they&rsquo;re at their best.
            </li>
            <li>
              The evening before, we email a reminder with what&rsquo;s in the box. Reply to skip that week or pause the share.
            </li>
            <li>Pay at the dock table when you collect. There&rsquo;s nothing to pay up front and no minimum term.</li>
          </ol>
          <dl className="sh-share-prices" data-plain="">
            <div>
              <dt>2 dozen</dt>
              <dd>{price(SHARE_PRICES[2], true)} a pickup</dd>
            </div>
            <div>
              <dt>4 dozen</dt>
              <dd>{price(SHARE_PRICES[4], true)} a pickup</dd>
            </div>
          </dl>
          <p className="sh-hint">Shares are dock pickup only. Shore delivery is for regular orders.</p>
        </div>
        <ShareForm />
      </div>
    </div>
  );
}
