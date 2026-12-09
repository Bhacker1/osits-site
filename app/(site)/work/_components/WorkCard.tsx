import Link from "next/link";
import type { ReactNode } from "react";
import { KIND_LABEL, leadforge, type WorkItem } from "@/content/work";
import { BeaconDot, Tag, cx } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import styles from "./work.module.css";

export type CardLayout = "stack" | "feature" | "feature-reverse";

/** Card copy that isn't a fact: the cue under each card (concept-A §5.2). */
export const WORK_CUE: Record<string, string> = {
  "whole-health-wellness": "Read the case study",
  leadforge: "How it’s built",
  "the-lanthorn": "Try the demo",
  brinewood: "Try the demo",
};

/** What each concept is, on its tag. */
export const CONCEPT_TAG: Record<string, string> = {
  "the-lanthorn": "Concept · fictional inn",
  brinewood: "Concept · fictional store",
};

/** The status line beside a pre-launch product's tag. */
export function workStatus(item: WorkItem): string | undefined {
  return item.status === "pre-launch" && item.slug === "leadforge" ? leadforge.status : undefined;
}

const lower = (s: string) => s.toLowerCase();

/**
 * The stretched link's name: its visible title plus the visible cue
 * ("Whole Health Wellness: Read the case study"), so "click Read the case
 * study" works with voice control (WCAG 2.5.3). The cue itself stays
 * aria-hidden, so it isn't read twice.
 */
const cardLinkName = (title: string, cue: string) => (/[.!?]$/.test(title) ? `${title} ${cue}` : `${title}: ${cue}`);

/** The meta row without anything the tag or the status line already says ("Concept", "Pre-launch"). */
function metaFor(item: WorkItem, tag: string | undefined, status: string | undefined): string[] {
  const said = [tag ?? KIND_LABEL[item.kind], status ?? ""].map(lower);
  return item.meta.filter((m) => !said.some((s) => s.includes(lower(m))));
}

function TitleLink({ item, cue }: { item: WorkItem; cue: string }) {
  return (
    <Link href={item.href} className={styles.link} aria-label={cardLinkName(item.title, cue)}>
      {item.title}
    </Link>
  );
}

function Cue({ cue, className }: { cue: string; className?: string }) {
  return (
    <p aria-hidden="true" className={cx(styles.cue, className)}>
      {cue}
      <ArrowRight strokeWidth={1.75} />
    </p>
  );
}

/**
 * A work panel, in the anatomy of the home page's work section: framed
 * media, the kind tag, the title, summary, meta row and a cue. The title is
 * a stretched link, so the whole panel is one tab stop and clickable
 * anywhere. `data-card` gives the hover lift and border; `data-peek-host`
 * lets a `peek` screenshot inside pan on hover.
 *
 * The frame around the media says what the piece is (solid = real work,
 * dashed = concept); the panel itself is the same for every kind.
 *
 * `feature` puts media and text side by side from lg up (media 8 of 12
 * columns); `feature-reverse` puts the text first.
 */
export function WorkCard({
  item,
  media,
  cue,
  layout = "stack",
  tag,
  status,
}: {
  item: WorkItem;
  /** A ScreenshotFigure / WorkShot. Its frame says real vs concept. */
  media?: ReactNode;
  /** The visual cue under the text, e.g. "Read the case study". */
  cue: string;
  layout?: CardLayout;
  /** Tag text override, e.g. "Concept · fictional inn". */
  tag?: string;
  /** A status line next to the tag (shown with an unlit beacon ring). */
  status?: string;
}) {
  const feature = layout !== "stack" && media != null;
  const reverse = feature && layout === "feature-reverse";
  const meta = metaFor(item, tag, status);

  return (
    <article
      data-card=""
      data-peek-host=""
      data-reverse={reverse || undefined}
      className={cx(
        "panel",
        styles.card,
        feature ? cx(styles.feature, "grid gap-y-8 lg:grid-cols-12 lg:items-center lg:gap-x-12") : styles.stack,
      )}
    >
      {media != null ? (
        <div className={cx(feature && "lg:col-span-8", reverse && "lg:col-start-5 lg:row-start-1")}>{media}</div>
      ) : null}

      <div
        className={cx(
          !feature && media != null && "mt-7",
          feature && "lg:col-span-4",
          reverse && "lg:col-start-1 lg:row-start-1",
        )}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Tag kind={item.kind}>{tag}</Tag>
          {status ? (
            <p className="inline-flex items-center gap-2 text-small text-fg-muted">
              <BeaconDot state="paused" />
              {status}
            </p>
          ) : null}
        </div>
        <h3 className="mt-4 text-h3 font-semibold text-fg">
          <TitleLink item={item} cue={cue} />
        </h3>
        <p className="mt-3 max-w-[34em] text-fg-muted">{item.summary}</p>
        {meta.length > 0 ? <p className="label mt-4 text-fg-subtle">{meta.join(" · ")}</p> : null}
        <Cue cue={cue} className="mt-5" />
      </div>
    </article>
  );
}

/**
 * A small text-only work panel for "More work" rows: tag, title, meta row
 * and cue, with the same stretched title link.
 */
export function CompactWorkCard({ item, cue, tag }: { item: WorkItem; cue: string; tag?: string }) {
  const meta = metaFor(item, tag, undefined);
  return (
    <article data-card="" className={cx("panel panel-flat flex h-full flex-col items-start", styles.card, styles.compact)}>
      <Tag kind={item.kind}>{tag}</Tag>
      <h3 className="mt-4 text-h4 font-semibold text-fg">
        <TitleLink item={item} cue={cue} />
      </h3>
      {meta.length > 0 ? <p className="label mt-2.5 text-fg-subtle">{meta.join(" · ")}</p> : null}
      <Cue cue={cue} className="mt-auto pt-5" />
    </article>
  );
}
