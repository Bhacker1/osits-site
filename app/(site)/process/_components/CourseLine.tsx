import { steps } from "@/content/process";
import "./course.css";

/**
 * The five steps as a numbered course (the home page's "How it works", in
 * full): each step is a panel with its title and what happens, then what you
 * get from it and what I need from you. From 640px the numbers sit on a rail
 * with a still line running through them; on a phone each number sits inside
 * its panel. Server Component, no motion. The visible number is decorative:
 * the <ol> already numbers the steps for assistive tech.
 */
export function CourseLine() {
  return (
    // role="list": Safari drops list semantics when list-style is none.
    <ol className="pc-course" role="list">
      {steps.map((step) => (
        <li key={step.n} className="pc-step">
          <p className="pc-num" aria-hidden="true">
            {step.n}
          </p>
          <div className="pc-card panel">
            <div>
              <h3 id={`step-${step.n}-title`} className="pc-title text-h3 font-semibold text-fg">
                {step.title}
              </h3>
              <p className="mt-3 text-fg-muted measure">{step.body}</p>
            </div>
            <dl className="pc-give">
              <div>
                <dt className="label text-fg-subtle">What you get</dt>
                <dd className="mt-1.5 text-fg">{step.youGet}</dd>
              </div>
              <div>
                <dt className="label text-fg-subtle">What I need from you</dt>
                <dd className="mt-1.5 text-fg">{step.iNeed}</dd>
              </div>
            </dl>
          </div>
        </li>
      ))}
    </ol>
  );
}
