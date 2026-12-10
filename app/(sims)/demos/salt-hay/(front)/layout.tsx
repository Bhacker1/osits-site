import Link from "next/link";
import { BrandName } from "../../_kit/store";
import { Glyph } from "../_ui/art";
import { BASE, EMAIL, PHONE, PHONE_HREF, STREET, TOWN } from "../_ui/catalog";
import { Header } from "../_ui/Header";

export default function FrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sim-front sh-front">
      <a href="#main" className="sh-skip">
        Skip to content
      </a>
      <Header />
      <main id="main" className="sh-main">
        {children}
      </main>
      <Footer />
    </div>
  );
}

function Footer() {
  return (
    <footer className="sh-footer">
      <div className="sh-wrap sh-footer-grid">
        <div className="sh-footer-brand">
          <p className="sh-footer-name">
            <Glyph className="sh-brand-glyph" />
            <span>
              <BrandName />
            </span>
          </p>
          <p>A family oyster farm on the tidal flats of Port Wren. Ordered by 8 pm, pulled at the next morning&rsquo;s low tide.</p>
        </div>
        <div>
          <h2>The dock</h2>
          <p>
            {STREET}
            <br />
            {TOWN}
          </p>
          <p>
            Tuesday to Friday, 11 am to 6 pm
            <br />
            Saturday, 9 am to 2 pm
          </p>
        </div>
        <div>
          <h2>Reach us</h2>
          <ul>
            <li>
              <a href={PHONE_HREF}>{PHONE}</a>
            </li>
            <li>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </li>
          </ul>
        </div>
        <nav aria-label="Footer">
          <h2>Pages</h2>
          <ul>
            <li>
              <Link href={`${BASE}/shop`}>Shop</Link>
            </li>
            <li>
              <Link href={`${BASE}/share`}>Farm share</Link>
            </li>
            <li>
              <Link href={`${BASE}/farm`}>The farm</Link>
            </li>
            <li>
              <Link href={`${BASE}/visit`}>Visit the dock</Link>
            </li>
            <li>
              <Link href={`${BASE}/order`}>Your order</Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="sh-wrap">
        <p className="sh-footer-sim">
          <BrandName /> is a made-up business in a made-up town. This site is a working simulation by{" "}
          <Link href="/demos">
            Old Saybrook IT Solutions
          </Link>
          .
        </p>
      </div>
    </footer>
  );
}
