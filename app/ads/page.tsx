import Image from "next/image";
import { adCraft, adExamples, adFaq, staticExampleAlts, type AdExample } from "@/content/ads";
import { adOffers, adTerms } from "@/content/pricing";
import { site } from "@/content/site";
import { replyWindow } from "@/components/forms/copy";
import { pageMetadata } from "@/lib/metadata";
import { adOfferCatalog, breadcrumbList, graph, videoObject, webPage } from "@/lib/schema";
import { checkoutReady } from "@/lib/stripe";
import { AdOfferCard } from "@/components/ads/AdOfferCard";
import { AdVideo } from "@/components/ads/AdVideo";
import { Check } from "@/components/ui/icons";
import {
  CtaBand,
  Details,
  Heading,
  JsonLd,
  Label,
  LinkButton,
  Lit,
  PageHeader,
  Section,
  TextLink,
  cx,
} from "@/components/ui";
import { ManualSection } from "../process/_components/ManualSection";
import staticHook from "@/app/_media/ads/static-hook.png";
import staticMockup from "@/app/_media/ads/static-mockup.png";
import staticOwnIt from "@/app/_media/ads/static-own-it.png";

/* ------------------------------------------------------------ content */

const ready = checkoutReady();
const [staticSet, motion] = [
  adOffers.find((o) => o.id === "ad-static")!,
  adOffers.find((o) => o.id === "ad-motion")!,
];
const lowest = [...adOffers].sort((a, b) => a.price - b.price)[0]!;

function example(slug: string): AdExample {
  const ad = adExamples.find((a) => a.slug === slug);
  if (!ad) throw new Error(`content/ads.ts: missing example "${slug}"`);
  return ad;
}
const horizon = example("horizon");
const verticals = [example("straight-answer"), example("shoreline")];

const STATICS = [
  { image: staticHook, alt: staticExampleAlts.hook },
  { image: staticMockup, alt: staticExampleAlts.mockup },
  { image: staticOwnIt, alt: staticExampleAlts.ownIt },
];

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const STEPS = [
  {
    title: "Buy online.",
    body: "Stripe asks for your business name and phone number.",
  },
  {
    title: "Send your content.",
    body: `I get in touch ${replyWindow} for your offer, logo and photos, and check your ad fits. If it doesn’t, you get a full refund before any work starts.`,
  },
  {
    title: adTerms.timeline ? `${adTerms.timeline}.` : "Your first cut.",
    body: "You see the whole ad, finished, not a sketch.",
  },
  {
    title: `${adTerms.revisions}, then it’s yours.`,
    body: "Words, colors, timing: tell me what to change. Then you get the final files, ready to post.",
  },
];

/* ----------------------------------------------------------- metadata */

const PATH = "/ads";
const TITLE = "Custom motion and static ads";
const DESCRIPTION = `Custom ads for small businesses: a 15-second ${lowerFirst(motion.name)} with original music, ${motion.priceLabel}, or a ${lowerFirst(staticSet.name)} in five sizes, ${staticSet.priceLabel}. Flat prices${ready ? ", bought online" : ""}${adTerms.timeline ? `, ${lowerFirst(adTerms.timeline)}` : ""}.`;

export const metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  ogImage: { url: horizon.poster, width: horizon.width, height: horizon.height, alt: `${horizon.title}, an ad for ${site.name}` },
});

/* --------------------------------------------------------------- page */

function ExampleFigure({ ad, className }: { ad: AdExample; className?: string }) {
  return (
    <figure className={cx("min-w-0", className)}>
      <AdVideo
        src={ad.src}
        poster={ad.poster}
        width={ad.width}
        height={ad.height}
        title={ad.title}
        sound={ad.sound}
      />
      <figcaption className="mt-4">
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-h4 font-semibold text-fg">{ad.title}</span>
          <span className="label text-fg-muted">{ad.format}</span>
        </span>
        <span className="mt-2 block text-fg-muted measure">{ad.idea}</span>
      </figcaption>
      <div className="mt-3 border-t border-hairline">
        <Details summary="Words on screen" className="border-b-0">
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            {ad.onScreen.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </Details>
      </div>
    </figure>
  );
}

export default function AdsPage() {
  return (
    <>
      <JsonLd
        data={graph(
          webPage({ path: PATH, name: TITLE, description: DESCRIPTION }),
          breadcrumbList([{ name: "Ads", path: PATH }]),
          adOfferCatalog(),
          ...adExamples.map((ad) => videoObject(PATH, ad)),
        )}
      />

      <PageHeader
        label="Ads"
        title={
          <>
            Your business, <Lit size="display">in motion.</Lit>
          </>
        }
        lede={`Motion ads with music made for them, and static ads in five sizes, made for your business the way I make my own. From ${lowest.priceLabel}, flat${ready ? ", bought right here" : ""}.`}
      >
        <ul className="flex flex-wrap gap-3">
          <li>
            <LinkButton href="#buy" variant="lamp" size="lg" arrow>
              See prices
            </LinkButton>
          </li>
          <li>
            <LinkButton href="#examples" variant="ghost" size="lg">
              Watch the examples
            </LinkButton>
          </li>
        </ul>
      </PageHeader>

      {/* ------------------------------------------------------ examples */}
      <Section tone="night" id="examples" labelledBy="examples-title">
        <div className="grid gap-y-8 lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-6">
            <Label>Examples</Label>
            <Heading id="examples-title" className="mt-3">
              Ads I made for <Lit>my own studio.</Lit>
            </Heading>
          </div>
          <p className="lede self-end lg:col-span-5 lg:col-start-8">
            Not client work: these run for {site.name} itself. I design and animate every ad myself, in code, and
            yours is made the same way.
          </p>
        </div>

        <ExampleFigure ad={horizon} className="mt-stack" />

        <div className="mt-section-tight grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
          {verticals.map((ad) => (
            <ExampleFigure key={ad.slug} ad={ad} className="lg:col-span-4" />
          ))}
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="rounded-card border border-hairline bg-surface p-6 sm:p-7 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <h3 className="text-h4 font-semibold text-fg">What every motion ad gets</h3>
              <ul role="list" className="mt-4 flex flex-col gap-3">
                {adCraft.map((item) => (
                  <li key={item} className="flex gap-3 text-fg">
                    <Check aria-hidden="true" strokeWidth={1.75} className="mt-1 size-4 shrink-0 text-lit" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-small text-fg-muted">
                {horizon.title} is widescreen and {horizon.duration} seconds long. {adTerms.bigger}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-section-tight border-t border-hairline pt-section-tight">
          <h3 className="text-h3 font-semibold text-fg">
            Static ads, <Lit as="span">from the same campaign.</Lit>
          </h3>
          <p className="mt-3 text-fg-muted measure">
            A {lowerFirst(staticSet.name)} is one design like these, sized five ways.
          </p>
          <ul role="list" className="mt-stack grid grid-cols-1 gap-6 min-[30rem]:grid-cols-3">
            {STATICS.map(({ image, alt }) => (
              <li key={alt}>
                <Image
                  src={image}
                  alt={alt}
                  sizes="(min-width: 80rem) 384px, (min-width: 30rem) 31vw, 92vw"
                  quality={80}
                  placeholder="blur"
                  className="h-auto w-full rounded-card shadow-[0_0_0_1px_var(--color-hairline-night)]"
                />
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ----------------------------------------------------------- buy */}
      <Section tone="day" id="buy" labelledBy="buy-title">
        <Label>Prices</Label>
        <Heading id="buy-title" className="mt-3">
          Flat prices. <Lit>{ready ? "Bought right here." : "Paid up front."}</Lit>
        </Heading>
        <p className="lede mt-4">
          Pick one{ready ? ", pay online," : ""} and send me your offer, logo and photos.
          {adTerms.timeline ? ` ${adTerms.timeline}.` : ""}
        </p>
        <div className="mt-stack grid gap-6 lg:grid-cols-2">
          {adOffers.map((offer) => (
            <AdOfferCard key={offer.id} offer={offer} ready={ready} />
          ))}
        </div>
        <div className="mt-8 grid gap-x-8 gap-y-3 border-t border-hairline pt-6 text-small text-fg-muted md:grid-cols-2">
          <p>{adTerms.adSpend}</p>
          <p>
            {adTerms.bigger}{" "}
            <TextLink href="/contact" arrow>
              Start with a free call
            </TextLink>
          </p>
        </div>
      </Section>

      {/* ------------------------------------------------------- process */}
      <ManualSection id="how" label="How it works" title="From checkout to finished ad.">
        <ol role="list" className="border-t border-hairline">
          {STEPS.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-hairline py-6">
              <span aria-hidden="true" className="text-h4 font-semibold tabular-nums text-lit">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-h4 font-semibold text-fg">{step.title}</h3>
                <p className="mt-2 text-fg-muted measure">
                  {step.body}
                  {i === 0 ? (
                    <>
                      {" "}Rather talk first? Call{" "}
                      <TextLink href={`tel:${site.phone.tel}`} className="whitespace-nowrap">
                        {site.phone.display}
                      </TextLink>
                      .
                    </>
                  ) : null}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </ManualSection>

      {/* ----------------------------------------------------- questions */}
      <ManualSection id="questions" last label="Questions" title="Ad questions.">
        <div className="border-t border-hairline">
          {adFaq.map((f) => (
            <Details key={f.q} summary={f.q}>
              <p>{f.a}</p>
            </Details>
          ))}
        </div>
      </ManualSection>

      <CtaBand
        title="A bigger campaign?"
        sub={adTerms.bigger}
        primary={{ href: "/contact", label: "Start with a free call" }}
        secondary={{ href: "/pricing", label: "Website prices" }}
      />
    </>
  );
}
