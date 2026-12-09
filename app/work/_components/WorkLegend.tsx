import { Tag, cx } from "@/components/ui";
import styles from "./work.module.css";

/** A 32×20 frame swatch: solid = real, dashed = concept or personal. */
function FrameSwatch({ dashed = false }: { dashed?: boolean }) {
  return (
    <svg viewBox="0 0 32 20" width="32" height="20" aria-hidden="true" focusable="false" className="shrink-0 text-fg-muted">
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="19"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray={dashed ? "4 3" : undefined}
      />
    </svg>
  );
}

const FRAMES = [
  { dashed: false, term: "Solid frame", detail: "Real work: a client’s site or my own product." },
  {
    dashed: true,
    term: "Dashed frame",
    detail: "A concept or a personal project. The business is fictional, or it’s a side project.",
  },
] as const;

/**
 * The /work legend (concept-A §6.1 + concept-C kind glyphs): a compact,
 * chart-style key in a flat glass panel. Two frame swatches, then the four
 * tags exactly as they appear on the cards. Frame style and glyph both carry
 * the kind, so it reads without colour, in grayscale and in forced-colours
 * mode.
 */
export function WorkLegend() {
  return (
    <div className={cx("panel panel-flat max-w-[56rem]", styles.legend)}>
      <p id="work-key-title" className="label text-fg-subtle">
        How to read this page
      </p>
      <dl aria-labelledby="work-key-title" className={cx(styles.legendKey, "mt-4 text-small")}>
        {FRAMES.map((k) => (
          <div key={k.term} className="contents">
            <dt className="font-semibold text-fg">
              <FrameSwatch dashed={k.dashed} />
              {k.term}
            </dt>
            <dd className="text-fg-muted">{k.detail}</dd>
          </div>
        ))}
        <div className="contents">
          <dt className="font-semibold text-fg">Tags</dt>
          <dd>
            <ul role="list" aria-label="Kinds of work" className="flex flex-wrap gap-2">
              <li>
                <Tag kind="client" />
              </li>
              <li>
                <Tag kind="product" />
              </li>
              <li>
                <Tag kind="concept" />
              </li>
              <li>
                <Tag kind="personal" />
              </li>
            </ul>
          </dd>
        </div>
      </dl>
    </div>
  );
}
