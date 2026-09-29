import { KIND_LABEL } from "@/content/work";
import { KindGlyph } from "@/components/ui";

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

const KEY = [
  { dashed: false, term: "Solid frame", detail: "Real work: a client’s site or my own product." },
  {
    dashed: true,
    term: "Dashed frame",
    detail: "A concept or a personal project. The business is fictional, or it’s a side project.",
  },
] as const;

/**
 * The /work legend (concept-A §6.1 + concept-C kind glyphs): a boxed,
 * chart-style key. Frame style and glyph both carry the kind, so it reads
 * without colour, in grayscale and in forced-colours mode.
 */
export function WorkLegend() {
  return (
    <div className="max-w-[46rem] rounded-card border border-hairline p-5 sm:p-6">
      <p id="work-key-title" className="label text-fg-subtle">
        How to read this page
      </p>
      <dl aria-labelledby="work-key-title" className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-x-8">
        {KEY.map((k) => (
          <div key={k.term}>
            <dt className="flex items-center gap-3 text-small font-semibold text-fg">
              <FrameSwatch dashed={k.dashed} />
              {k.term}
            </dt>
            <dd className="mt-1.5 text-small text-fg-muted">{k.detail}</dd>
          </div>
        ))}
      </dl>
      <ul
        role="list"
        aria-label="Kinds of work"
        className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-hairline pt-4 text-small text-fg-muted"
      >
        <li className="inline-flex items-center gap-2">
          <KindGlyph kind="client" /> {KIND_LABEL.client}
        </li>
        <li className="inline-flex items-center gap-2">
          <KindGlyph kind="product" /> {KIND_LABEL.product}
        </li>
        <li className="inline-flex items-center gap-2">
          <KindGlyph kind="concept" /> Concept or personal project
        </li>
      </ul>
    </div>
  );
}
