"use client";

import { cx } from "@/components/ui/cx";
import { brand } from "@/content/brand";
import { INN, type SectionId } from "../tokens";
import { useDemo } from "../state";
import { SectionLink } from "./Nav";
import s from "../lanthorn.module.css";

const HOUSE = [
  {
    title: "Breakfast",
    body: "At the long kitchen table from eight until eleven: eggs, bread from the oven, and coffee strong enough for the walk out to the light.",
  },
  {
    title: "The library",
    body: "Charts, novels and a fire in the grate when the evenings turn cold. Help yourself at the bar and write it in the book.",
  },
  {
    title: "Getting about",
    body: "Bicycles, beach towels and a lift from the station. The breakwater is ten minutes’ walk along the dunes.",
  },
];

export function House() {
  const { idFor } = useDemo();
  return (
    <section data-ln-section="about" aria-labelledby={idFor("about-title")} className={s.house}>
      <div className={s.wrap}>
        <div className={s.sectionHead}>
          <p className={s.eyebrow}>The house</p>
          <h3 id={idFor("about-title")} data-ln-focus="about" tabIndex={-1} className={s.sectionTitle}>
            Seven rooms, <em>one long table.</em>
          </h3>
        </div>
        <ol role="list" className={s.houseList}>
          {HOUSE.map((h, i) => (
            <li key={h.title} className={s.houseItem}>
              <span aria-hidden="true" className={s.houseNum}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h4 className={s.houseTitle}>{h.title}</h4>
              <p className={s.houseBody}>{h.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- the map */

type Label = { text: string; x: number; y: number; align?: "start" | "center" | "end"; kind?: "water" | "town" | "place" | "minor" };
const LABELS: Label[] = [
  { text: "Long Island Sound", x: 50, y: 92, align: "center", kind: "water" },
  { text: "Connecticut River", x: 57, y: 41, align: "center", kind: "water" },
  { text: "Old Saybrook", x: 17, y: 50, align: "center", kind: "town" },
  { text: "Old Lyme", x: 85, y: 47, align: "center", kind: "town" },
  { text: "The Lanthorn", x: 32.5, y: 66.5, align: "end", kind: "place" },
  { text: "Breakwater light", x: 58, y: 79.5, align: "start", kind: "minor" },
  { text: "Station", x: 26.5, y: 19.5, align: "center", kind: "minor" },
];

function RiverMap() {
  return (
    <figure className={s.map}>
      <div className={s.mapCanvas}>
        <svg viewBox="0 0 600 560" aria-hidden="true" focusable="false" className={s.mapSvg}>
          <defs>
            <pattern id="ln-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
              <line x1="0" y1="4" x2="8" y2="4" stroke="#7c8b8a" strokeWidth="0.7" opacity="0.55" />
            </pattern>
          </defs>
          <rect width="600" height="560" fill="#dfe2da" />
          <rect width="600" height="560" fill="url(#ln-hatch)" />
          {/* west bank */}
          <path
            d="M0 0 H286 C281 70 290 140 278 205 C268 262 262 300 252 336 C246 356 236 372 218 384 C196 398 170 392 150 400 C110 414 70 404 0 420 Z"
            fill="#eee8db"
            stroke="#5d5a52"
            strokeWidth="1.2"
          />
          {/* east bank */}
          <path
            d="M600 0 H352 C352 64 362 132 372 196 C382 256 398 300 420 332 C440 356 470 366 510 368 C548 370 572 376 600 372 Z"
            fill="#eee8db"
            stroke="#5d5a52"
            strokeWidth="1.2"
          />
          {/* marsh islands in the mouth */}
          <path d="M318 250 C330 236 346 244 344 262 C342 280 324 284 316 270 Z" fill="#e3dccb" stroke="#5d5a52" strokeWidth="0.9" />
          {/* the breakwater and its light */}
          <path d="M238 392 C262 410 292 430 328 446" fill="none" stroke="#3b3a35" strokeWidth="4" strokeLinecap="round" />
          <circle cx="330" cy="447" r="6" fill="#1a1814" />
          <circle cx="330" cy="447" r="12" fill="none" stroke="#9a4622" strokeWidth="1.2" />
          {/* road and rail */}
          <path d="M0 62 C120 70 220 60 300 66 C380 72 480 60 600 70" fill="none" stroke="#8c8478" strokeWidth="3" />
          <path d="M0 132 C120 128 240 140 320 136 C400 132 500 140 600 134" fill="none" stroke="#3b3a35" strokeWidth="1.6" strokeDasharray="7 5" />
          <rect x="152" y="124" width="14" height="14" fill="#1a1814" />
          {/* the inn */}
          <circle cx="215" cy="372" r="7" fill="#9a4622" />
          <circle cx="215" cy="372" r="13" fill="none" stroke="#9a4622" strokeWidth="1.4" />
          {/* compass tick */}
          <path d="M560 24 v26 M553 34 l7 -10 l7 10" fill="none" stroke="#3b3a35" strokeWidth="1.4" />
        </svg>
        {LABELS.map((l) => (
          <span
            key={l.text}
            aria-hidden="true"
            className={cx(s.mapLabel, l.kind && s[`mapLabel_${l.kind}`])}
            style={{
              left: `${l.x}%`,
              top: `${l.y}%`,
              translate: l.align === "end" ? "-100% -50%" : l.align === "start" ? "0 -50%" : "-50% -50%",
            }}
          >
            {l.text}
          </span>
        ))}
        <span aria-hidden="true" className={s.mapNorth}>
          N
        </span>
      </div>
      <figcaption className={s.mapCaption}>
        The mouth of the Connecticut River at Old Saybrook. The Lanthorn is marked by the breakwater on the west bank;
        the station is a few minutes inland. A drawing, not to scale.
      </figcaption>
    </figure>
  );
}

const WAYS = [
  {
    title: "By train",
    body: "Old Saybrook station is on the shoreline line between New York and Boston. Tell us your train and we’ll meet it.",
  },
  {
    title: "By car",
    body: "About two hours from New York City or from Boston, depending on traffic. Park behind the house.",
  },
  {
    title: "By water",
    body: `Moorings by arrangement off the breakwater. Call ahead on ${INN.phoneDisplay}.`,
  },
];

export function GettingHere() {
  const { idFor } = useDemo();
  return (
    <section data-ln-section="directions" aria-labelledby={idFor("dir-title")} className={s.directions}>
      <div className={cx(s.wrap, s.directionsGrid)}>
        <div>
          <p className={s.eyebrow}>Getting here</p>
          <h3 id={idFor("dir-title")} data-ln-focus="directions" tabIndex={-1} className={s.sectionTitle}>
            Where the river meets the Sound.
          </h3>
          <dl className={s.ways}>
            {WAYS.map((w) => (
              <div key={w.title} className={s.way}>
                <dt>{w.title}</dt>
                <dd>{w.body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <RiverMap />
      </div>
    </section>
  );
}

const FOOT_LINKS: { id: SectionId; label: string }[] = [
  { id: "rooms", label: "Rooms" },
  { id: "about", label: "The house" },
  { id: "book", label: "Book a stay" },
  { id: "directions", label: "Getting here" },
];

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={cx(s.wrap, s.footerGrid)}>
        <div>
          <p className={s.footerMark}>{INN.wordmark}</p>
          <p className={s.footerTag}>{INN.tagline}</p>
        </div>
        <address className={s.footerAddress}>
          {INN.address}
          <br />
          <a href={`tel:${INN.phoneTel}`}>{INN.phoneDisplay}</a>
          <br />
          <a href={`mailto:${INN.email}`}>{INN.email}</a>
        </address>
        <ul role="list" className={s.footerLinks}>
          {FOOT_LINKS.map((l) => (
            <li key={l.id}>
              <SectionLink to={l.id} className={s.footerLink}>
                {l.label}
              </SectionLink>
            </li>
          ))}
        </ul>
      </div>
      <div className={cx(s.wrap, s.footerFine)}>
        <p>
          The Lanthorn is fictional: a concept website by {brand.name}. Nothing here can be booked, and the address and
          phone number are placeholders. The light in the tour is calculated on your device for Old Saybrook (41.29° N,
          72.38° W).
        </p>
        <SectionLink to="top" className={s.footerLink}>
          Back to the top
        </SectionLink>
      </div>
    </footer>
  );
}
