import Link from "next/link";
import type { ReactNode } from "react";
import whwHome from "@/app/_media/work/whole-health-wellness/home-desktop.jpg";
import whwHomePhone from "@/app/_media/work/whole-health-wellness/home-mobile.jpg";
import whwServices from "@/app/_media/work/whole-health-wellness/services-desktop.jpg";
import { LanthornPoster } from "@/app/(site)/lab/the-lanthorn/_poster/Poster";
import { BrinewoodPoster } from "@/app/(site)/lab/brinewood/_poster/Poster";
import { KIND_LABEL, visibleWork, type WorkItem } from "@/content/work";
import {
  BrowserBar,
  DashedFrame,
  Eyebrow,
  Heading,
  KindGlyph,
  Lede,
  LinkButton,
  Section,
  Tag,
  cx,
  formatCaptured,
} from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import { ScreenshotFigure } from "@/components/ui/Screenshot";

/** Her live site was captured on this day (the same captures as app/work/_components/shots.ts). */
const CAPTURED_ON = "2026-12-09";

const lower = (s: string) => s.toLowerCase();

/**
 * The stretched link's name: its visible title plus the visible cue
 * ("Whole Health Wellness: Read the case study"), so "click Read the case
 * study" works with voice control (WCAG 2.5.3). The cue itself stays
 * aria-hidden, so it isn't read twice.
 */
const cardLinkName = (title: string, cue: string) => (/[.!?]$/.test(title) ? `${title} ${cue}` : `${title}: ${cue}`);

/* ------------------------------------------------------------ pieces */

/** Tag, stretched title link, summary, meta row and a visual cue. */
function CardText({ item, tag, cue }: { item: WorkItem; tag?: string; cue: string }) {
  // The meta row skips anything the tag already says ("Concept", "Personal project").
  const said = lower(tag ?? KIND_LABEL[item.kind]);
  const meta = item.meta.filter((m) => !said.includes(lower(m)));
  return (
    <>
      <Tag kind={item.kind}>{tag}</Tag>
      <h3 className="mt-4 text-h3 font-semibold text-fg">
        <Link href={item.href} className="hm-card-link" aria-label={cardLinkName(item.title, cue)}>
          {item.title}
        </Link>
      </h3>
      <p className="mt-3 max-w-[34em] text-fg-muted">{item.summary}</p>
      {meta.length > 0 ? <p className="label mt-4 text-fg-subtle">{meta.join(" · ")}</p> : null}
      <p aria-hidden="true" className="hm-cue mt-5">
        {cue}
        <ArrowRight strokeWidth={1.75} />
      </p>
    </>
  );
}

/** The homepage with the services page over its corner, captioned right under the pair. */
function WhwMedia({ item }: { item: WorkItem }) {
  const url = item.externalUrl ?? "";
  return (
    <figure className="screenshot" data-reveal="media">
      {/* Phones: her home page at a true phone layout, so it's readable at
          this size (a 2880px desktop capture shrunk to ~360px isn't). Both
          images are lazy, so only the one that's displayed downloads. */}
      <ScreenshotFigure
        image={whwHomePhone}
        alt="Whole Health Wellness homepage on a phone: the headline “Hi, I’m Jennifer Higgins.” above a short introduction and a button to book a free consultation."
        sizes="calc(100vw - 32px)"
        url={url}
        aspect="390 / 560"
        className="sm:hidden"
      />
      <div className="hm-whw-media max-sm:hidden">
        <ScreenshotFigure
          image={whwHome}
          alt="Whole Health Wellness homepage on desktop: the headline “Hi, I’m Jennifer Higgins.” beside her portrait among green leaves, with a button to book a free consultation."
          sizes="(min-width: 1280px) 790px, (min-width: 1024px) 62vw, calc(100vw - 48px)"
          url={url}
          aspect="16/9"
          peek
        />
        <ScreenshotFigure
          image={whwServices}
          alt="The Whole Health Wellness services page: the headline “Care built around the whole you.” above a card for integrative mental health counseling."
          sizes="(min-width: 1280px) 330px, 42vw"
          url={`${url.replace(/\/$/, "")}/services`}
          quality={70}
          className="hm-whw-inset"
        />
      </div>
      <figcaption>
        From the live site.{" "}
        <span className="screenshot-captured">
          Captured <time dateTime={CAPTURED_ON}>{formatCaptured(CAPTURED_ON)}</time>
        </span>
      </figcaption>
    </figure>
  );
}

/** A concept: dashed frame, "Concept · fictional" bar, and a still of its live demo. */
function ConceptMedia({ poster }: { poster: ReactNode }) {
  return (
    <div className="relative" data-reveal="media">
      <DashedFrame radius="card" innerClassName="bg-surface-raised">
        <BrowserBar concept />
        {poster}
      </DashedFrame>
    </div>
  );
}

/* ------------------------------------------------------------- cards */

/** The lead piece: media beside its text, in one glass panel. */
function FeatureCard({ media, children, className }: { media: ReactNode; children: ReactNode; className?: string }) {
  return (
    <article
      data-card=""
      data-peek-host=""
      className={cx("hm-card hm-feature panel grid gap-y-8 lg:grid-cols-12 lg:items-center lg:gap-x-12", className)}
    >
      <div className="lg:col-span-8">{media}</div>
      <div className="lg:col-span-4">{children}</div>
    </article>
  );
}

function StackCard({ media, children, className }: { media: ReactNode; children: ReactNode; className?: string }) {
  return (
    <article data-card="" data-peek-host="" className={cx("hm-card hm-stack panel", className)}>
      {media}
      <div className="mt-7">{children}</div>
    </article>
  );
}

/* ------------------------------------------------------------ section */

/**
 * Work (abyss). Every card says what it is: solid frame = real work, dashed
 * = concept. When the client's consent is not granted, visibleWork() drops
 * the client card and the Lanthorn leads instead.
 */
export function WorkSection() {
  const items = visibleWork().filter((w) => w.showOnHome);
  const whw = items.find((w) => w.kind === "client");
  const lanthorn = items.find((w) => w.slug === "the-lanthorn");
  const brinewood = items.find((w) => w.slug === "brinewood");

  const lede = whw
    ? "A client’s site, and two working concepts for businesses I made up. Every piece says exactly what it is."
    : "Two working concepts for businesses I made up. Every piece says exactly what it is.";

  const lanthornMedia = <ConceptMedia poster={<LanthornPoster />} />;
  const lanthornText = lanthorn ? (
    <CardText item={lanthorn} tag="Concept · fictional inn" cue="Try the demo" />
  ) : null;
  const brinewoodCard = brinewood ? (
    <StackCard media={<ConceptMedia poster={<BrinewoodPoster />} />}>
      <CardText item={brinewood} tag="Concept · fictional store" cue="Try the demo" />
    </StackCard>
  ) : null;

  return (
    <Section tone="abyss" id="work" labelledBy="work-title">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="max-w-[40rem]">
          <Eyebrow>Work</Eyebrow>
          <Heading id="work-title" className="mt-4">
            Real work, labeled honestly.
          </Heading>
          <Lede className="mt-5">{lede}</Lede>
        </div>
        <LinkButton href="/work" variant="ghost" arrow>
          All work
        </LinkButton>
      </div>

      <div className="mt-stack grid gap-5 md:grid-cols-2 lg:gap-6">
        {whw ? (
          <>
            <FeatureCard className="md:col-span-2" media={<WhwMedia item={whw} />}>
              <CardText item={whw} cue="Read the case study" />
            </FeatureCard>
            {lanthorn ? <StackCard media={lanthornMedia}>{lanthornText}</StackCard> : null}
            {brinewoodCard}
          </>
        ) : (
          <>
            {lanthorn ? (
              <FeatureCard className="md:col-span-2" media={lanthornMedia}>
                {lanthornText}
              </FeatureCard>
            ) : null}
            {brinewoodCard}
          </>
        )}
      </div>

      {lanthorn && brinewood ? (
        <p className="hm-note mt-8">
          <KindGlyph kind="concept" className="mt-[0.4em] shrink-0 text-lit" />
          <span>
            Both concepts are working sites you can use: walk through the inn in 3D and book a room, or build a
            paddleboard and check out. Your free mockup is something else: your own homepage, shown before you sign
            anything.
          </span>
        </p>
      ) : null}
    </Section>
  );
}
