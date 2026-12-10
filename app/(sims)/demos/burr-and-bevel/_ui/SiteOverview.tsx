"use client";

import Link from "next/link";
import { useBrand, useSim, useSimInfo } from "../../_kit/store";
import type { State } from "../state";
import { DOMAIN, EMAIL, PHONE, SITE_DESCRIPTION, domainFor, hours, stops } from "./data";
import { Mark, RouteMap, Van } from "./glyphs";
import { subjectOf } from "./Inbox";
import { PAGE_TITLES } from "./pages";

/**
 * What the owner of an Essentials site actually has: five pages, a form that
 * arrives as email, the route and hours, and how a shared link looks. No
 * editor and no settings, and this page says so.
 */
export function SiteOverview() {
  const { name, renamed } = useBrand();
  const { base } = useSimInfo();
  const [data] = useSim<State>();
  const latest = data.requests[0];
  const domain = renamed ? domainFor(name) : DOMAIN;

  return (
    <div className="simk-cols">
      <div className="simk-stack">
        <section className="simk-card" aria-labelledby="bb-pages-h">
          <h2 id="bb-pages-h">Your five pages</h2>
          <p>Each has its own title and description, so search engines can tell them apart.</p>
          <ul className="simk-rows">
            {PAGE_TITLES.map((p) => (
              <li key={p.path} className="bb-o-page">
                <Link href={`${base}${p.path}`} className="bb-o-link">
                  {p.label}
                </Link>{" "}
                <small>{p.what}</small>{" "}
                <small className="bb-o-title">
                  <span className="bb-o-k">Title</span> {p.title ? `${p.title} · ${name}` : name}
                </small>
              </li>
            ))}
          </ul>
        </section>

        <section className="simk-card" aria-labelledby="bb-form-h">
          <h2 id="bb-form-h">The request form</h2>
          <p>
            Every request arrives as an email to {EMAIL}. Nothing to log into: you read and answer it like any other
            email.
          </p>
          {latest ? (
            <div className="bb-o-email" aria-label="The newest request, as an email">
              <p>
                <span className="bb-o-k">To</span> {EMAIL}
              </p>
              <p>
                <span className="bb-o-k">Subject</span> {subjectOf(latest)}
              </p>
              <p>
                <span className="bb-o-k">From</span> {latest.name}, {latest.contact}
              </p>
            </div>
          ) : null}
          <p className="simk-muted">
            The newest one is shown. They are all under <Link href={`${base}/owner`}>Requests</Link>.
          </p>
        </section>

        <section className="simk-card bb-o-honest" aria-labelledby="bb-change-h">
          <h2 id="bb-change-h">Changing prices or stops</h2>
          <p>
            An Essentials site has no editor: the price list and the route are written into the pages. To change a
            price or move a stop, ask the studio during the 30 days of support after launch and it is done for you.
            To edit them yourself, any day, move up to the Professional package, which adds a content editor.
          </p>
          <p className="bb-o-links">
            <Link href="/demos/slack-tide/owner/wall" className="simk-btn bb-o-btn">
              See an owner editing their own site
            </Link>{" "}
            <Link href="/pricing" className="simk-btn bb-o-btn">
              Compare the packages
            </Link>
          </p>
        </section>
      </div>

      <div className="simk-stack">
        <section className="simk-card" aria-labelledby="bb-share-h">
          <h2 id="bb-share-h">When your link is shared</h2>
          <p>How your home page looks in a message or a post, from its title and description.</p>
          <div className="bb-share">
            <div className="bb-share-img" aria-hidden="true">
              <Mark className="bb-share-mark" />
              <p className="bb-share-name">{name}</p>
              <p className="bb-share-line">Port Wren, Connecticut · Tuesday to Saturday</p>
              <Van className="bb-share-van" />
            </div>
            <div className="bb-share-body">
              <p className="bb-share-domain">{domain}</p>
              <p className="bb-share-title">{name}</p>
              <p className="bb-share-desc">{SITE_DESCRIPTION}</p>
            </div>
          </div>
        </section>

        <section className="simk-card" aria-labelledby="bb-hours-h">
          <h2 id="bb-hours-h">Map and hours</h2>
          <p>The route page shows this drawing and the table; the footer lists the stops on every page.</p>
          <RouteMap className="bb-map-small" />
          <ul className="simk-rows bb-o-stops">
            {stops.map((s) => (
              <li key={s.id}>
                <span>
                  <strong>{s.dayName}</strong> {s.place}
                </span>
                <small>{hours(s)}</small>
              </li>
            ))}
          </ul>
          <p className="simk-muted">Phone on the site: {PHONE}</p>
        </section>
      </div>
    </div>
  );
}
