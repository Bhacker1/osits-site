import Link from "next/link";
import { nav, owner, site } from "../../content/site";
import { services } from "../../content/services";
import { getAvailability } from "../../lib/availability";
import { Lockup } from "../brand/Lockup";
import { Phone } from "../ui/icons";
import { LinkButton } from "../ui/LinkButton";
import { MobileMenu } from "./MobileMenu";
import { NavMenu } from "./NavMenu";
import { FOOTER_NAV_ID, type MenuService, type NavEntry } from "./nav-match";

/** Only what the menus show crosses into the client components. */
const SERVICES: MenuService[] = services.map(({ href, name, note, icon }) => ({ href, name, note, icon }));

/**
 * Work · Services ▾ · Pricing · Process · About. The plain links come from
 * content/site.ts; Services is a menu of what the studio sells
 * (content/services.ts), and it marks itself current on the pages it leads
 * to that have no link of their own in the bar (/ads, /emergency). The lab
 * lives under Work.
 */
const [first, ...rest] = nav;
const ITEMS: NavEntry[] = [
  { ...first, match: ["/lab"] },
  { href: "", label: "Services", services: SERVICES, match: ["/ads", "/emergency"] },
  ...rest,
];

const FOOT = { lead: "Not sure which one you need?", href: "/contact", label: "Start with a free call" };

/**
 * The header: a floating glass bar, always night. 56px (<1024) / 60px, with
 * a little air above it; the <header> itself is clear and only reserves the
 * space (--header-space), so the top band of every page shows around the bar.
 * Desktop: lockup · nav (centred) · phone (≥1280) · Start a project →
 * Mobile: compact lockup · 44px call button · Menu (native dialog sheet).
 * The row fits 320px: below 360px "Menu" becomes a 44px icon button.
 * The mark's beacon is unlit while availability is paused.
 */
export function SiteHeader() {
  const lit = getAvailability().state === "open";
  const callLabel = `Call ${owner.firstName}: ${site.phone.display}`;
  return (
    <header className="site-header night">
      <div className="container-site">
        <div className="site-header-row">
          <Link href="/" aria-label={`${site.name}, home`} className="lockup-link mr-auto min-w-0 lg:mr-0 lg:justify-self-start">
            <Lockup variant="responsive" lit={lit} />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <NavMenu items={ITEMS} foot={FOOT} />
          </nav>

          <div className="site-header-end hidden lg:flex">
            <a href={`tel:${site.phone.tel}`} className="header-phone hidden xl:inline-flex">
              <Phone aria-hidden="true" strokeWidth={1.75} />
              {site.phone.display}
            </a>
            <LinkButton href="/contact" variant="lamp" arrow>
              Start a project
            </LinkButton>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <a href={`tel:${site.phone.tel}`} className="icon-btn" aria-label={callLabel}>
              <Phone aria-hidden="true" strokeWidth={1.75} />
            </a>
            <MobileMenu
              items={ITEMS}
              phone={{ display: site.phone.display, tel: site.phone.tel }}
              email={site.email}
              ctaHref="/contact"
              ctaLabel="Start a project"
              emergencyHref="/emergency"
              fallbackHref={`#${FOOTER_NAV_ID}`}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
