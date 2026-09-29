import Link from "next/link";
import type { ReactNode } from "react";
import { KIND_LABEL, type WorkItem } from "@/content/work";
import { BeaconDot, Frame, Tag, cx } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import styles from "./work.module.css";

export type CardLayout = "stack" | "feature" | "feature-reverse";

const lower = (s: string) => s.toLowerCase();

/**
 * A work card (concept-A §5.2 anatomy): framed media, kind tag, title,
 * summary, meta row and a cue. The title is a stretched link, so the card is
 * one tab stop and clickable anywhere. The cue is drawn aria-hidden inside
 * that clickable area, so the link's name carries it too ("Whole Health
 * Wellness: Read the case study"): voice-control users can say either. `data-card` gives the 2px lift and
 * frame brightening from globals.css; `data-peek-host` lets a `peek`
 * screenshot inside pan on hover. The top edge lights once on hover/focus.
 *
 * `feature` puts media and text side by side from lg up (media 8 of 12
 * columns); `feature-reverse` mirrors it.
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
  /** A ScreenshotFigure (or composed figure). Its frame says real vs concept. */
  media?: ReactNode;
  /** The visual cue under the text, e.g. "Read the case study". */
  cue: string;
  layout?: CardLayout;
  /** Tag text override, e.g. "Concept · fictional restaurant". */
  tag?: string;
  /** A status line next to the tag (shown with an unlit beacon ring). */
  status?: string;
}) {
  const feature = layout !== "stack" && media != null;
  const reverse = layout === "feature-reverse";
  const tagText = tag ?? KIND_LABEL[item.kind];
  // The meta row skips anything the tag or the status line already says.
  const said = [tagText, status ?? ""].map(lower);
  const meta = item.meta.filter((m) => !said.some((s) => s.includes(lower(m))));

  return (
    <article
      data-card=""
      data-peek-host=""
      className={cx(styles.card, feature && "grid gap-y-6 lg:grid-cols-12 lg:gap-x-10")}
    >
      {media != null ? (
        <div
          className={cx(
            "relative",
            feature && "lg:col-span-8",
            feature && reverse && "lg:col-start-5 lg:row-start-1",
          )}
        >
          <span className={styles.light} aria-hidden="true" />
          {media}
        </div>
      ) : null}

      <div
        className={cx(
          !feature && media != null && "mt-6",
          feature && "lg:col-span-4 lg:self-center",
          feature && reverse && "lg:col-start-1 lg:row-start-1",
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
          <Link href={item.href} className={styles.link} aria-label={`${item.title}: ${cue}`}>
            {item.title}
          </Link>
        </h3>
        <p className="mt-3 max-w-[34em] text-fg-muted">{item.summary}</p>
        {meta.length > 0 ? <p className="label mt-4 text-fg-subtle">{meta.join(" · ")}</p> : null}
        <p aria-hidden="true" className={cx(styles.cue, "mt-5")}>
          {cue}
          <ArrowRight strokeWidth={1.75} />
        </p>
      </div>
    </article>
  );
}

/**
 * A text-only card (no screenshot), solid frame: e.g. "Sometimes I build
 * first." on the How I pitch shelf. Same single-tab-stop stretched link.
 */
export function TextCard({
  title,
  body,
  href,
  cue,
}: {
  title: string;
  body: ReactNode;
  href: string;
  cue: string;
}) {
  return (
    <article data-card="" className={styles.card}>
      <span className={styles.light} aria-hidden="true" />
      {/* `static` so the stretched link covers the article and its focus ring
          is not clipped by the frame's overflow. */}
      <Frame className="static bg-surface p-6 sm:p-8 lg:p-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <div className="lg:col-span-8">
            <h3 className="text-h3 font-semibold text-fg">
              {/* A #fragment (e.g. /process#build-first) is a plain <a>: next/link
                  would cancel the browser's jump and leave focus behind (README rule 10). */}
              {href.includes("#") ? (
                <a href={href} className={styles.link} aria-label={`${title}: ${cue}`}>
                  {title}
                </a>
              ) : (
                <Link href={href} className={styles.link} aria-label={`${title}: ${cue}`}>
                  {title}
                </Link>
              )}
            </h3>
            <p className="mt-4 text-body-l text-fg-muted measure">{body}</p>
          </div>
          <p aria-hidden="true" className={cx(styles.cue, "lg:col-span-4 lg:justify-self-end")}>
            {cue}
            <ArrowRight strokeWidth={1.75} />
          </p>
        </div>
      </Frame>
    </article>
  );
}
