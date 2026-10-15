import Image from "next/image";
import portrait from "@/public/img/beni-portrait-2.jpg";
import { owner, serviceArea, site } from "@/content/site";
import { express, tiers } from "@/content/pricing";
import { checkoutReady } from "@/lib/stripe";
import { BuyButton } from "@/components/checkout/BuyButton";
import { meta } from "@/content/meta";
import { AvailabilityLine, Label, LinkButton, Lit, TextLink, toneClass } from "@/components/ui";
import { FilePen, KeyRound, ShieldCheck, UserRound, type LucideIcon } from "@/components/ui/icons";
import { FirstLightDone } from "./FirstLightDone";
import "./first-light.css";

/* ------------------------------------------------------------ content */

// "Websites for the shoreline, built to be found." → the plain line and the lit line.
const cut = site.tagline.indexOf(", ");
const PLAIN_LINE = site.tagline.slice(0, cut + 1);
const LIT_LINE = site.tagline.slice(cut + 2);

const floor = [...tiers].sort((a, b) => a.fromPrice - b.fromPrice)[0]!;

// SPEC §4.1 (includes the price floor). Express is now the floor; the
// mockup promise belongs to the bigger projects, so it moved to EXPRESS_NOTE.
const SUB = `I design and build fast websites that are easy to find and easy to update, for businesses on ${serviceArea.inPerson}. Fixed prices from ${express.price < floor.fromPrice ? express.priceLabel : floor.priceLabel}, and you own every line of code.`;

// Under the hero's Express / bigger-project buttons.
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const EXPRESS_NOTE = `${express.name} is one finished page${express.timeline ? `, ${lowerFirst(express.timeline)}` : ""}. Bigger projects start with a free call and a real mockup of your homepage.`;

// concept-A §5.1. Insurance is an owner-stated claim (content/site.ts → claims.insured).
const TRUST: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: ShieldCheck, title: `Registered ${site.stateAbbr} LLC`, text: `Est. ${meta.foundingYear}, insured.` },
  { icon: FilePen, title: "Fixed fee", text: "Line-itemed and signed in advance." },
  { icon: KeyRound, title: "You own it", text: "Code, domain and hosting in your name." },
  { icon: UserRound, title: `Straight to ${owner.firstName}`, text: "No account managers." },
];

/* --------------------------------------------------------------- hero */

/**
 * Home hero, night (concept-A §5.1 + SPEC §4.1) with First Light
 * (first-light.css). No image LCP: the headline and sub paint at first paint.
 * The horizon band sits in flow under the CTAs, so the beam's geometry is
 * fixed relative to the copy at every width. Below 36rem .fl-ctas and
 * .fl-status keep a lane clear above the beacon for the beam to rise
 * through; .fl-occlude lets it pass behind the CTAs and the status line.
 */
export function HeroScene() {
  return (
    <section id="top" aria-labelledby="hero-title" className={`fl-hero ${toneClass("abyss")}`}>
      <div className="container-site">
        <Label>{site.descriptor}</Label>

        <h1 id="hero-title" className="fl-h1 mt-5 text-display-xl font-semibold text-fg lg:mt-6">
          {/* The lines are flex blocks, so the space renders nothing; it keeps
              "shoreline, built" apart in the text content (copy, reader mode,
              crawlers that don't apply CSS). */}
          <span className="fl-plain">{PLAIN_LINE}</span>{" "}
          <Lit size="display" className="fl-lit">
            {LIT_LINE}
          </Lit>
        </h1>

        <p className="lede mt-6 lg:mt-7">{SUB}</p>

        <div className="mt-6 flex items-center gap-3.5 lg:mt-7">
          <Image
            src={portrait}
            alt=""
            width={44}
            height={44}
            sizes="44px"
            quality={80}
            loading="eager"
            className="size-11 shrink-0 rounded-full object-cover object-[50%_14%] ring-1 ring-edge/60"
          />
          <p className="text-small text-fg-muted">
            <span className="font-semibold text-fg">{owner.name}</span>{" "}
            <span className="px-0.5 text-fg-muted">·</span> I design and build every site myself{" "}
            <br />
            {site.phone.texts ? "Call or text" : "Call"}{" "}
            <a href={`tel:${site.phone.tel}`} className="link inline-flex min-h-6 items-center whitespace-nowrap tabular-nums">
              {site.phone.display}
            </a>
          </p>
        </div>

        {/* With checkout on: buy Express, or start a bigger project. The note
            takes its own row (basis-full) under the two buttons. Without a
            Stripe key: the free mockup and pricing, as before. */}
        {checkoutReady() ? (
          <div className="fl-ctas mt-7 items-start lg:mt-8">
            <BuyButton
              offer={express.id}
              label={`Buy a ${express.priceLabel} site`}
              phone={site.phone}
              className="w-full min-[36rem]:w-auto"
            />
            <span className="self-center text-small text-fg-muted min-[36rem]:mt-3 min-[36rem]:self-start">or</span>
            <LinkButton href="/contact" variant="ghost" size="lg" arrow className="w-full min-[36rem]:w-auto">
              Start a bigger project
            </LinkButton>
            {/* The cap is on the span: on the p it would shrink the flex basis
                and pull the note up beside the buttons. */}
            <p className="basis-full text-small text-fg-muted">
              <span className="block min-[36rem]:max-w-[30rem]">
                {EXPRESS_NOTE} <TextLink href="#express">What&rsquo;s included</TextLink>
              </span>
            </p>
          </div>
        ) : (
          <div className="fl-ctas mt-7 lg:mt-8">
            <LinkButton href="/contact" variant="lamp" size="lg" arrow className="w-full min-[36rem]:w-auto">
              Get a free homepage mockup
            </LinkButton>
            <LinkButton href="/pricing" variant="ghost" size="lg" className="w-full min-[36rem]:w-auto">
              See pricing
            </LinkButton>
          </div>
        )}

        <AvailabilityLine className="fl-status mt-5" />
      </div>

      {/* The harbor: O · horizon · beacon, the beam and the water. Decorative. */}
      <div className="fl-band" aria-hidden="true">
        <div className="fl-scene">
          <span className="fl-sky" />
          <span className="fl-water" />
          <span className="fl-horizon" />
          <span className="fl-ring" />
          <span className="fl-occlude">
            <span className="fl-beam" data-fl-beam="" />
          </span>
          <span className="fl-reflection" />
          <span className="fl-beacon" />
        </div>
      </div>

      <div className="container-site pb-7 lg:pb-10">
        <ul role="list" className="fl-trust">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <p className="flex items-center gap-2.5 text-small font-semibold text-fg">
                <Icon aria-hidden="true" strokeWidth={1.75} />
                {title}
              </p>
              <p className="text-small text-fg-muted">{text}</p>
            </li>
          ))}
        </ul>
      </div>

      <FirstLightDone />
    </section>
  );
}
