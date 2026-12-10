import Link from "next/link";
import { MarshHorizon, Shell, StepIcon, TideCurve } from "../_ui/art";
import { BASE, DELIVERY_FEE, SHARE_PRICES, STREET, TOWN, price } from "../_ui/catalog";
import { DockHours, HarvestStrip } from "../_ui/Live";

const STEPS = [
  {
    step: 1 as const,
    title: "Order by 8 pm",
    text: "Choose your oysters and a pickup window, or shore delivery. Orders close at 8 pm for the next morning.",
  },
  {
    step: 2 as const,
    title: "Pulled at low tide",
    text: "At the morning low we walk out on the flats, lift the bags and pull your order by hand. Then they go straight onto ice.",
  },
  {
    step: 3 as const,
    title: "Dock or delivery",
    text: `Collect at the farm dock in your window, or we bring them to your door in Port Wren or within 10 miles for ${price(DELIVERY_FEE, true)}.`,
  },
];

export default function Home() {
  return (
    <>
      <section className="sh-hero" aria-labelledby="sh-hero-h">
        <div className="sh-wrap sh-hero-grid">
          <div className="sh-hero-copy">
            <p className="sh-eyebrow">A family oyster farm in Port Wren, Connecticut</p>
            <h1 id="sh-hero-h">Oysters from the Port Wren flats, pulled the morning after you order.</h1>
            <p className="sh-lede">
              Order online by 8 pm. At the next morning&rsquo;s low tide we pull your oysters by hand, and they&rsquo;re on ice
              at the dock by late morning. Collect them there, or have them brought along the shore the same day.
            </p>
            <div className="sh-actions">
              <Link href={`${BASE}/shop`} className="sh-btn" data-variant="primary">
                Shop tonight&rsquo;s harvest
              </Link>
              <Link href={`${BASE}/share`} className="sh-btn">
                Start a farm share
              </Link>
            </div>
          </div>
          <div className="sh-hero-art">
            <Shell kind="hero" className="sh-hero-shell" />
          </div>
        </div>
        <MarshHorizon className="sh-horizon" />
      </section>

      <HarvestStrip />

      <section className="sh-section" aria-labelledby="sh-how-h">
        <div className="sh-wrap">
          <div className="sh-section-head">
            <p className="sh-eyebrow">How it works</p>
            <h2 id="sh-how-h">From the flats to your table in one tide.</h2>
          </div>
          <ol className="sh-steps">
            {STEPS.map((s) => (
              <li key={s.step}>
                <StepIcon step={s.step} />
                <span className="sh-step-num" aria-hidden="true">
                  0{s.step}
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>

          <figure className="sh-tide">
            <div className="sh-tide-chart">
              <TideCurve className="sh-tide-svg" />
              <ol className="sh-tide-axis" aria-hidden="true">
                <li>6 pm</li>
                <li>Midnight</li>
                <li>6 am</li>
                <li>Noon</li>
                <li>6 pm</li>
              </ol>
            </div>
            <ul className="sh-tide-key">
              <li>
                <span className="sh-key" data-key="cutoff" aria-hidden="true" />
                <span>
                  <strong>8 pm.</strong> Orders close for the next morning.
                </span>
              </li>
              <li>
                <span className="sh-key" data-key="pull" aria-hidden="true" />
                <span>
                  <strong>Morning low.</strong> The flats come out of the water and we pull.
                </span>
              </li>
              <li>
                <span className="sh-key" data-key="window" aria-hidden="true" />
                <span>
                  <strong>Pickup windows.</strong> Late morning and late afternoon at the dock.
                </span>
              </li>
            </ul>
            <figcaption>
              A drawing of one tide, not a tide table. Low water comes about 50 minutes later each day, so the pull moves with
              it; the dock windows stay put.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="sh-section sh-band" aria-labelledby="sh-share-h">
        <div className="sh-wrap sh-share-teaser">
          <div>
            <p className="sh-eyebrow">Farm share</p>
            <h2 id="sh-share-h">A standing order, every week or every other week.</h2>
            <p>
              Two or four dozen of whatever is best on the flats that week, set aside for you on the day you pick. Skip a week or
              pause whenever you like.
            </p>
            <Link href={`${BASE}/share`} className="sh-btn" data-variant="primary">
              See how the share works
            </Link>
          </div>
          <dl className="sh-share-prices">
            <div>
              <dt>2 dozen</dt>
              <dd>{price(SHARE_PRICES[2], true)} a pickup</dd>
            </div>
            <div>
              <dt>4 dozen</dt>
              <dd>{price(SHARE_PRICES[4], true)} a pickup</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="sh-section" aria-labelledby="sh-hours-h">
        <div className="sh-wrap sh-split">
          <div>
            <p className="sh-eyebrow">The dock</p>
            <h2 id="sh-hours-h">Dock hours</h2>
            <p>
              {STREET}, {TOWN}. Pickups are at the table at the end of the dock, under the shed roof.
            </p>
            <Link href={`${BASE}/visit`} className="sh-textlink">
              Directions and how pickup works
            </Link>
          </div>
          <DockHours />
        </div>
      </section>
    </>
  );
}
