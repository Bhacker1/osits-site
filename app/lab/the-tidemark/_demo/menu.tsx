"use client";

import { cx } from "@/components/ui/cx";
import { DISHES, type Dish } from "./tokens";
import { DISPLAY, Eyebrow, LABEL, Rise, SECTION, WRAP, useDemo } from "./shared";

/**
 * The menu as real text (not a PDF): searchable, readable by screen readers,
 * and quick on a phone. Dish names are h4s under the section's h3.
 */
export function Menu() {
  const { idFor } = useDemo();
  return (
    <section
      data-tm-section="menu"
      id={idFor("menu")}
      tabIndex={-1}
      aria-labelledby={idFor("menu-title")}
      className={cx(SECTION, "border-y border-(--tm-line) bg-(--tm-bg-soft)")}
    >
      <div className={cx(WRAP, "grid gap-12 @3xl:grid-cols-12 @3xl:gap-16")}>
        <Rise className="@3xl:col-span-5">
          <Eyebrow>Tonight’s menu</Eyebrow>
          <h3
            id={idFor("menu-title")}
            className={cx(DISPLAY, "mt-4 text-[clamp(2.25rem,4.4cqi,3.75rem)] leading-[1.02] text-(--tm-ink)")}
          >
            Pulled from the dock this morning.
          </h3>
          <p className="mt-5 max-w-[28rem] text-[1rem] leading-[1.7] text-(--tm-ink-sub)">
            The menu changes daily. These are the dishes the kitchen is proudest of tonight. Tell your server about
            any allergies.
          </p>
        </Rise>

        <ul className="@3xl:col-span-7">
          {DISHES.map((dish, i) => (
            <DishRow key={dish.name} dish={dish} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function DishRow({ dish, index }: { dish: Dish; index: number }) {
  return (
    <li className="group border-t border-(--tm-line) py-6 first:border-t-0 first:pt-0 last:pb-0">
      <Rise delay={index * 0.04} className="grid grid-cols-[1fr_auto] items-baseline gap-6">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h4
              className={cx(
                DISPLAY,
                "text-[1.625rem] leading-tight text-(--tm-ink) transition-colors group-hover:text-(--tm-navy)",
              )}
            >
              {dish.name}
            </h4>
            {dish.badge ? (
              <span className={cx(LABEL, dish.badge === "Signature" ? "text-(--tm-navy)" : "text-(--tm-rust)")}>
                {dish.badge}
              </span>
            ) : null}
          </div>
          <p className="mt-1.5 max-w-prose text-[0.9375rem] leading-[1.6] text-(--tm-ink-sub)">{dish.desc}</p>
        </div>
        <p className={cx(DISPLAY, "text-[1.625rem] leading-none text-(--tm-ink) tabular-nums")}>
          {dish.price === null ? (
            <>
              <span aria-hidden="true">MP</span>
              <span className="sr-only">Market price</span>
            </>
          ) : (
            `$${dish.price}`
          )}
        </p>
      </Rise>
    </li>
  );
}
