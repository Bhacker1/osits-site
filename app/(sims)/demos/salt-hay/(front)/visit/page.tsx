import Link from "next/link";
import { BrandName } from "../../../_kit/store";
import { CreekSketch } from "../../_ui/art";
import { BASE, DELIVERY_FEE, EMAIL, PHONE, PHONE_HREF, STREET, TOWN, price } from "../../_ui/catalog";
import { DockHours } from "../../_ui/Live";

export const metadata = { title: "Visit the dock" };

const PINS = [
  { n: 1, x: 12, y: 29, label: "Ferry Slip Road, from the village" },
  { n: 2, x: 46.5, y: 20, label: "Gravel lot by the road, room for six cars" },
  { n: 3, x: 58.5, y: 39, label: "The shed: ice, the scale and the card reader" },
  { n: 4, x: 58.8, y: 61, label: "The pickup table at the end of the dock" },
  { n: 5, x: 83, y: 68, label: "The flats and the racks, visible at low tide" },
];

export default function VisitPage() {
  return (
    <div className="sh-wrap sh-page">
      <header className="sh-pagehead">
        <p className="sh-eyebrow">Visit</p>
        <h1>The dock on Ferry Slip Road</h1>
        <p className="sh-lede">
          Pickups, walk-ups and questions all happen at one table at the end of the dock. Follow the road past the boatyard
          until it turns to gravel.
        </p>
      </header>

      <div className="sh-visit">
        <section className="sh-panel sh-address" aria-labelledby="sh-addr-h">
          <h2 id="sh-addr-h">Find us</h2>
          <address>
            <strong>
              <BrandName />
            </strong>
            <br />
            {STREET}
            <br />
            {TOWN}
          </address>
          <ul className="sh-contact">
            <li>
              <span>Phone</span> <a href={PHONE_HREF}>{PHONE}</a>
            </li>
            <li>
              <span>Email</span> <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </li>
          </ul>
        </section>

        <section className="sh-panel" aria-labelledby="sh-vh-h">
          <h2 id="sh-vh-h">Hours</h2>
          <DockHours />
        </section>
      </div>

      <section className="sh-prose-section sh-split" aria-labelledby="sh-pick-h">
        <h2 id="sh-pick-h">How pickup works</h2>
        <ol className="sh-numbered">
          <li>Park in the gravel lot and walk down past the shed. The dock is flat and has a rail on both sides.</li>
          <li>Give your order code at the pickup table. Your box is on ice under the shed roof with your name on it.</li>
          <li>Come in your window. If you&rsquo;re running late, call and we keep it on ice.</li>
          <li>
            No order? Come anyway. What&rsquo;s left after the online orders is sold at the table until it&rsquo;s gone.
          </li>
          <li>
            Can&rsquo;t make it to the dock? Shore delivery is {price(DELIVERY_FEE, true)} in Port Wren and within 10 miles. Choose
            it in the{" "}
            <Link href={`${BASE}/cart`} className="sh-inline">
              cart
            </Link>
            .
          </li>
        </ol>
      </section>

      <section className="sh-prose-section" aria-labelledby="sh-map-h">
        <h2 id="sh-map-h">A sketch of the creek</h2>
        <figure className="sh-sketch">
          <div className="sh-sketch-art">
            <CreekSketch className="sh-sketch-svg" />
            {PINS.map((p) => (
              <span key={p.n} className="sh-pin" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">
                {p.n}
              </span>
            ))}
          </div>
          <ol className="sh-sketch-key">
            {PINS.map((p) => (
              <li key={p.n}>
                <span className="sh-pin-key" aria-hidden="true">
                  {p.n}
                </span>
                <span>{p.label}</span>
              </li>
            ))}
          </ol>
          <figcaption>A drawing to find your way by, not a map, and not to scale. North is up.</figcaption>
        </figure>
      </section>
    </div>
  );
}
