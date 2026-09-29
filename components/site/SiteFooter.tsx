import Link from "next/link";
import type { ReactNode } from "react";
import { nav, site } from "../../content/site";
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
      <h2 id={id} className="label text-fg-subtle">
        {title}
      </h2>
      <ul aria-labelledby={id} className="mt-4 flex flex-col gap-1.5">
        {children}
      </ul>
    </div>
  );
}

/**
 * Footer (night, abyss). Studio / Lab / Help / Reach columns, the legal line
 * with a computed year, and the live performance readout as the very last
 * element (so its text can never shift anything below it). No badges.
 */
export function SiteFooter() {
  return (
    <footer className="site-footer night tone-abyss">
      <div className="container-site pb-10 pt-[clamp(3rem,2.5rem+2.2222vw,4.5rem)]">
        {/* lg (1024–1279): the brand block takes its own row, then nav | reach
            (reach ≈ 340px). xl: three columns, the brand column never narrower
            than the lockup (min-content, ≈ 237px) and reach ≈ 324px. The email
            link needs ≈ 300px, so it stays on one line from 1024px up; if a
            column ever gets narrower, it wraps after the @, not mid-word. */}
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)] lg:gap-10 xl:grid-cols-[minmax(min-content,1fr)_minmax(0,2.2fr)_minmax(0,1.3fr)]">
          <div className="flex flex-col gap-5 lg:col-span-2 xl:col-span-1">
            <Link href="/" aria-label={`${site.name}, home`} className="lockup-link self-start">
              <Lockup variant="footer" />
            </Link>
            <p className="text-body-l text-fg-muted max-w-[18em]">{site.tagline}</p>
          </div>

          <nav id={FOOTER_NAV_ID} aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            <Column id="footer-studio" title="Studio">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="footer-link">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/contact" className="footer-link">
                  Contact
                </Link>
              </li>
            </Column>
            <Column id="footer-lab" title="Lab">
              {labItems.map((item) => {
                const name = `${item.title} (${LAB_SUFFIX[item.kind]})`;
                return (
                  <li key={item.slug}>
                    {/* aria-label: when "(concept)" wraps to its own line, Chrome drops
                        the space from the computed name ("The Tidemark(concept)"). */}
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
            <Column id="footer-help" title="Help">
              <li>
                <Link href="/emergency" className="footer-link">
                  <LifeBuoy aria-hidden="true" strokeWidth={1.75} className="text-stop" />
                  Website emergency
                </Link>
              </li>
              <li>
                <Link href="/colophon" className="footer-link">
                  How this site is built
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="footer-link">
                  Privacy
                </Link>
              </li>
            </Column>
          </nav>

          <Column id="footer-reach" title="Reach">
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
          </Column>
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
