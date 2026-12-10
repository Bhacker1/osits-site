"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { simCode, useAnnounce, useSim, useSimInfo, useToday } from "../../_kit/store";
import { SimNote } from "../../_kit/SimPay";
import type { SharpenRequest, State } from "../state";
import {
  EMAIL,
  PHONE,
  PHONE_HREF,
  countOf,
  dollars,
  groups,
  hours,
  itemById,
  itemsIn,
  plural,
  portWrenTime,
  receivedLabel,
  stepEstimate,
  stopById,
  stops,
  toLines,
  totalOf,
  turnaround,
  type ItemId,
  type StopId,
} from "./data";
import { Stepper } from "./Stepper";

type Field = "list" | "stop" | "name" | "contact";
type Errors = Partial<Record<Field, string>>;

function contactLooksRight(value: string): boolean {
  const v = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return true;
  return v.replace(/\D/g, "").length >= 10;
}

export function RequestForm() {
  const [data, update] = useSim<State>();
  const announce = useAnnounce();
  const { base } = useSimInfo();
  const today = useToday();
  const uid = useId();

  const [stop, setStop] = useState<StopId | "">("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState<ItemId>("chef");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<SharpenRequest | null>(null);

  const addRef = useRef<HTMLSelectElement>(null);
  const stopRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  const lines = toLines(data.estimate);
  const count = countOf(lines);
  const total = totalOf(lines);
  const todayDay = today ? portWrenTime(today).day : null;

  const step = (id: ItemId, delta: number) => {
    update((d) => ({ ...d, estimate: stepEstimate(d.estimate, id, delta) }));
    if (errors.list) setErrors((e) => ({ ...e, list: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (count === 0 && !note.trim()) next.list = "Add at least one item, or write a note below.";
    if (!stop) next.stop = "Pick the stop you’ll bring them to.";
    if (!name.trim()) next.name = "Add your name.";
    if (!contactLooksRight(contact)) next.contact = "Add a phone number or an email address so I can reply.";
    setErrors(next);
    const first = (["list", "stop", "name", "contact"] as Field[]).find((f) => next[f]);
    if (first) {
      const target = { list: addRef, stop: stopRef, name: nameRef, contact: contactRef }[first];
      target.current?.focus();
      return;
    }
    const request: SharpenRequest = {
      code: `BB-${simCode()}`,
      received: receivedLabel(new Date()),
      stop: stop as StopId,
      name: name.trim(),
      contact: contact.trim(),
      note: note.trim(),
      lines,
      total,
      status: "new",
      yours: true,
    };
    update((d) => ({ ...d, estimate: {}, requests: [request, ...d.requests] }));
    announce(`Request ${request.code} is in the owner’s inbox.`);
    setSent(request);
  };

  const startOver = () => {
    setSent(null);
    setStop("");
    setNote("");
    setErrors({});
  };

  if (sent) {
    const s = stopById(sent.stop);
    const sentCount = countOf(sent.lines);
    return (
      <section className="bb-done" aria-labelledby="bb-done-h">
        <p className="bb-done-kicker">Request sent</p>
        <h2 id="bb-done-h" className="bb-done-h" tabIndex={-1} ref={doneRef}>
          {sent.code}
        </h2>
        <p className="bb-done-lede">
          Thanks, {sent.name.replace(/[.\s]+$/, "")}. It’s in my inbox. I’ll reply to {sent.contact} by the evening
          before your stop.
        </p>
        <dl className="bb-done-facts">
          <div>
            <dt>Stop</dt>
            <dd>
              {s.dayName}, {s.place}, {hours(s)}
            </dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>{s.where}</dd>
          </div>
          <div>
            <dt>Bringing</dt>
            <dd>{sentCount > 0 ? `${plural(sentCount, "item")}, ${dollars(sent.total)} at the van` : "Nothing listed yet"}</dd>
          </div>
        </dl>
        {sent.lines.length > 0 ? (
          <ul className="bb-done-lines">
            {sent.lines.map((l) => {
              const item = itemById(l.id);
              return (
                <li key={l.id}>
                  <span>
                    {l.qty} × {item.name}
                  </span>{" "}
                  <span className="bb-done-amt">{dollars(item.price * l.qty)}</span>
                </li>
              );
            })}
          </ul>
        ) : null}
        <p className="bb-done-turn">{sent.lines.length > 0 ? turnaround(sent.lines) : null} Wrap blades in a towel or a sleeve for the trip.</p>
        <div className="bb-done-actions">
          <button type="button" className="bb-btn" onClick={startOver}>
            Send another request
          </button>
          <Link href={`${base}/route`} className="bb-btn" data-variant="quiet">
            See the route
          </Link>
        </div>
      </section>
    );
  }

  const err = (f: Field) => (errors[f] ? `${uid}-${f}-err` : undefined);

  return (
    <form className="bb-form" onSubmit={submit} noValidate>
      {/* 1. The list */}
      <section className="bb-fsec" aria-labelledby={`${uid}-list-h`}>
        <h2 id={`${uid}-list-h`} className="bb-fsec-h">
          <span className="bb-fsec-n" aria-hidden="true">
            1
          </span>{" "}
          What you’re bringing
        </h2>
        {lines.length > 0 ? (
          <ul className="bb-rlist">
            {lines.map((l) => {
              const item = itemById(l.id);
              const nameId = `${uid}-item-${l.id}`;
              return (
                <li key={l.id} className="bb-rlist-row">
                  <span className="bb-rlist-name">
                    <span id={nameId}>{item.short}</span>{" "}
                    <span className="bb-rlist-each">{dollars(item.price)} each</span>
                  </span>{" "}
                  <Stepper
                    label={item.short.toLowerCase()}
                    qty={l.qty}
                    labelledBy={nameId}
                    onStep={(delta) => step(l.id, delta)}
                  />{" "}
                  <span className="bb-rlist-amt">{dollars(item.price * l.qty)}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="bb-rlist-empty">
            Nothing on your list yet. Add items here, or count them up on the{" "}
            <Link href={`${base}/prices#estimate`}>price list</Link>.
          </p>
        )}
        <div className="bb-rlist-add">
          <div className="bb-field">
            <label htmlFor={`${uid}-add`} className="bb-label">
              Add an item
            </label>
            <select
              id={`${uid}-add`}
              ref={addRef}
              className="bb-input"
              value={adding}
              onChange={(e) => setAdding(e.target.value as ItemId)}
              aria-invalid={errors.list ? true : undefined}
              aria-describedby={err("list")}
            >
              {groups.map((g) => (
                <optgroup key={g.id} label={g.name}>
                  {itemsIn(g.id).map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.short}, {dollars(i.price)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="bb-btn"
            onClick={() => step(adding, 1)}
          >
            Add
          </button>
        </div>
        {errors.list ? (
          <p id={err("list")} className="bb-err">
            {errors.list}
          </p>
        ) : null}
        <p className="bb-rlist-sum" aria-live="polite">
          <span>{plural(count, "item")}</span>{" "}
          <span className="bb-rlist-total">{dollars(total)}</span>{" "}
          <span className="bb-rlist-turn">{turnaround(lines)}</span>
        </p>
      </section>

      {/* 2. The stop */}
      <fieldset className="bb-fsec bb-stops" aria-describedby={err("stop")}>
        <legend className="bb-fsec-h">
          <span className="bb-fsec-n" aria-hidden="true">
            2
          </span>{" "}
          Pick a stop
        </legend>
        <div className="bb-stop-list">
          {stops.map((s, i) => (
            <label key={s.id} className="bb-stop">
              <input
                type="radio"
                name="stop"
                value={s.id}
                ref={i === 0 ? stopRef : undefined}
                checked={stop === s.id}
                onChange={() => {
                  setStop(s.id);
                  if (errors.stop) setErrors((e) => ({ ...e, stop: undefined }));
                }}
              />
              <span className="bb-stop-day">
                {s.dayName}
                {todayDay === s.day ? (
                  <>
                    {" "}
                    <span className="bb-tag">Today</span>
                  </>
                ) : null}
              </span>{" "}
              <span className="bb-stop-place">{s.place}</span>{" "}
              <span className="bb-stop-hours">{hours(s)}</span>
            </label>
          ))}
        </div>
        {errors.stop ? (
          <p id={err("stop")} className="bb-err">
            {errors.stop}
          </p>
        ) : null}
      </fieldset>

      {/* 3. Who */}
      <section className="bb-fsec" aria-labelledby={`${uid}-who-h`}>
        <h2 id={`${uid}-who-h`} className="bb-fsec-h">
          <span className="bb-fsec-n" aria-hidden="true">
            3
          </span>{" "}
          Where I reply
        </h2>
        <div className="bb-fields">
          <div className="bb-field">
            <label htmlFor={`${uid}-name`} className="bb-label">
              Your name
            </label>
            <input
              id={`${uid}-name`}
              ref={nameRef}
              className="bb-input"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={err("name")}
            />
            {errors.name ? (
              <p id={err("name")} className="bb-err">
                {errors.name}
              </p>
            ) : null}
          </div>
          <div className="bb-field">
            <label htmlFor={`${uid}-contact`} className="bb-label">
              Phone or email
            </label>
            <input
              id={`${uid}-contact`}
              ref={contactRef}
              className="bb-input"
              autoComplete="email"
              inputMode="email"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              aria-invalid={errors.contact ? true : undefined}
              aria-describedby={err("contact")}
            />
            {errors.contact ? (
              <p id={err("contact")} className="bb-err">
                {errors.contact}
              </p>
            ) : null}
          </div>
          <div className="bb-field bb-field-wide">
            <label htmlFor={`${uid}-note`} className="bb-label">
              Anything I should know? <span className="bb-label-opt">(optional)</span>
            </label>
            <textarea
              id={`${uid}-note`}
              className="bb-input bb-textarea"
              rows={3}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (errors.list && e.target.value.trim()) setErrors((x) => ({ ...x, list: undefined }));
              }}
            />
          </div>
        </div>
      </section>

      <div className="bb-submit">
        <button type="submit" className="bb-btn" data-variant="primary" data-size="lg">
          Send request
        </button>
        <p className="bb-submit-note">
          No payment now: you pay at the van. Rather talk? <a href={PHONE_HREF}>{PHONE}</a> or{" "}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>
        <SimNote />
      </div>
    </form>
  );
}
