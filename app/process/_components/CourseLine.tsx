import { steps } from "@/content/process";
import "./course.css";

/**
 * The five steps on a vertical course line (concept-A §3.3 #4). Server
 * Component: the line and waypoints are CSS only (see course.css) and the
 * text is never animated. The visible step number ("01", the site-wide
 * `list-num` style) is decorative because the <ol> already numbers the
 * steps for assistive tech.
 */
export function CourseLine() {
  return (
    // role="list": Safari drops list semantics when list-style is none.
    <ol className="course" role="list">
      {steps.map((step) => (
        <li key={step.n} className="course-step">
          <span className="course-track" aria-hidden="true" />
          <span className="course-lit" aria-hidden="true" />
          <span className="course-waypoint" aria-hidden="true" />

          <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-12">
            <div>
              {/* The site's one list-number style (components/README.md). The
                  2rem row keeps the number centred on the waypoint (--wp-c). */}
              <span className="list-num flex h-8 items-center" aria-hidden="true">
                {step.n}
              </span>
              <h3 id={`step-${step.n}-title`} className="mt-2 text-h3 font-semibold text-fg">
                {step.title}
              </h3>
            </div>

            <div className="mt-4 lg:mt-0 lg:pt-10">
              <p className="text-body-l text-fg measure">{step.body}</p>
              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-card border border-hairline bg-surface p-5">
                  <dt className="label text-fg-muted">What you get</dt>
                  <dd className="mt-2 text-fg">{step.youGet}</dd>
                </div>
                <div className="rounded-card border border-hairline bg-surface p-5">
                  <dt className="label text-fg-muted">What I need from you</dt>
                  <dd className="mt-2 text-fg">{step.iNeed}</dd>
                </div>
              </dl>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
