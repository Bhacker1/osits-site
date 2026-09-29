import Link from "next/link";
import { nav, owner, site } from "../../content/site";
import { getAvailability } from "../../lib/availability";
import { Lockup } from "../brand/Lockup";
import { Phone } from "../ui/icons";
import { LinkButton } from "../ui/LinkButton";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { FOOTER_NAV_ID, type NavItem } from "./nav-match";

/** Nav from content/site.ts; the lab lives under Work. */
const ITEMS: NavItem[] = nav.map((item) => (item.href === "/work" ? { ...item, match: ["/lab"] } : { ...item }));

/**
 * Sticky header, always night. 56px (<1024) / 64px.
 * Desktop: lockup · Work · Pricing · How it works · About · phone · Start a project →
 * Mobile: compact lockup · 44px call button · Menu (native dialog sheet).
 * The row fits 320px: below 360px "Menu" becomes a 44px icon button
 * (155.8 lockup + 16 gap + 44 call + 8 + 44 menu ≈ 268px of 288px).
 *
 * Background: abyss @ .9 + blur. Pages whose first section is night can
 * opt into a clear header over the hero with data-page="home" or
 * data-header="clear" on any element (scroll-driven tint, CSS only).
 * The mark's beacon carries the home "beacon sync" hook (see README).
 */
export function SiteHeader() {
  const lit = getAvailability().state === "open";
  const callLabel = `Call ${owner.firstName}: ${site.phone.display}`;
  return (
    <header className="site-header night">
      <div className="container-site site-header-row">
        <Link href="/" aria-label={`${site.name}, home`} className="lockup-link mr-auto min-w-0">
          <Lockup variant="responsive" sync lit={lit} />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <NavLinks items={ITEMS} />
        </nav>
        <a href={`tel:${site.phone.tel}`} className="header-phone hidden lg:inline-flex">
          <Phone aria-hidden="true" strokeWidth={1.75} />
          {site.phone.display}
        </a>
        <LinkButton href="/contact" variant="lamp" arrow className="hidden lg:inline-flex">
          Start a project
        </LinkButton>

        <div className="flex items-center gap-2 lg:hidden">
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
    </header>
  );
}
