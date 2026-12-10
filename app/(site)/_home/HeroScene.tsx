import Image from "next/image";
import portrait from "@/public/img/beni-portrait-2.jpg";
import whwHome from "@/app/_media/work/whole-health-wellness/home-desktop.jpg";
import whwHomePhone from "@/app/_media/work/whole-health-wellness/home-mobile.jpg";
import { owner, serviceArea, site } from "@/content/site";
import { express, tiers } from "@/content/pricing";
import { workBySlug } from "@/content/work";
import { checkoutReady } from "@/lib/stripe";
import { BuyButton } from "@/components/checkout/BuyButton";
import { meta } from "@/content/meta";
import { AvailabilityLine, BrowserBar, DashedFrame, Frame, LinkButton, Lit, TextLink, toneClass } from "@/components/ui";
import { demoShots } from "@/components/demos/shots";
import { FilePen, KeyRound, ShieldCheck, UserRound, type LucideIcon } from "@/components/ui/icons";

/* ------------------------------------------------------------ content */

// "Websites for the shoreline, built to be found." → the plain line and the lit line.
const cut = site.tagline.indexOf(", ");
const PLAIN_LINE = site.tagline.slice(0, cut + 1);
const LIT_LINE = site.tagline.slice(cut + 2);

const floor = [...tiers].sort((a, b) => a.fromPrice - b.fromPrice)[0]!;

// Express is the price floor when it is cheaper than the smallest package.
const SUB = `I design and build fast websites that are easy to find and easy to update, for businesses on ${serviceArea.inPerson}. Fixed prices from ${express.price < floor.fromPrice ? express.priceLabel : floor.priceLabel}, and you own every line of code.`;

// Under the hero's Express / bigger-project buttons.
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const EXPRESS_NOTE = `${express.name} is one finished page${express.timeline ? `, ${lowerFirst(express.timeline)}` : ""}. Bigger projects start with a free call and a real mockup of your homepage.`;

// Insurance is an owner-stated claim (content/site.ts → claims.insured).
const TRUST: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: ShieldCheck, title: `Registered ${site.stateAbbr} LLC`, text: `Est. ${meta.foundingYear}, insured.` },
  { icon: FilePen, title: "Fixed fee", text: "Line-itemed and signed in advance." },
  { icon: KeyRound, title: "You own it", text: "Code, domain and hosting in your name." },
  { icon: UserRound, title: `Straight to ${owner.firstName}`, text: "No account managers." },
];

/* --------------------------------------------------------------- hero */

// The two live demos either side of the client's site (the third is in the demos section).
const FLANK_A = demoShots["salt-hay"]!;
const FLANK_B = demoShots["slack-tide"]!;

/** A live demo's home page, in the dashed frame every simulation wears. Decorative here: the demos section describes it. */
function DemoFlank({ image, side }: { image: typeof FLANK_A.home; side: "a" | "b" }) {
  return (
    <div className={`hero-flank hero-flank-${side}`} aria-hidden="true">
      <DashedFrame radius="card" innerClassName="bg-surface-raised">
        <BrowserBar label="Simulation" />
        <Image src={image} alt="" sizes="512px" quality={70} className="block aspect-[16/10] w-full object-cover object-top" />
      </DashedFrame>
    </div>
  );
}

/**
 * Home hero (abyss). The copy is centred over a stage that shows the work
 * itself: the client's live site in a solid frame with its real address,
 * her phone layout over its corner, and two of the live demos either side in
 * the dashed frames that mean "simulation" everywhere on this site. The lamp
 * sits on the horizon behind them.
 *
 * The H1 and lede paint with the first frame; the stage only rises a few
 * pixels into place (no text ever starts hidden, and nothing moves under
 * reduced motion). If the client's consent were withdrawn, the stage leads
 * with a live demo instead, in its dashed frame.
 */
export function HeroScene() {
  const whw = workBySlug("whole-health-wellness");
  return (
    <section id="top" aria-labelledby="hero-title" className={`hero under-header ${toneClass("abyss")}`}>
      <div className="ambient" aria-hidden="true" />

      <div className="container-site hero-copy">
        <AvailabilityLine className="hero-chip" />

        <h1 id="hero-title" className="hero-h1 mt-6 text-display-xl font-semibold text-fg lg:mt-7">
          {/* The lines are blocks, so the space renders nothing; it keeps
              "shoreline, built" apart in the text content (copy, reader mode,
              crawlers that don't apply CSS). */}
          <span className="block">{PLAIN_LINE}</span>{" "}
          <Lit size="display" className="block">
            {LIT_LINE}
          </Lit>
        </h1>

        <p className="lede mt-6 max-w-[36em] lg:mt-7">{SUB}</p>

        {/* With checkout on: buy Express, or start a bigger project, and a
            note under the two buttons. Without a Stripe key: the free mockup
            and pricing. */}
        {checkoutReady() ? (
          <>
            <div className="hero-ctas mt-8 lg:mt-9">
              <BuyButton offer={express.id} label={`Buy a ${express.priceLabel} site`} phone={site.phone} className="hero-buy" />
              <span className="text-small text-fg-muted">or</span>
              <LinkButton href="/contact" variant="ghost" size="lg" arrow className="w-full min-[36rem]:w-auto">
                Start a bigger project
              </LinkButton>
            </div>
            <p className="mt-4 max-w-[34rem] text-small text-fg-muted">
              {EXPRESS_NOTE} <TextLink href="/pricing#express">What&rsquo;s included</TextLink>
            </p>
          </>
        ) : (
          <div className="hero-ctas mt-8 lg:mt-9">
            <LinkButton href="/contact" variant="lamp" size="lg" arrow className="w-full min-[36rem]:w-auto">
              Get a free homepage mockup
            </LinkButton>
            <LinkButton href="/pricing" variant="ghost" size="lg" className="w-full min-[36rem]:w-auto">
              See pricing
            </LinkButton>
          </div>
        )}

        <div className="mt-7 flex items-center gap-3 text-left">
          <Image
            src={portrait}
            alt=""
            width={44}
            height={44}
            sizes="44px"
            quality={80}
            loading="eager"
            className="size-11 shrink-0 rounded-full object-cover object-[50%_14%] ring-1 ring-white/20"
          />
          <p className="text-small text-fg-muted">
            <span className="font-semibold text-fg">{owner.name}</span>{" "}
            <span className="px-0.5">·</span> I design and build every site myself{" "}
            <br />
            {site.phone.texts ? "Call or text" : "Call"}{" "}
            <a href={`tel:${site.phone.tel}`} className="link inline-flex min-h-6 items-center whitespace-nowrap tabular-nums">
              {site.phone.display}
            </a>
          </p>
        </div>
      </div>

      <figure className="hero-stage">
        <div className="hero-light" aria-hidden="true" />
        <div className="hero-frames">
          {whw ? <DemoFlank image={FLANK_A.home} side="a" /> : null}
          <DemoFlank image={FLANK_B.home} side="b" />

          <div className="hero-main">
            {whw ? (
              <>
                <Frame radius="card" className="hero-main-frame">
                  <BrowserBar url={whw.externalUrl} />
                  <Image
                    src={whwHome}
                    alt="Whole Health Wellness homepage on desktop: the headline “Hi, I’m Jennifer Higgins.” beside her portrait among green leaves, with a button to book a free consultation."
                    sizes="(min-width: 960px) 896px, calc(100vw - 32px)"
                    quality={80}
                    preload
                    fetchPriority="high"
                    className="block aspect-[16/10] w-full object-cover object-top"
                  />
                </Frame>
                <div className="hero-phone" aria-hidden="true">
                  <Image
                    src={whwHomePhone}
                    alt=""
                    sizes="(min-width: 1280px) 200px, 16vw"
                    quality={70}
                    className="block aspect-[390/760] w-full object-cover object-top"
                  />
                </div>
              </>
            ) : (
              <DashedFrame radius="card" className="hero-main-frame" innerClassName="bg-surface-raised">
                <BrowserBar label="Simulation" />
                <Image
                  src={FLANK_A.home}
                  alt={FLANK_A.homeAlt}
                  sizes="(min-width: 960px) 896px, calc(100vw - 32px)"
                  quality={80}
                  preload
                  fetchPriority="high"
                  className="block aspect-[16/10] w-full object-cover object-top"
                />
              </DashedFrame>
            )}
          </div>
        </div>
        <figcaption className="hero-caption">
          {whw ? (
            <>
              <span className="text-fg">{whw.title}</span>, a client&rsquo;s live site
              <span className="max-lg:hidden">, between two live demos for businesses I made up</span>.{" "}
            </>
          ) : (
            <>A live demo for a business I made up. </>
          )}
          <TextLink href={whw ? "#work" : "#demos"} arrow>
            {whw ? "See the work" : "See the demos"}
          </TextLink>
        </figcaption>
      </figure>

      <div className="container-site pb-section">
        <ul role="list" className="hero-trust panel">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <span className="icon-tile" aria-hidden="true">
                <Icon strokeWidth={1.75} />
              </span>
              <div>
                <p className="font-semibold text-fg">{title}</p>
                <p className="text-small text-fg-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
