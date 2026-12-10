import Link from "next/link";
import { BASE } from "../../_ui/data";
import { WaiverForm } from "../../_ui/WaiverForm";

export const metadata = { title: "First visit" };

const EXPECT = [
  { h: "Check in at the desk", p: "Give your name. If your waiver is already signed, that is all the desk needs." },
  { h: "Shoes and chalk", p: "Rental shoes are $5. Chalk is in buckets along the walls; bring your own bag if you like." },
  {
    h: "Ten minutes on the mats",
    p: "Someone walks you round: how to fall and land, where not to stand, and how the circuits work.",
  },
  { h: "Climb", p: "Start on yellow, the easiest circuit. Rest more than you think you need to; most people tire in an hour." },
];

export default function FirstVisit() {
  return (
    <>
      <header className="st-page-head">
        <div className="st-wrap">
          <p className="st-eyebrow">First visit</p>
          <h1 className="st-h1">Your first time on the wall</h1>
          <p className="st-lede">
            No experience, partner or kit needed. Here is what happens when you walk in, what to bring, and the waiver
            to sign before you come.
          </p>
          <p className="st-actions">
            <a href="#waiver" className="st-btn" data-variant="primary">
              Sign the waiver
            </a>
            <Link href={`${BASE}/passes`} className="st-btn">
              Passes and prices
            </Link>
          </p>
        </div>
      </header>

      <section className="st-section" aria-labelledby="st-expect-h">
        <div className="st-wrap">
          <h2 id="st-expect-h" className="st-h2">
            What to expect
          </h2>
          <ol className="st-timeline">
            {EXPECT.map((s, i) => (
              <li key={s.h}>
                <span className="st-steps-no" aria-hidden="true">
                  {String(i + 1)}
                </span>
                <h3>{s.h}</h3>
                <p>{s.p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="st-section st-band" aria-labelledby="st-bring-h">
        <div className="st-wrap st-cols3">
          <div>
            <h2 id="st-bring-h" className="st-h3">
              What to bring
            </h2>
            <ul className="st-list">
              <li>Clothes you can stretch in: leggings, shorts or loose trousers</li>
              <li>A water bottle (there is a fountain by the desk)</li>
              <li>Your own climbing shoes, if you have them</li>
              <li>Nothing on your fingers: rings off before you climb</li>
            </ul>
          </div>
          <div>
            <h2 className="st-h3">Rental shoes</h2>
            <ul className="st-list">
              <li>$5 a visit, or add them to a day pass online</li>
              <li>Kids&rsquo; 11 to men&rsquo;s 14, half sizes from 5 to 11</li>
              <li>Sprayed and aired after every wear</li>
              <li>Snug is right: your toes should touch the end</li>
            </ul>
          </div>
          <div>
            <h2 className="st-h3">Ages</h2>
            <ul className="st-list">
              <li>18 and over: sign your own waiver</li>
              <li>14 to 17: climb on your own once a parent has signed</li>
              <li>Under 14: climb with a parent or guardian who has a pass, or come to Youth Club</li>
              <li>Under 5: Kids&rsquo; Reef only, with an adult beside you</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="waiver" className="st-section st-waiver-section" aria-labelledby="st-waiver-h">
        <div className="st-wrap st-waiver-grid">
          <div className="st-waiver-intro">
            <h2 id="st-waiver-h" className="st-h2">
              The waiver
            </h2>
            <p className="st-section-lede">
              Everyone who climbs signs one, once a year. Sign it here and the desk sees it as soon as you arrive.
            </p>
            <p className="st-muted">Signing for your kids? Sign one for each climber; the form clears after each.</p>
          </div>
          <WaiverForm />
        </div>
      </section>
    </>
  );
}
