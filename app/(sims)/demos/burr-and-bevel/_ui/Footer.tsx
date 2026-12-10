import Link from "next/link";
import { BrandName } from "../../_kit/store";
import { BASE, EMAIL, PHONE, PHONE_HREF, hours, stops } from "./data";

const PAGES = [
  { href: "", label: "Home" },
  { href: "/prices", label: "Prices" },
  { href: "/route", label: "Route" },
  { href: "/about", label: "About" },
  { href: "/request", label: "Send a request" },
];

export function Footer() {
  return (
    <footer className="bb-footer">
      <div className="bb-wrap bb-footer-grid">
        <div className="bb-footer-about">
          <p className="bb-footer-name">
            <BrandName />
          </p>
          <p>Knife and tool sharpening from a workshop van, Tuesday to Saturday around Port Wren, Connecticut.</p>
          <ul className="bb-footer-contact">
            <li>
              <a href={PHONE_HREF}>{PHONE}</a>
            </li>
            <li>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="bb-footer-h">The route</h2>
          <ul className="bb-footer-route">
            {stops.map((s) => (
              <li key={s.id}>
                <span className="bb-footer-day">{s.dayShort}</span>{" "}
                <span>
                  {s.place}{" "}
                  <span className="bb-footer-hours">{hours(s)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer">
          <h2 className="bb-footer-h">Pages</h2>
          <ul className="bb-footer-pages">
            {PAGES.map((p) => (
              <li key={p.href}>
                <Link href={`${BASE}${p.href}`}>{p.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="bb-wrap bb-footer-sim">
        <p>
          <BrandName /> is a made-up business in a made-up town. This site is a{" "}
          <Link href="/demos">
            working simulation
          </Link> by Old Saybrook IT Solutions.
        </p>
      </div>
    </footer>
  );
}
