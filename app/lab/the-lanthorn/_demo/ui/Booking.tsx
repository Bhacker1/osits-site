"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { cx } from "@/components/ui/cx";
import { ArrowLeft, CalendarDays, Check, CircleAlert, Minus, Plus } from "@/components/ui/icons";
import { brand } from "@/content/brand";
import {
  MAX_NIGHTS,
  MONTHS_AHEAD,
  addMonths,
  buildIcs,
  checkStay,
  dayOf,
  daysInMonth,
  isNightFree,
  longDate,
  mediumDate,
  partsOf,
  priceStay,
  referenceFor,
  type Day,
} from "../booking";
import { localDateParts } from "../solar";
import { INN, ROOMS, roomById, usd, type RoomId } from "../tokens";
import { useDemo } from "../state";
import { Calendar } from "./Calendar";
import s from "../lanthorn.module.css";

type Step = "dates" | "details" | "done";
type Field = "name" | "email" | "phone";
type Details = { name: string; email: string; phone: string; arrival: string; requests: string };

const ARRIVALS = ["Before 3 pm (we’ll keep your bags)", "Between 3 and 6 pm", "After 6 pm"];

function validate(d: Details): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  if (!d.name.trim()) errors.name = "Enter your name.";
  const email = d.email.trim();
  if (!email) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Enter an email address like name@example.com.";
  const digits = d.phone.replace(/\D/g, "");
  if (d.phone.trim() && digits.length < 7) errors.phone = "Enter a phone number with at least 7 digits, or leave it blank.";
  return errors;
}

const FIELD_LABEL: Record<Field, string> = { name: "Full name", email: "Email", phone: "Phone" };

/**
 * Booking: a room, guests and dates on a two-month availability calendar,
 * a price summary that follows the inn's rules (weekend rates; two nights
 * minimum over a Friday or Saturday; guests up to what the room sleeps),
 * guest details with accessible validation, and a confirmation that says
 * plainly it is a demo, with a calendar file and a printable summary.
 */
export function Booking() {
  const { room, changeRoom, idFor, now } = useDemo();
  const today = useMemo(() => {
    const { year, month, day } = localDateParts(now);
    return dayOf(year, month, day);
    // "today" is read once per mount; a booking in progress shouldn't shift at midnight
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const minView = useMemo(() => {
    const { y, m } = partsOf(today);
    return { y, m };
  }, [today]);
  const maxView = useMemo(() => addMonths(minView.y, minView.m, MONTHS_AHEAD), [minView]);
  const maxDay = useMemo(() => dayOf(maxView.y, maxView.m, daysInMonth(maxView.y, maxView.m)), [maxView]);

  const [step, setStep] = useState<Step>("dates");
  const [view, setView] = useState(minView);
  const [focusDay, setFocusDay] = useState<Day>(today);
  const [checkIn, setCheckIn] = useState<Day | null>(null);
  const [checkOut, setCheckOut] = useState<Day | null>(null);
  const [guestsWanted, setGuests] = useState(2);
  const [status, setStatus] = useState("");
  const [details, setDetails] = useState<Details>({ name: "", email: "", phone: "", arrival: ARRIVALS[1]!, requests: "" });
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const focusNext = useRef<"details" | "done" | "dates" | "summary" | null>(null);

  const r = roomById(room);
  // A smaller room holds fewer guests: the count follows the room it's for.
  const guests = Math.min(guestsWanted, r.sleeps);
  const stay = checkIn !== null && checkOut !== null ? checkStay(room, checkIn, checkOut) : null;
  const price = checkIn !== null && checkOut !== null && stay?.ok ? priceStay(room, checkIn, checkOut) : null;
  const nights = checkIn !== null && checkOut !== null ? checkOut - checkIn : 0;

  function pick(d: Day) {
    if (checkIn === null || checkOut !== null || d <= checkIn) {
      if (!isNightFree(room, d)) {
        setStatus(`The night of ${mediumDate(d)} is taken in ${r.name}. Choose another check-in date.`);
        return;
      }
      setCheckIn(d);
      setCheckOut(null);
      setStatus(`Check-in ${longDate(d)}. Now choose your check-out date.`);
      return;
    }
    const check = checkStay(room, checkIn, d);
    if (check.ok || check.reason === "minimum") {
      setCheckOut(d);
      setStatus(
        check.ok
          ? `Check-out ${longDate(d)}. ${check.nights} ${check.nights === 1 ? "night" : "nights"}, ${usd(priceStay(room, checkIn, d).total)}.`
          : `Check-out ${longDate(d)}. ${check.message}`,
      );
    } else {
      setStatus(check.message);
    }
  }

  function changeGuests(delta: number) {
    const next = guests + delta;
    if (next < 1) return;
    if (next > r.sleeps) {
      const bigger = ROOMS.filter((x) => x.sleeps > r.sleeps).map((x) => x.name);
      setStatus(`${r.name} sleeps ${r.sleeps}.${bigger.length ? ` ${bigger.join(" and ")} sleeps ${Math.max(...ROOMS.map((x) => x.sleeps))}.` : ""}`);
      return;
    }
    setGuests(next);
  }

  const canContinue = stay?.ok === true;
  const continueHint =
    checkIn === null
      ? "Choose a check-in date on the calendar."
      : checkOut === null
        ? "Now choose a check-out date."
        : stay && !stay.ok
          ? stay.message
          : "";

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(details);
    setSubmitted(true);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => document.getElementById(idFor("errors"))?.focus());
      return;
    }
    setReference(referenceFor(room, checkIn!, checkOut!, details.name));
    focusNext.current = "done";
    setStep("done");
  }

  // Once they've tried to send, errors follow the fields as the guest corrects them.
  const errors: Partial<Record<Field, string>> = submitted ? validate(details) : {};

  function downloadIcs() {
    if (checkIn === null || checkOut === null || !price) return;
    const ics = buildIcs({ room, checkIn, checkOut, guests, name: details.name, reference, total: price.total, now: new Date() });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "the-lanthorn-demo-stay.ics";
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setStatus("Calendar file downloaded: the-lanthorn-demo-stay.ics.");
  }

  function printSummary() {
    if (checkIn === null || checkOut === null || !price) return;
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
    const rows: [string, string][] = [
      ["Reference", `${reference} (demo)`],
      ["Room", r.name],
      ["Check-in", `${longDate(checkIn)}, from ${INN.checkIn}`],
      ["Check-out", `${longDate(checkOut)}, by ${INN.checkOut}`],
      ["Guests", String(guests)],
      ...price.lines.map((l): [string, string] => [`${l.nights} ${l.label} × ${usd(l.rate)}`, usd(l.amount)]),
      ["Room total", `${usd(price.total)} (demo prices)`],
      ["Name", details.name],
    ];
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Lanthorn: demo stay summary</title>
<style>body{font:15px/1.6 Georgia,serif;color:#1a1814;margin:40px}h1{font-weight:400;font-size:30px;margin:0 0 4px}p{margin:0 0 16px}
.demo{border:2px solid #1a1814;padding:10px 14px;font:600 15px/1.4 Helvetica,Arial,sans-serif}table{border-collapse:collapse;width:100%;margin-top:16px}
th,td{text-align:left;padding:8px 0;border-bottom:1px solid #ccc;vertical-align:top}th{width:40%;font-weight:400;color:#4a443b}
footer{margin-top:24px;font:13px/1.5 Helvetica,Arial,sans-serif;color:#4a443b}</style></head><body>
<p class="demo">Demo: nothing was booked. The Lanthorn is a fictional inn.</p>
<h1>The Lanthorn</h1><p>${esc(INN.address)} · ${esc(INN.phoneDisplay)} · ${esc(INN.domain)}</p>
<table>${rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>
<footer>A concept website by ${esc(brand.name)}. No room was reserved, nothing was charged, and nothing was sent.</footer></body></html>`;
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.title = "Printable stay summary";
    Object.assign(frame.style, { position: "fixed", width: "0", height: "0", border: "0", opacity: "0", pointerEvents: "none" });
    frame.dataset.lnPrint = "";
    frame.srcdoc = html;
    frame.onload = () => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } finally {
        window.setTimeout(() => frame.remove(), 60_000);
      }
    };
    document.body.append(frame);
    setStatus("Opening the print dialog for your summary.");
  }

  function startOver() {
    setStep("dates");
    setCheckIn(null);
    setCheckOut(null);
    setSubmitted(false);
    focusNext.current = "dates";
  }

  const errorList = (Object.keys(errors) as Field[]).filter((k) => errors[k]);
  const field = (k: Field) => ({
    id: idFor(`f-${k}`),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": [errors[k] ? idFor(`e-${k}`) : "", k === "phone" ? idFor("h-phone") : ""].filter(Boolean).join(" ") || undefined,
  });

  const focusRef = (key: "details" | "done" | "dates") => (el: HTMLElement | null) => {
    if (el && focusNext.current === key) {
      focusNext.current = null;
      el.focus();
    }
  };

  return (
    <section data-ln-section="book" aria-labelledby={idFor("book-title")} className={s.booking}>
      <div className={s.wrap}>
        <div className={s.sectionHead}>
          <p className={s.eyebrow}>Reservations</p>
          <h3 id={idFor("book-title")} data-ln-focus="book" tabIndex={-1} className={s.sectionTitle}>
            Book a stay
          </h3>
          <p className={s.lede}>
            Rooms are held for two nights over a Friday or Saturday. Check-in is from {INN.checkIn}, check-out by{" "}
            {INN.checkOut}.
          </p>
        </div>

        {step === "done" && price && checkIn !== null && checkOut !== null ? (
          <div className={s.confirm} data-ln-confirmation>
            <p className={s.confirmLabel}>
              <Check aria-hidden="true" strokeWidth={2} /> Sample confirmation
            </p>
            <h4 ref={focusRef("done")} tabIndex={-1} className={s.confirmTitle}>
              Demo: nothing was booked
            </h4>
            <p className={s.confirmBody}>
              Thank you, {details.name.trim().split(/\s+/)[0]}. On a real inn’s website, this is where your room would be
              confirmed and an email would follow. The Lanthorn is fictional, so no room was reserved, nothing was
              charged and nothing was sent anywhere.
            </p>
            <dl className={s.confirmList}>
              <div>
                <dt>Reference</dt>
                <dd>{reference} (demo)</dd>
              </div>
              <div>
                <dt>Room</dt>
                <dd>{r.name}</dd>
              </div>
              <div>
                <dt>Check-in</dt>
                <dd>
                  {longDate(checkIn)}, from {INN.checkIn}
                </dd>
              </div>
              <div>
                <dt>Check-out</dt>
                <dd>
                  {longDate(checkOut)}, by {INN.checkOut}
                </dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>{guests}</dd>
              </div>
              <div>
                <dt>Room total</dt>
                <dd>{usd(price.total)} (demo prices)</dd>
              </div>
            </dl>
            <div className={s.confirmActions}>
              <button type="button" className={s.button} onClick={downloadIcs}>
                <CalendarDays aria-hidden="true" strokeWidth={1.5} />
                Add to calendar (.ics)
              </button>
              <button type="button" className={s.buttonGhost} onClick={printSummary}>
                Print summary
              </button>
              <button type="button" className={s.textButton} onClick={startOver}>
                Start a new booking
              </button>
            </div>
          </div>
        ) : (
          <div className={s.bookGrid}>
            <div className={s.bookMain}>
              {step === "dates" ? (
                <>
                  <div className={s.bookControls}>
                    <div className={s.fieldGroup}>
                      <label htmlFor={idFor("room-select")} className={s.fieldLabel}>
                        Room
                      </label>
                      <select
                        id={idFor("room-select")}
                        className={s.select}
                        value={room}
                        onChange={(e) => changeRoom(e.target.value as RoomId)}
                      >
                        {ROOMS.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className={s.fieldGroup} role="group" aria-labelledby={idFor("guests-label")}>
                      <span id={idFor("guests-label")} className={s.fieldLabel}>
                        Guests
                      </span>
                      <div className={s.stepper}>
                        <button
                          type="button"
                          className={s.stepperButton}
                          onClick={() => changeGuests(-1)}
                          aria-disabled={guests <= 1 || undefined}
                          aria-label="Fewer guests"
                          aria-controls={idFor("guests")}
                        >
                          <Minus aria-hidden="true" strokeWidth={1.75} />
                        </button>
                        <output id={idFor("guests")} className={s.stepperValue} aria-live="polite">
                          {guests} <span className={s.stepperUnit}>{guests === 1 ? "guest" : "guests"}</span>
                        </output>
                        <button
                          type="button"
                          className={s.stepperButton}
                          onClick={() => changeGuests(1)}
                          aria-disabled={guests >= r.sleeps || undefined}
                          aria-label="More guests"
                          aria-controls={idFor("guests")}
                          aria-describedby={idFor("sleeps")}
                        >
                          <Plus aria-hidden="true" strokeWidth={1.75} />
                        </button>
                      </div>
                      <p id={idFor("sleeps")} className={s.fieldHint}>
                        {r.name} sleeps {r.sleeps}.
                      </p>
                    </div>
                  </div>
                  <h4 ref={focusRef("dates")} tabIndex={-1} className={s.subTitle}>
                    Dates
                  </h4>
                  <Calendar
                    room={room}
                    today={today}
                    maxDay={maxDay}
                    view={view}
                    setView={setView}
                    minView={minView}
                    maxView={maxView}
                    checkIn={checkIn}
                    checkOut={checkOut}
                    focusDay={focusDay}
                    setFocusDay={setFocusDay}
                    onPick={pick}
                  />
                </>
              ) : (
                <form noValidate onSubmit={onSubmit} aria-labelledby={idFor("details-title")} className={s.form}>
                  <h4 id={idFor("details-title")} ref={focusRef("details")} tabIndex={-1} className={s.subTitle}>
                    Your details
                  </h4>
                  {submitted && errorList.length ? (
                    <div id={idFor("errors")} tabIndex={-1} className={s.errorSummary} aria-labelledby={idFor("errors-title")}>
                      <p id={idFor("errors-title")} className={s.errorTitle}>
                        <CircleAlert aria-hidden="true" strokeWidth={1.75} />
                        {errorList.length === 1 ? "There is a problem" : `There are ${errorList.length} problems`}
                      </p>
                      <ul role="list">
                        {errorList.map((k) => (
                          <li key={k}>
                            <a
                              href={`#${idFor(`f-${k}`)}`}
                              onClick={(e) => {
                                e.preventDefault();
                                document.getElementById(idFor(`f-${k}`))?.focus();
                              }}
                            >
                              {FIELD_LABEL[k]}: {errors[k]}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <fieldset className={s.fieldset}>
                    <legend className="sr-only">Your details</legend>
                    <div className={s.formRow}>
                      <div className={s.field}>
                        <label htmlFor={idFor("f-name")} className={s.fieldLabel}>
                          Full name
                        </label>
                        <input
                          {...field("name")}
                          className={s.input}
                          autoComplete="name"
                          value={details.name}
                          onChange={(e) => setDetails({ ...details, name: e.target.value })}
                        />
                        {errors.name ? (
                          <p id={idFor("e-name")} className={s.fieldError}>
                            <CircleAlert aria-hidden="true" strokeWidth={1.75} /> {errors.name}
                          </p>
                        ) : null}
                      </div>
                      <div className={s.field}>
                        <label htmlFor={idFor("f-email")} className={s.fieldLabel}>
                          Email
                        </label>
                        <input
                          {...field("email")}
                          type="email"
                          inputMode="email"
                          className={s.input}
                          autoComplete="email"
                          value={details.email}
                          onChange={(e) => setDetails({ ...details, email: e.target.value })}
                        />
                        {errors.email ? (
                          <p id={idFor("e-email")} className={s.fieldError}>
                            <CircleAlert aria-hidden="true" strokeWidth={1.75} /> {errors.email}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <div className={s.formRow}>
                      <div className={s.field}>
                        <label htmlFor={idFor("f-phone")} className={s.fieldLabel}>
                          Phone <span className={s.optional}>(optional)</span>
                        </label>
                        <input
                          {...field("phone")}
                          type="tel"
                          className={s.input}
                          autoComplete="tel"
                          value={details.phone}
                          onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                        />
                        <p id={idFor("h-phone")} className={s.fieldHint}>
                          Only if you’d like a call about your arrival.
                        </p>
                        {errors.phone ? (
                          <p id={idFor("e-phone")} className={s.fieldError}>
                            <CircleAlert aria-hidden="true" strokeWidth={1.75} /> {errors.phone}
                          </p>
                        ) : null}
                      </div>
                      <div className={s.field}>
                        <label htmlFor={idFor("f-arrival")} className={s.fieldLabel}>
                          Arriving
                        </label>
                        <select
                          id={idFor("f-arrival")}
                          className={s.select}
                          value={details.arrival}
                          onChange={(e) => setDetails({ ...details, arrival: e.target.value })}
                        >
                          {ARRIVALS.map((a) => (
                            <option key={a}>{a}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className={s.field}>
                      <label htmlFor={idFor("f-requests")} className={s.fieldLabel}>
                        Anything we should know <span className={s.optional}>(optional)</span>
                      </label>
                      <textarea
                        id={idFor("f-requests")}
                        className={s.textarea}
                        rows={3}
                        value={details.requests}
                        onChange={(e) => setDetails({ ...details, requests: e.target.value })}
                      />
                    </div>
                  </fieldset>
                  <p className={s.demoNote}>
                    <CircleAlert aria-hidden="true" strokeWidth={1.75} />
                    This is a demo: sending this form books nothing and sends nothing.
                  </p>
                  <div className={s.formActions}>
                    <button
                      type="button"
                      className={s.textButton}
                      onClick={() => {
                        focusNext.current = "dates";
                        setStep("dates");
                      }}
                    >
                      <ArrowLeft aria-hidden="true" strokeWidth={1.5} /> Back to dates
                    </button>
                    <button type="submit" className={s.button}>
                      Request this stay
                    </button>
                  </div>
                </form>
              )}
            </div>

            <aside className={s.summary} aria-labelledby={idFor("summary-title")}>
              <p className={s.eyebrow}>Your stay</p>
              <h4 id={idFor("summary-title")} className={s.summaryRoom}>
                {r.name}
              </h4>
              <p className={s.summaryDates}>
                {checkIn !== null ? mediumDate(checkIn) : "Check-in"}
                <span aria-hidden="true"> → </span>
                <span className="sr-only"> to </span>
                {checkOut !== null ? mediumDate(checkOut) : "check-out"}
              </p>
              <p className={s.summaryMeta}>
                {nights > 0 ? `${nights} ${nights === 1 ? "night" : "nights"} · ` : ""}
                {guests} {guests === 1 ? "guest" : "guests"}
              </p>
              {price ? (
                <>
                  <ul role="list" className={s.priceLines}>
                    {price.lines.map((l) => (
                      <li key={l.label}>
                        <span>
                          {l.nights} {l.label} × {usd(l.rate)}
                        </span>
                        <span>{usd(l.amount)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className={s.total}>
                    <span>Room total</span>
                    <span className={s.totalAmount}>{usd(price.total)}</span>
                  </p>
                </>
              ) : null}
              {stay && !stay.ok ? (
                <p className={s.stayError} id={idFor("stay-error")}>
                  <CircleAlert aria-hidden="true" strokeWidth={1.75} />
                  {stay.message}
                </p>
              ) : null}
              {step === "dates" ? (
                <>
                  <button
                    type="button"
                    className={cx(s.button, s.summaryButton)}
                    aria-disabled={!canContinue || undefined}
                    aria-describedby={continueHint ? idFor("continue-hint") : undefined}
                    onClick={() => {
                      if (!canContinue) {
                        setStatus(continueHint);
                        return;
                      }
                      focusNext.current = "details";
                      setStep("details");
                    }}
                  >
                    Continue to your details
                  </button>
                  {continueHint && !(stay && !stay.ok) ? (
                    <p id={idFor("continue-hint")} className={s.fieldHint}>
                      {continueHint}
                    </p>
                  ) : stay && !stay.ok ? (
                    <span id={idFor("continue-hint")} className="sr-only">
                      {stay.message}
                    </span>
                  ) : null}
                </>
              ) : null}
              <p className={s.summaryFine}>
                Up to {MAX_NIGHTS} nights online. Rates are per room, per night.
              </p>
            </aside>
          </div>
        )}
        <p role="status" className="sr-only" data-ln-status>
          {status}
        </p>
      </div>
    </section>
  );
}
