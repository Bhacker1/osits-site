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
import s from "@/components/ads/ads.module.css";
import { Check, Megaphone, Phone } from "@/components/ui/icons";
import { SectionNav } from "@/components/ui/SectionNav";
import {
  CtaBand,
  Details,
  Eyebrow,
  Heading,
  JsonLd,
  Lede,
  LinkButton,
  Lit,
  ManualSection,
  PageHeader,
  Section,
  TextLink,
  cx,
  listNumber,
} from "@/components/ui";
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

function ExampleFigure({ ad, className, playerClassName }: { ad: AdExample; className?: string; playerClassName?: string }) {
  return (
    <figure className={cx("min-w-0", className)}>
      <AdVideo
        src={ad.src}
        poster={ad.poster}
        width={ad.width}
        height={ad.height}
        title={ad.title}
        sound={ad.sound}
        className={playerClassName}
      />
      <figcaption className="mt-5">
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
        crumbs={[]}
        crumbName="Ads"
        label="Ads"
        title={
          <>
            Your business, <Lit size="display">in motion.</Lit>
          </>
        }
        lede={`Motion ads with music made for them, and static ads in five sizes, made for your business the way I make my own. From ${lowest.priceLabel}, flat${ready ? ", bought right here" : ""}.`}
      >
        <ul role="list" className="flex flex-wrap gap-3">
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
      <SectionNav
        items={[
          { id: "examples", label: "Examples" },
          { id: "buy", label: "Prices" },
          { id: "how", label: "How it works" },
          { id: "questions", label: "Questions" },
        ]}
      />

      {/* ------------------------------------------------------ examples */}
      <Section tone="night" id="examples" labelledBy="examples-title">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="max-w-[44rem]">
            <Eyebrow>Examples</Eyebrow>
            <Heading id="examples-title" className="mt-4">
              Ads I made for <Lit>my own studio.</Lit>
            </Heading>
            <Lede className="mt-5">
              Not client work: these run for {site.name} itself. I design and animate every ad myself, in code, and
              yours is made the same way.
            </Lede>
          </div>
          <LinkButton href="#buy" variant="ghost" arrow>
            See the two offers
          </LinkButton>
        </div>

        {/* Row 1: the widescreen ad beside what every motion ad gets.
            Row 2: the two verticals beside the way to buy one. */}
        <div className="mt-stack grid gap-x-6 gap-y-10 lg:grid-cols-12">
          <ExampleFigure ad={horizon} className="lg:col-span-8" />
          <div className="panel p-6 sm:p-8 lg:col-span-4 lg:self-start">
            <h3 className="text-h4 font-semibold text-fg">What every motion ad gets</h3>
            <ul role="list" className="mt-4 flex flex-col gap-3">
              {adCraft.map((item) => (
                <li key={item} className="flex gap-3 text-fg">
                  <Check aria-hidden="true" strokeWidth={2} className="mt-1 size-4 shrink-0 text-lit" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-hairline pt-4 text-small text-fg-muted">
              {horizon.title} is widescreen and {horizon.duration} seconds long. {adTerms.bigger}
            </p>
          </div>
        </div>

        <div className="mt-section-tight grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
          {verticals.map((ad) => (
            <ExampleFigure
              key={ad.slug}
              ad={ad}
              className="lg:col-span-4"
              playerClassName="max-sm:mx-auto max-sm:max-w-[20rem]"
            />
          ))}
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="panel panel-lit p-6 sm:p-8 lg:sticky lg:top-(--sticky-top)">
              <p className="label text-fg-muted">Want one like these?</p>
              <h3 className="mt-3 text-h3 font-semibold text-fg">
                {motion.name}, <span className="tabular-nums text-lit">{motion.priceLabel}</span>
              </h3>
              <p className="mt-3 text-fg-muted">{motion.forWhom}</p>
              <LinkButton href={`#${motion.id}`} variant="ghost" arrow className="mt-6">
                See what&rsquo;s included
              </LinkButton>
            </div>
          </div>
        </div>

        <div className="mt-section-tight border-t border-hairline pt-section-tight">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
            <div className="max-w-[40rem]">
              <h3 className="text-h3 font-semibold text-fg">Static ads, from the same campaign.</h3>
              <p className="mt-3 text-fg-muted">
                A {lowerFirst(staticSet.name)} is one design like these, sized five ways:{" "}
                <span className="font-semibold text-fg tabular-nums">{staticSet.priceLabel}</span>.
              </p>
            </div>
            <TextLink href={`#${staticSet.id}`} arrow>
              See the {lowerFirst(staticSet.name)}
            </TextLink>
          </div>
          {/* Below 30rem a sideways row (focusable, so a keyboard can scroll
              it); from 30rem three across. */}
          <div
            role="region"
            aria-label="Static ad examples"
            tabIndex={0}
            className="-mx-(--gutter) mt-8 scroll-px-(--gutter) overflow-x-auto px-(--gutter) pb-2 [scrollbar-width:none] min-[30rem]:mx-0 min-[30rem]:overflow-visible min-[30rem]:px-0 min-[30rem]:pb-0"
          >
            <ul role="list" className="flex snap-x snap-mandatory gap-4 min-[30rem]:grid min-[30rem]:grid-cols-3 min-[30rem]:gap-6">
              {STATICS.map(({ image, alt }) => (
                <li key={alt} className="w-[78%] shrink-0 snap-start min-[30rem]:w-auto">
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
        </div>
      </Section>

      {/* ----------------------------------------------------------- buy */}
      <Section tone="day" id="buy" labelledBy="buy-title">
        <div className="max-w-[44rem]">
          <Eyebrow>Prices</Eyebrow>
          <Heading id="buy-title" className="mt-4">
            {ready ? "Flat prices, bought right here." : "Flat prices, paid up front."}
          </Heading>
          <Lede className="mt-5">
            Pick one{ready ? ", pay online," : ""} and send me your offer, logo and photos.
            {adTerms.timeline ? ` ${adTerms.timeline}.` : ""}
          </Lede>
        </div>
        <div className="mt-stack grid gap-6 md:grid-cols-2">
          {adOffers.map((offer) => (
            <AdOfferCard key={offer.id} offer={offer} ready={ready} />
          ))}
        </div>
        <ul role="list" className="mt-6 grid gap-5 md:grid-cols-2">
          <li className="panel panel-flat flex items-start gap-4 p-5 sm:p-6">
            <span className="icon-tile">
              <Megaphone aria-hidden="true" strokeWidth={1.75} />
            </span>
            <p className="self-center text-small text-fg-muted">{adTerms.adSpend}</p>
          </li>
          <li className="panel panel-flat flex items-start gap-4 p-5 sm:p-6">
            <span className="icon-tile">
              <Phone aria-hidden="true" strokeWidth={1.75} />
            </span>
            <p className="self-center text-small text-fg-muted">
              {adTerms.bigger}{" "}
              <TextLink href="/contact" arrow>
                Start with a free call
              </TextLink>
            </p>
          </li>
        </ul>
      </Section>

      {/* ------------------------------------------------------- process */}
      <ManualSection id="how" layout="stack" label="How it works" title="From checkout to finished ad.">
        <ol role="list" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="panel p-6 sm:p-7">
              <span aria-hidden="true" className={s.stepNum}>
                {listNumber(i)}
              </span>
              <h3 className="mt-5 text-h4 font-semibold text-fg">{step.title}</h3>
              <p className="mt-2 text-fg-muted">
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
            </li>
          ))}
        </ol>
      </ManualSection>

      {/* ----------------------------------------------------- questions */}
      <ManualSection id="questions" last label="Questions" title="Ad questions.">
        <div className="border-t border-hairline">
          {adFaq.map((f) => (
            <Details key={f.q} summary={f.q} name="ad-faq">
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
