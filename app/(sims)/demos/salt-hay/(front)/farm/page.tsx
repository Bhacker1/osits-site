import Link from "next/link";
import { MarshHorizon, Shell } from "../../_ui/art";
import { BASE } from "../../_ui/catalog";

export const metadata = { title: "The farm" };

const GROWING = [
  {
    title: "Seed",
    text: "Oyster seed comes from a hatchery in early summer, each one smaller than a grain of rice.",
  },
  {
    title: "The nursery",
    text: "For its first weeks the seed lives in a floating nursery at the dock, with creek water pumped past it day and night.",
  },
  {
    title: "Bags on the flats",
    text: "Then it goes out in mesh bags on low racks. Every couple of weeks we turn and shake the bags, which chips the new edge and makes the cups grow deep, and we sort by size.",
  },
  {
    title: "Market size",
    text: "After about two years, at three inches and up, they come in. The flats decide how fast; a cold spring can add a season.",
  },
];

const FAQ = [
  {
    q: "Are oysters safe to eat raw?",
    a: "Eating raw or undercooked shellfish may increase your risk of foodborne illness, especially if you have certain medical conditions. If that’s you, cook them: Channel Deep Cups on a hot grill take about five minutes, until the shells pop open.",
  },
  {
    q: "What about the months without an R?",
    a: "Farmed oysters are fine all year. In high summer they spawn and can be softer and milkier; we say so in the shop when that’s happening.",
  },
  {
    q: "What if I miss my pickup window?",
    a: "Call the dock. If we’re still there, we hand it over. If not, your box stays on ice until the next day we’re open.",
  },
  {
    q: "Can I change or cancel an order?",
    a: "Yes, up to 8 pm the night before: reply to your order email or call. After that your oysters are on the harvest sheet.",
  },
  {
    q: "Do you ship?",
    a: "No. Oysters travel in a cooler, not a parcel. We deliver in Port Wren and within 10 miles of the dock.",
  },
  {
    q: "Can I walk out on the flats?",
    a: "The flats are a working lease and the mud is soft. Come to the dock instead: from the end of it you can see the racks at low tide.",
  },
];

export default function FarmPage() {
  return (
    <>
      <div className="sh-wrap sh-page" data-tight="end">
        <header className="sh-pagehead sh-farmhead">
          <div>
            <p className="sh-eyebrow">The farm</p>
            <h1>Two people, one lease, and the tide</h1>
            <p className="sh-lede">
              Marian started the farm on a small lease off the Port Wren flats. Her son Eli runs the boat and the bags now, and
              she runs the dock. Everything we sell, we grew here.
            </p>
          </div>
          <Shell kind="deep" className="sh-farm-art" />
        </header>

        <section className="sh-prose-section" aria-labelledby="sh-grow-h">
          <h2 id="sh-grow-h">How the oysters grow</h2>
          <ol className="sh-timeline">
            {GROWING.map((g, i) => (
              <li key={g.title}>
                <span className="sh-step-num" aria-hidden="true">
                  0{i + 1}
                </span>
                <h3>{g.title}</h3>
                <p>{g.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="sh-prose-section sh-split" aria-labelledby="sh-tide-h">
          <h2 id="sh-tide-h">Why harvest follows the tide</h2>
          <div className="sh-prose">
            <p>
              The racks sit on flats that are under water most of the day. For two or three hours around low tide they come out,
              and that is the only time we can walk out, lift the bags and pick by hand.
            </p>
            <p>
              We work the morning low, so orders close at 8 pm the night before. By then we know exactly how many bags to lift,
              and nothing sits in a cooler waiting for a buyer. The oysters you collect came out of the water that morning.
            </p>
          </div>
        </section>
      </div>

      <MarshHorizon className="sh-horizon sh-horizon-mid" />

      <div className="sh-wrap sh-page" data-tight="start">
        <section className="sh-prose-section" aria-labelledby="shucking">
          <h2 id="shucking">Storing and shucking</h2>
          <div className="sh-guide">
            <div className="sh-panel">
              <h3>Storing</h3>
              <ol className="sh-numbered">
                <li>Fridge as soon as you&rsquo;re home, cup side down, so they hold their liquor.</li>
                <li>Cover them with a damp towel. No water, no sealed bag or box: they need air.</li>
                <li>They keep for up to a week, and they&rsquo;re best in the first few days.</li>
                <li>Shut tight, or closes when tapped: good. Stays open: throw it out.</li>
              </ol>
            </div>
            <div className="sh-panel">
              <h3>Shucking</h3>
              <ol className="sh-numbered">
                <li>Fold a towel over your hand. Hold the oyster in it cup side down, hinge toward you.</li>
                <li>Work the knife tip into the hinge and twist until it pops. Twist, don&rsquo;t push.</li>
                <li>Run the blade along the inside of the top shell to cut the muscle, and lift the top off.</li>
                <li>Slide the knife under the oyster to free it, keeping the liquor in the cup.</li>
              </ol>
              <p className="sh-hint">
                Keep the blade pointing away from your palm. Our{" "}
                <Link href={`${BASE}/shop#knife`} className="sh-inline">
                  shucking knife
                </Link>{" "}
                has a short, stiff blade made for this.
              </p>
            </div>
          </div>
        </section>

        <section className="sh-prose-section" aria-labelledby="sh-faq-h">
          <h2 id="sh-faq-h">Questions</h2>
          <div className="sh-faq">
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
