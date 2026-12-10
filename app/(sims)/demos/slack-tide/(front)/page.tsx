import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { HeroWall } from "../_ui/art";
import { BASE, PASSES, PASS_ORDER, SHOES_CENTS } from "../_ui/data";
import { NewOnWall, NextClass, NoticeBanner, ProblemCount, TodayHours } from "../_ui/Home";

function dollars(cents: number): string {
  return `$${cents / 100}`;
}

export default function Home() {
  return (
    <>
      <NoticeBanner />

      <section className="st-hero" aria-labelledby="st-hero-h">
        <div className="st-wrap st-hero-grid">
          <div className="st-hero-copy">
            <p className="st-eyebrow">Bouldering gym, Port Wren, Connecticut</p>
            <h1 id="st-hero-h" className="st-h1">
              Bouldering in the old boat shed.
            </h1>
            <p className="st-lede">
              Six walls under the rafters of a 1920s boat shed on the river. A sector is reset most weeks, so there
              is always something new to work on. Day passes from {dollars(PASSES.day.cents.youth)}, shoes at the
              desk.
            </p>
            <div className="st-actions">
              <Link href={`${BASE}/first-visit`} className="st-btn" data-variant="primary">
                Plan your first visit
              </Link>
              <Link href={`${BASE}/wall`} className="st-btn">
                What&rsquo;s on the wall
              </Link>
            </div>
          </div>
          <div className="st-hero-visual">
            <HeroWall />
          </div>
        </div>
        <div className="st-wrap">
          <div className="st-facts">
            <TodayHours />
            <ProblemCount />
            <NextClass />
          </div>
        </div>
      </section>

      <section className="st-section" aria-labelledby="st-new-h">
        <div className="st-wrap">
          <div className="st-section-head">
            <p className="st-eyebrow">
              <span className="st-eyebrow-no">01</span> The wall
            </p>
            <h2 id="st-new-h" className="st-h2">
              New on the wall
            </h2>
            <p className="st-section-lede">
              The setters work through one sector at a time. These are the most recent resets.
            </p>
            <Link href={`${BASE}/wall`} className="st-link-arrow">
              Floor plan and every sector
              <ArrowRight aria-hidden="true" strokeWidth={2} />
            </Link>
          </div>
          <NewOnWall />
        </div>
      </section>

      <section className="st-section st-band" aria-labelledby="st-first-h">
        <div className="st-wrap st-first">
          <div>
            <p className="st-eyebrow">
              <span className="st-eyebrow-no">02</span> First time
            </p>
            <h2 id="st-first-h" className="st-h2">
              Never bouldered? Start here.
            </h2>
            <p className="st-section-lede">
              No partner, rope or harness needed. Sign the waiver online before you come and the desk has you
              climbing in ten minutes.
            </p>
            <Link href={`${BASE}/first-visit`} className="st-btn" data-variant="primary">
              Your first visit
            </Link>
          </div>
          <ol className="st-steps">
            <li>
              <span className="st-steps-no" aria-hidden="true">
                1
              </span>
              <h3>Sign the waiver online</h3>
              <p>Two minutes on your phone. Parents sign for climbers under 18.</p>
            </li>
            <li>
              <span className="st-steps-no" aria-hidden="true">
                2
              </span>
              <h3>Pick up shoes at the desk</h3>
              <p>{`Rental shoes are ${dollars(SHOES_CENTS)}, every size from kids’ 11 to men’s 14.`}</p>
            </li>
            <li>
              <span className="st-steps-no" aria-hidden="true">
                3
              </span>
              <h3>A walk around the mats</h3>
              <p>Someone from the desk shows you how to fall, the circuits, and where to start.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="st-section" aria-labelledby="st-prices-h">
        <div className="st-wrap">
          <div className="st-section-head">
            <p className="st-eyebrow">
              <span className="st-eyebrow-no">03</span> Prices
            </p>
            <h2 id="st-prices-h" className="st-h2">
              Pay by the visit or by the month
            </h2>
            <p className="st-section-lede">Student and youth prices, and every detail, are on the passes page.</p>
          </div>
          <ul className="st-prices">
            {PASS_ORDER.map((t) => (
              <li key={t}>
                <h3>{PASSES[t].name}</h3>
                <p className="st-price">
                  {dollars(PASSES[t].cents.adult)}
                  {PASSES[t].per ? <small>{` ${PASSES[t].per}`}</small> : null}
                </p>
                <p>{PASSES[t].terms}</p>
              </li>
            ))}
          </ul>
          <p className="st-prices-cta">
            <Link href={`${BASE}/passes`} className="st-btn" data-variant="primary">
              Buy a pass
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
