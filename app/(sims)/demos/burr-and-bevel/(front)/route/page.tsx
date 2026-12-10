import type { Metadata } from "next";
import Link from "next/link";
import { BASE, PHONE, PHONE_HREF } from "../../_ui/data";
import { PAGES } from "../../_ui/pages";
import { RouteBoard } from "../../_ui/RouteBoard";

export const metadata: Metadata = { title: PAGES.route.title, description: PAGES.route.description };

export default function RoutePage() {
  return (
    <>
      <header className="bb-pagehead">
        <div className="bb-wrap">
          <p className="bb-eyebrow">Tuesday to Saturday</p>
          <h1 className="bb-h1">The weekly route</h1>
          <p className="bb-lede">
            Five stops in and around Port Wren, the same places and hours every week. The van parks where it’s
            listed, with the counter open on the side facing the lot.
          </p>
        </div>
      </header>

      <section className="bb-sec bb-sec-tight" aria-label="Stops and hours">
        <div className="bb-wrap">
          <RouteBoard />
        </div>
      </section>

      <section className="bb-sec bb-sec-ruled" aria-labelledby="bb-drop-h">
        <div className="bb-wrap bb-notes">
          <div className="bb-note-card">
            <h2 id="bb-drop-h" className="bb-h3">
              The drop box
            </h2>
            <p>
              Can’t make a stop? Tallow Lane Hardware keeps a locked drop box by its counter, open whenever the store
              is. Put your things in one of the padded sleeves beside it, write your name and phone number on the
              sleeve, and drop it in.
            </p>
            <p>
              I collect on Wednesday and text you the price. Everything is back at the hardware counter by Friday
              morning; pay there when you pick it up.
            </p>
          </div>
          <div className="bb-note-card">
            <h2 className="bb-h3">Weather and missed stops</h2>
            <p>
              The van works in rain and snow. If a stop ever has to be missed, everyone with a request for that day
              gets a text the evening before, and their things are done first the next week.
            </p>
            <p>
              Questions about a stop: <a href={PHONE_HREF}>{PHONE}</a>.
            </p>
          </div>
          <div className="bb-note-card">
            <h2 className="bb-h3">Bringing a lot?</h2>
            <p>
              Ten knives from a restaurant kitchen or a season’s worth of garden tools: send the list ahead so the
              right stones and belts are on board.
            </p>
            <p>
              <Link href={`${BASE}/request`} className="bb-btn">
                Send a request
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
