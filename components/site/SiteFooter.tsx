import Link from "next/link";
import type { ReactNode } from "react";
import { nav, site } from "../../content/site";
import { afterLaunch, services } from "../../content/services";
import { work } from "../../content/work";
import { meta } from "../../content/meta";
import { Lockup } from "../brand/Lockup";
import { EmailText } from "../ui/EmailText";
import { LifeBuoy, Mail, MapPin, Phone } from "../ui/icons";
import { PerfReadout } from "./PerfReadout";
import { FOOTER_NAV_ID } from "./nav-match";

const YEAR = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric" });

/**
 * The year in Old Saybrook when this HTML was rendered. Static pages are
 * rendered at build and then again whenever they revalidate; the root layout
 * sets `revalidate = 86400`, so every page is re-rendered at most a day after
 * its last render once visited, and the © year is right within a day of New
 * Year without a redeploy.
 */
function currentYear(): string {
  return YEAR.format(new Date());
}

const LAB_SUFFIX = { concept: "concept", personal: "personal" } as const;
const labItems = work.filter(
  (w): w is typeof w & { kind: "concept" | "personal" } => w.kind === "concept" || w.kind === "personal",
);

function Column({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div>
      <h2 id={id} className="label text-fg">
        {title}
      </h2>
      <ul aria-labelledby={id} className="mt-4 flex flex-col gap-0.5">
        {children}
      </ul>
    </div>
  );
}

/** A footer link: next/link, or a plain <a> when the href has a #fragment (README §3 rule 10). */
function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return href.includes("#") ? (
    <a href={href} className="footer-link">
      {children}
    </a>
  ) : (
    <Link href={href} className="footer-link">
      {children}
    </Link>
  );
}

/**
 * Footer (night, abyss): the whole site on one screen. The brand block with
 * the direct line, then Services / Studio / Lab / Site columns, the legal
 * line with a computed year, and the live performance readout as the very
 * last element (so its text can never shift anything below it). No badges.
 */
export function SiteFooter() {
  return (
    <footer className="site-footer night tone-abyss">
      <div className="container-site pb-10 pt-[clamp(3rem,2.3333rem+2.963vw,5rem)]">
        {/* lg: the brand block beside the four columns. Below lg the brand
            block takes its own row and the columns sit 2-up, then 4-up. */}
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,2.4fr)]">
          <div className="flex flex-col gap-5">
            {/* Named by its two visible lines (no aria-label): see Lockup. */}
            <Link href="/" className="lockup-link self-start">
              <Lockup variant="footer" />
            </Link>
            <p className="text-body-l text-fg-muted max-w-[19em]">{site.tagline}</p>
            <ul className="flex flex-col gap-0.5">
              <li>
                <a href={`tel:${site.phone.tel}`} className="footer-link tabular-nums">
                  <Phone aria-hidden="true" strokeWidth={1.75} />
                  {site.phone.display}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="footer-link [overflow-wrap:anywhere]">
                  <Mail aria-hidden="true" strokeWidth={1.75} />
                  <EmailText email={site.email} />
                </a>
              </li>
              <li>
                <Link href="/web-design-old-saybrook-ct" className="footer-link">
                  <MapPin aria-hidden="true" strokeWidth={1.75} />
                  {`Web design in ${site.town}, ${site.stateAbbr}`}
                </Link>
              </li>
            </ul>
          </div>

          <nav id={FOOTER_NAV_ID} aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            <Column id="footer-services" title="Services">
              {services.map((s) => (
                <li key={s.id}>
                  <FooterLink href={s.href}>
                    {s.id === "emergency" ? <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="text-stop" /> : null}
                    {s.name}
                  </FooterLink>
                </li>
              ))}
              <li>
                <FooterLink href={afterLaunch.href}>{afterLaunch.name}</FooterLink>
              </li>
            </Column>
            <Column id="footer-studio" title="Studio">
              {nav.map((item) => (
                <li key={item.href}>
                  <FooterLink href={item.href}>{item.label}</FooterLink>
                </li>
              ))}
              <li>
                <FooterLink href="/contact">Contact</FooterLink>
              </li>
            </Column>
            <Column id="footer-lab" title="Lab">
              {labItems.map((item) => {
                const name = `${item.title} (${LAB_SUFFIX[item.kind]})`;
                return (
                  <li key={item.slug}>
                    {/* aria-label: when "(concept)" wraps to its own line, Chrome drops
                        the space from the computed name ("The Lanthorn(concept)"). */}
                    <Link href={item.href} className="footer-link" aria-label={name}>
                      <span>
                        {item.title}{" "}
                        <span className="text-fg-subtle">({LAB_SUFFIX[item.kind]})</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </Column>
            <Column id="footer-site" title="This site">
              <li>
                <FooterLink href="/colophon">How it’s built</FooterLink>
              </li>
              <li>
                <FooterLink href="/privacy">Privacy</FooterLink>
              </li>
            </Column>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-hairline pt-6">
          <p className="text-small text-fg-muted">
            © {currentYear()} {site.legalName} · Registered in {site.state} · Est. {meta.foundingYear}
          </p>
          <PerfReadout variant="line" />
        </div>
      </div>
    </footer>
  );
}
