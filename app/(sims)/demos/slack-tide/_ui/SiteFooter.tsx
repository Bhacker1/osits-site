import Link from "next/link";
import { BrandName } from "../../_kit/store";
import { Mark } from "./art";
import { ADDRESS, BASE, EMAIL, PHONE } from "./data";

const LINKS = [
  { href: "/wall", label: "The wall" },
  { href: "/classes", label: "Classes" },
  { href: "/passes", label: "Passes and prices" },
  { href: "/first-visit", label: "First visit and waiver" },
  { href: "/visit", label: "Hours and directions" },
];

export function SiteFooter() {
  return (
    <footer className="st-footer">
      <div className="st-wrap">
        <div className="st-footer-top">
          <p className="st-footer-name">
            <span className="st-footer-mark">
              <Mark size={30} />
            </span>
            <BrandName />
          </p>
          <p className="st-footer-line">Bouldering in the old boat shed on Netloft Lane.</p>
        </div>
        <div className="st-footer-grid">
          <div>
            <h2 className="st-footer-h">Find us</h2>
            <address>
              {ADDRESS.street}
              <br />
              {ADDRESS.town}
            </address>
          </div>
          <div>
            <h2 className="st-footer-h">Hours</h2>
            <p>
              Weekdays 6:30 am&ndash;10 pm
              <br />
              Saturday 8 am&ndash;8 pm
              <br />
              Sunday 9 am&ndash;7 pm
            </p>
          </div>
          <div>
            <h2 className="st-footer-h">Ask the desk</h2>
            <p>
              <a href={PHONE.href}>{PHONE.label}</a>
              <br />
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>
          <nav aria-label="Footer">
            <h2 className="st-footer-h">Pages</h2>
            <ul>
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={`${BASE}${l.href}`}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="st-footer-sim">
          <BrandName /> is a made-up business in a made-up town. This site is a working simulation by Old Saybrook
          IT Solutions.{" "}
          <Link href="/demos">
            See the other demos
          </Link>
        </p>
      </div>
    </footer>
  );
}
