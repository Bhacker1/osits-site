"use client";

import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { cx } from "@/components/ui/cx";
import { ArrowLeft, Check, ChevronRight, Minus, Plus } from "@/components/ui/icons";
import { EASE, PARTY, RESTAURANT, TIMES } from "./tokens";
import { buildWeek, type DayOption } from "./time";
import { DISPLAY, Eyebrow, LABEL, Rise, SECTION, WRAP, useDemo } from "./shared";

const FOCUS_RING =
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--tm-navy) has-[:focus-visible]:outline-solid";

/**
 * Forced colours (Windows contrast themes) drop backgrounds and box-shadows,
 * which is all these chips used for their edges and the selected state. So
 * there the chips draw with system colours: a CanvasText border, the
 * selected one in Highlight / HighlightText (like a selected option), the
 * focus ring in CanvasText outside it. Text colour: CHIP_FORCED_TEXT, or
 * GrayText for a closed date.
 */
const CHIP_FORCED =
  "forced-colors:forced-color-adjust-none forced-colors:border forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:shadow-none forced-colors:has-[:checked]:bg-[Highlight] forced-colors:has-[:checked]:text-[HighlightText] forced-colors:has-[:focus-visible]:outline-[CanvasText]";
const CHIP_FORCED_TEXT = "forced-colors:text-[CanvasText]";

/** The stepper's own limit styling: aria-disabled keeps the button focusable. */
const STEPPER =
  "grid size-11 shrink-0 place-items-center rounded-full text-(--tm-ink) shadow-[inset_0_0_0_1px_var(--tm-edge)] transition-colors hover:bg-(--tm-ink)/5 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent forced-colors:border forced-colors:border-[ButtonText]";

const STATUS_TEXT: Record<DayOption["status"], string> = {
  open: "",
  closed: "closed",
  full: "fully booked",
};

/**
 * A three-step reservation picker (date, time, party size) with a
 * confirmation. Native radio groups, so arrow keys and screen readers work
 * without extra code. It is not connected to anything: the confirmation says
 * so.
 */
export function Reservations() {
  const { idFor } = useDemo();
  // Client-only (ssr: false), so "today" is read once on mount.
  const [week] = useState(buildWeek);
  const [day, setDay] = useState(() => Math.max(0, week.findIndex((d) => d.status === "open")));
  const [time, setTime] = useState<(typeof TIMES)[number]>("7:00");
  const [party, setParty] = useState(2);
  const [confirmed, setConfirmed] = useState(false);
  // Where focus should land once the next panel has mounted.
  const focusNext = useRef<"done" | "picker" | null>(null);

  const selected = week[day] ?? week[0]!;
  const months = Array.from(new Set(week.map((d) => d.month))).join(" – ");
  const summary = `${selected.weekdayLong}, ${selected.month} ${selected.date} · ${time} pm · ${party} ${party === 1 ? "guest" : "guests"}`;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    focusNext.current = "done";
    setConfirmed(true);
  }

  return (
    <section
      data-tm-section="reserve"
      id={idFor("reserve")}
      tabIndex={-1}
      aria-labelledby={idFor("reserve-title")}
      className={cx(SECTION, "bg-(--tm-bg)")}
    >
      <div className={WRAP}>
        <Rise className="mx-auto max-w-2xl text-center">
          <Eyebrow center>Reservations</Eyebrow>
          <h3
            id={idFor("reserve-title")}
            className={cx(DISPLAY, "mt-4 text-[clamp(2.25rem,4.4cqi,3.75rem)] leading-[1.02] text-(--tm-ink)")}
          >
            A table at {RESTAURANT.name}.
          </h3>
          <p className="mx-auto mt-5 max-w-lg text-[1rem] leading-[1.7] text-(--tm-ink-sub)">
            Book up to six weeks ahead. Walk-ins are welcome at the oyster bar.
          </p>
        </Rise>

        <div className="mt-12 overflow-hidden rounded-2xl bg-(--tm-surface) shadow-[inset_0_0_0_1px_var(--tm-line),0_24px_60px_-30px_rgb(21_17_13/0.22)] @3xl:mt-14">
          <AnimatePresence mode="wait" initial={false}>
            {!confirmed ? (
              <m.div
                key="picker"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
              >
                <form onSubmit={onSubmit} aria-labelledby={idFor("reserve-title")}>
                  <div className="grid gap-px bg-(--tm-line) @4xl:grid-cols-3">
                    {/* Date */}
                    <fieldset className="min-w-0 bg-(--tm-surface) p-5 @xl:p-8">
                      <legend className={cx("float-left w-full text-(--tm-ink-sub)", LABEL)}>Choose a date</legend>
                      <p className="clear-both pt-1 text-[0.8125rem] text-(--tm-ink-mute)">{months}</p>
                      <div className="mt-4 grid grid-cols-7 gap-1">
                        {week.map((d, i) => {
                          const open = d.status === "open";
                          // The radio's name is the chip's own text, in order: "Wed 23" as shown,
                          // then the month and any status for screen readers only
                          // ("Wed 23 September, closed"). Label in name, and touch screen
                          // readers find the chip's text, not just a 1px input.
                          return (
                            <label
                              key={d.key}
                              className={cx(
                                "relative flex min-h-16 flex-col items-center justify-center rounded-md px-0.5 py-2 text-(--tm-ink)",
                                open
                                  ? cx(
                                      "cursor-pointer transition-colors hover:bg-(--tm-ink)/5 has-[:checked]:bg-(--tm-navy) has-[:checked]:text-(--tm-bg)",
                                      CHIP_FORCED_TEXT,
                                    )
                                  : "cursor-not-allowed opacity-40 forced-colors:text-[GrayText]",
                                FOCUS_RING,
                                CHIP_FORCED,
                              )}
                            >
                              <input
                                type="radio"
                                name={idFor("day")}
                                value={d.key}
                                checked={day === i}
                                disabled={!open}
                                onChange={() => setDay(i)}
                                className="sr-only"
                              />
                              <span className="text-[0.8125rem] leading-none uppercase opacity-80">{d.weekdayShort}</span>
                              <span className={cx(DISPLAY, "mt-1.5 text-[1.375rem] leading-none tabular-nums")}>
                                <span className="sr-only"> </span>
                                {d.date}
                                <span className="sr-only">
                                  {" "}
                                  {d.month}
                                  {open ? "" : `, ${STATUS_TEXT[d.status]}`}
                                </span>
                              </span>
                              {!open ? (
                                <span
                                  aria-hidden="true"
                                  className="absolute top-1/2 left-1/2 h-px w-7 -translate-x-1/2 -translate-y-1/2 -rotate-[22deg] bg-(--tm-ink) forced-colors:bg-[GrayText]"
                                />
                              ) : null}
                            </label>
                          );
                        })}
                      </div>
                      <p className="mt-4 text-[0.8125rem] leading-snug text-(--tm-ink-mute)">
                        Struck-through dates are closed or fully booked.
                      </p>
                    </fieldset>

                    {/* Time */}
                    <fieldset className="min-w-0 bg-(--tm-surface) p-5 @xl:p-8">
                      <legend className={cx("float-left w-full text-(--tm-ink-sub)", LABEL)}>Choose a time</legend>
                      <div className="clear-both grid grid-cols-4 gap-1.5 pt-5">
                        {TIMES.map((t) => (
                          <label
                            key={t}
                            className={cx(
                              "flex min-h-10 cursor-pointer items-center justify-center rounded-md text-[0.9375rem] font-medium text-(--tm-ink) tabular-nums shadow-[inset_0_0_0_1px_var(--tm-edge)] transition-colors hover:bg-(--tm-ink)/5 has-[:checked]:bg-(--tm-navy) has-[:checked]:text-(--tm-bg) has-[:checked]:shadow-none",
                              FOCUS_RING,
                              CHIP_FORCED,
                              CHIP_FORCED_TEXT,
                            )}
                          >
                            <input
                              type="radio"
                              name={idFor("time")}
                              value={t}
                              checked={time === t}
                              onChange={() => setTime(t)}
                              className="sr-only"
                            />
                            <span>
                              {t}
                              <span className="sr-only"> pm</span>
                            </span>
                          </label>
                        ))}
                      </div>
                      <p className="mt-4 text-[0.8125rem] leading-snug text-(--tm-ink-mute)">
                        All times Eastern. {RESTAURANT.hours.lastSeating} pm.
                      </p>
                    </fieldset>

                    {/* Party */}
                    <fieldset className="min-w-0 bg-(--tm-surface) p-5 @xl:p-8">
                      <legend className={cx("float-left w-full text-(--tm-ink-sub)", LABEL)}>Party size</legend>
                      <div className="clear-both flex items-center gap-3 pt-5">
                        {/* aria-disabled, not disabled: a button that disables itself
                            while focused drops focus to the page (A11Y-06). At the
                            limit it stays focusable and does nothing. */}
                        <button
                          type="button"
                          onClick={() => setParty((n) => Math.max(PARTY.min, n - 1))}
                          aria-disabled={party <= PARTY.min || undefined}
                          aria-label="Fewer guests"
                          aria-controls={idFor("party")}
                          className={STEPPER}
                        >
                          <Minus aria-hidden="true" strokeWidth={1.75} className="size-4" />
                        </button>
                        <output
                          id={idFor("party")}
                          aria-live="polite"
                          className="flex min-h-11 flex-1 items-baseline justify-center gap-1.5 rounded-md bg-(--tm-ink)/[0.04] py-2.5"
                        >
                          <span className={cx(DISPLAY, "text-[1.5rem] leading-none text-(--tm-ink) tabular-nums")}>
                            {party}
                          </span>
                          <span className={cx("text-(--tm-ink-mute)", LABEL)}>{party === 1 ? "guest" : "guests"}</span>
                        </output>
                        <button
                          type="button"
                          onClick={() => setParty((n) => Math.min(PARTY.max, n + 1))}
                          aria-disabled={party >= PARTY.max || undefined}
                          aria-label="More guests"
                          aria-controls={idFor("party")}
                          className={STEPPER}
                        >
                          <Plus aria-hidden="true" strokeWidth={1.75} className="size-4" />
                        </button>
                      </div>
                      <p className="mt-4 text-[0.8125rem] leading-snug text-(--tm-ink-mute)">
                        Larger than {PARTY.max}? Call{" "}
                        <a
                          href={`tel:${RESTAURANT.phoneTel}`}
                          className="text-(--tm-ink) underline decoration-(--tm-edge) underline-offset-2"
                        >
                          {RESTAURANT.phoneDisplay}
                        </a>
                        .
                      </p>
                    </fieldset>
                  </div>

                  {/* Summary + confirm */}
                  <div className="flex flex-col items-start gap-5 border-t border-(--tm-line) bg-(--tm-bg-soft) px-5 py-6 @xl:flex-row @xl:items-center @xl:px-8">
                    <div className="min-w-0 flex-1">
                      <p className={cx("text-(--tm-ink-sub)", LABEL)}>Your table</p>
                      <p
                        className={cx(DISPLAY, "mt-1.5 text-[clamp(1.375rem,2.4cqi,2rem)] leading-snug text-(--tm-ink)")}
                      >
                        {summary}
                      </p>
                    </div>
                    <button
                      ref={(el) => {
                        if (el && focusNext.current === "picker") {
                          focusNext.current = null;
                          el.focus();
                        }
                      }}
                      type="submit"
                      className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-(--tm-navy) px-6 text-[0.9375rem] font-medium text-(--tm-bg) shadow-[0_12px_28px_-12px_var(--tm-navy)] transition-colors hover:bg-(--tm-navy-deep) motion-safe:transition-[background-color,translate] motion-safe:hover:-translate-y-px"
                    >
                      Hold this table
                      <ChevronRight aria-hidden="true" strokeWidth={1.75} className="size-4" />
                    </button>
                  </div>
                </form>
              </m.div>
            ) : (
              <m.div
                key="done"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="p-6 @xl:p-12"
              >
                <div className="flex items-start gap-4">
                  <m.span
                    aria-hidden="true"
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 360, damping: 22 }}
                    className="grid size-12 shrink-0 place-items-center rounded-full bg-(--tm-navy) text-(--tm-bg)"
                  >
                    <Check strokeWidth={2.5} className="size-5" />
                  </m.span>
                  <div className="min-w-0">
                    <p className={cx("text-(--tm-navy)", LABEL)}>Held for 15 minutes · sample confirmation</p>
                    <h4
                      tabIndex={-1}
                      ref={(el) => {
                        if (el && focusNext.current === "done") {
                          focusNext.current = null;
                          el.focus();
                        }
                      }}
                      className={cx(DISPLAY, "mt-2 text-[clamp(1.5rem,2.6cqi,2.25rem)] leading-tight text-(--tm-ink) outline-none")}
                    >
                      {summary}
                    </h4>
                    <p className="mt-3 max-w-lg text-[0.9375rem] leading-[1.6] text-(--tm-ink-sub)">
                      On a real restaurant’s site, the next step would take a name and an email, or hand off to the
                      booking system it already uses. This is a concept, so nothing was booked.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    focusNext.current = "picker";
                    setConfirmed(false);
                  }}
                  className="mt-6 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-[0.9375rem] font-medium text-(--tm-ink-sub) transition-colors hover:text-(--tm-ink)"
                >
                  <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-4" />
                  Pick a different time
                </button>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        <p className="mt-5 text-center text-[0.8125rem] leading-snug text-(--tm-ink-mute)">
          Free cancellation up to 24 hours before. Parties of six or more are asked for a card to hold the table.
        </p>
      </div>
    </section>
  );
}
