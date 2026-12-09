import Image from "next/image";
import adHook from "@/app/_media/ads/static-hook.png";
import adMockup from "@/app/_media/ads/static-mockup.png";
import adOwnIt from "@/app/_media/ads/static-own-it.png";
import { packageFloors, services, type Service } from "@/content/services";
import { emergency } from "@/content/site";
import { express, tiers } from "@/content/pricing";
import { Eyebrow, Heading, Lede, Section, cx } from "@/components/ui";
import { ArrowRight, Check } from "@/components/ui/icons";
import { ServiceGlyph } from "@/components/site/ServiceGlyph";

const byId = (id: Service["id"]) => services.find((s) => s.id === id)!;

/** The stretched link's name: the service plus the visible cue, so voice control can say either. */
const linkName = (s: Service) => `${s.name}: ${s.cta}`;

/** Icon, name (the card's stretched link), body, and the cue at the foot. */
function Card({
  service,
  className,
  lit = false,
  children,
}: {
  service: Service;
  className?: string;
  lit?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <article data-card="" className={cx("hs-card panel", lit && "panel-lit", className)}>
      <div className="flex items-start justify-between gap-4">
        <ServiceGlyph icon={service.icon} />
        {service.price ? (
          <p className="text-right">
            <span className="block text-h3 font-semibold tabular-nums text-fg">{service.price}</span>
            {service.priceNote ? <span className="label mt-1 block text-fg-muted">{service.priceNote}</span> : null}
          </p>
        ) : null}
      </div>
      <h3 className="mt-6 text-h3 font-semibold text-fg">
        {/* A plain <a>: most of these go to an #anchor (components/README.md §3 rule 10). */}
        <a href={service.href} className="hm-card-link" aria-label={linkName(service)}>
          {service.name}
        </a>
      </h3>
      <p className="mt-3 max-w-[34em] text-fg-muted">{service.body}</p>
      {children}
      <p aria-hidden="true" className="hm-cue mt-auto self-start pt-7">
        {service.cta}
        <ArrowRight strokeWidth={1.75} />
      </p>
    </article>
  );
}

/**
 * Services (night): what the studio sells, as four cards, each one a link
 * to the page that has the detail. Every price is read from
 * content/pricing.ts through content/services.ts. The emergency line has no
 * price here because none is published.
 */
export function ServicesSection() {
  const websites = byId("websites");
  const expressService = byId("express");
  const ads = byId("ads");
  const urgent = byId("emergency");
  return (
    <Section tone="night" id="services" labelledBy="services-title">
      <div className="max-w-[44rem]">
        <Eyebrow>Services</Eyebrow>
        <Heading id="services-title" className="mt-4">
          What I can build for you.
        </Heading>
        <Lede className="mt-5">
          A full website, a single finished page, ads for your feeds, or help when something breaks.
        </Lede>
      </div>

      <div className="hs-grid mt-stack">
        <Card service={websites} className="hs-wide">
          <ul role="list" className="hs-packages mt-6" aria-label="Packages and starting prices">
            {packageFloors.map((p) => {
              const tier = tiers.find((t) => t.id === p.id)!;
              return (
                <li key={p.id}>
                  <span className="font-semibold text-fg">{p.name}</span>
                  <span className="text-small text-fg-muted">{tier.timeline}</span>
                  <span className="tabular-nums text-fg">
                    <span className="text-small text-fg-muted">from</span> {p.price}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card service={expressService} lit>
          <ul role="list" className="mt-6 grid gap-2.5" aria-label={`What ${express.name} includes`}>
            {express.inclusions.slice(0, 4).map((line) => (
              <li key={line} className="flex gap-3 text-small text-fg">
                <Check aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0 text-lit" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card service={ads}>
          <div className="hs-ads mt-6" aria-hidden="true">
            {[adHook, adMockup, adOwnIt].map((src, i) => (
              <Image key={i} src={src} alt="" sizes="140px" quality={70} className="hs-ad" />
            ))}
          </div>
        </Card>

        <Card service={urgent} className="hs-wide">
          <ul role="list" className="mt-6 grid gap-x-8 gap-y-2.5 sm:grid-cols-2" aria-label="What counts as an emergency">
            {emergency.situations.map((line) => (
              <li key={line} className="flex gap-3 text-small text-fg">
                <Check aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0 text-stop" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Section>
  );
}
