"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { X } from "@/components/ui/icons";
import { SimNote } from "../../_kit/SimPay";
import { simCode, useAnnounce, useSim, useSimInfo, useToday } from "../../_kit/store";
import type { Booking, Session, State } from "../state";
import { CLASSES, DAYS, WEEK, clock, nextPlaced, seatsLeft, seatsText, sessionsOn, span, waiverFor } from "./data";

export function Timetable() {
  const [data, update] = useSim<State>();
  const { base } = useSimInfo();
  const today = useToday();
  const announce = useAnnounce();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [done, setDone] = useState<Booking | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [seats, setSeats] = useState(1);
  const uid = useId();

  const session = data.sessions.find((s) => s.id === openId) ?? null;
  const left = session ? seatsLeft(data, session) : 0;
  const todayIdx = today ? today.getDay() : -1;

  function open(s: Session) {
    setOpenId(s.id);
    setDone(null);
    setSeats(1);
    dialogRef.current?.showModal();
    requestAnimationFrame(() => nameRef.current?.focus());
  }
  function close() {
    dialogRef.current?.close();
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session || session.cancelled || seats > left || !name.trim() || !email.trim()) return;
    const ref = `ST-${simCode()}`;
    const booking: Booking = {
      id: `b-${ref}`,
      ref,
      sessionId: session.id,
      name: name.trim(),
      email: email.trim(),
      seats,
      checkedIn: false,
      placed: nextPlaced(data),
      yours: true,
    };
    update((d) => ({ ...d, bookings: [...d.bookings, booking] }));
    announce(
      `${seatsText(seats)} booked in ${CLASSES[session.classId].name}, ${DAYS[session.day]} at ${clock(session.start)}. Ref ${ref}.`,
    );
    setDone(booking);
  }

  return (
    <>
      {today ? (
        <p className="st-jump">
          <a href={`#day-${todayIdx}`}>{`Jump to today, ${DAYS[todayIdx]}`}</a>
        </p>
      ) : null}

      <div className="st-week">
        {WEEK.map((day) => {
          const list = sessionsOn(data, day);
          const isToday = day === todayIdx;
          return (
            <section key={day} id={`day-${day}`} className="st-day" data-today={isToday || undefined} aria-labelledby={`${uid}-d${day}`}>
              <h2 id={`${uid}-d${day}`} className="st-day-name">
                {DAYS[day]}{" "}
                {isToday ? <span className="st-tag">Today</span> : null}
              </h2>
              <ul className="st-sessions">
                {list.map((s) => {
                  const c = CLASSES[s.classId];
                  const free = seatsLeft(data, s);
                  const mine = data.bookings.filter((b) => b.yours && b.sessionId === s.id);
                  const mySeats = mine.reduce((n, b) => n + b.seats, 0);
                  return (
                    <li key={s.id} className="st-session" data-cancelled={s.cancelled || undefined}>
                      <p className="st-session-time">{span(s.start, s.length)}</p>
                      <div className="st-session-main">
                        <h3 className="st-session-name">{c.name}</h3>
                        <p className="st-session-meta">{`${c.level} · with ${s.coach}`}</p>
                        {mySeats > 0 ? (
                          <p className="st-session-mine">{`You have ${seatsText(mySeats)} (${mine.map((b) => b.ref).join(", ")})`}</p>
                        ) : null}
                      </div>
                      <p className="st-session-seats" data-state={s.cancelled ? "cancelled" : free === 0 ? "full" : "open"}>
                        {s.cancelled ? "Cancelled this week" : free === 0 ? "Full" : `${free} of ${s.capacity} seats left`}
                      </p>
                      <div className="st-session-act">
                        {s.cancelled ? null : (
                          <button
                            type="button"
                            className="st-btn"
                            data-variant={free > 0 ? "primary" : undefined}
                            disabled={free === 0}
                            onClick={() => open(s)}
                            aria-label={free > 0 ? `Book a seat: ${c.name}, ${DAYS[s.day]} ${clock(s.start)}` : undefined}
                          >
                            {free > 0 ? "Book a seat" : "Full"}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        className="st-dialog"
        aria-labelledby={`${uid}-title`}
        onClose={() => {
          setOpenId(null);
          setDone(null);
        }}
      >
        <div className="st-dialog-body">
          <button type="button" className="st-dialog-x" onClick={close} aria-label="Close">
            <X aria-hidden="true" strokeWidth={2} />
          </button>
          {session && done ? (
            <>
              <p className="st-label">Booked</p>
              <h2 id={`${uid}-title`} className="st-dialog-title">
                {`See you ${DAYS[session.day]}, ${done.name.split(" ")[0]}`}
              </h2>
              <dl className="st-receipt">
                <div>
                  <dt>Class</dt>
                  <dd>{CLASSES[session.classId].name}</dd>
                </div>
                <div>
                  <dt>When</dt>
                  <dd>{`${DAYS[session.day]}, ${span(session.start, session.length)}`}</dd>
                </div>
                <div>
                  <dt>Seats</dt>
                  <dd>{seatsText(done.seats)}</dd>
                </div>
                <div>
                  <dt>Reference</dt>
                  <dd className="st-code">{done.ref}</dd>
                </div>
              </dl>
              <p className="st-muted">{`Pay at the desk when you arrive: ${CLASSES[session.classId].price}.`}</p>
              {waiverFor(data.waivers, done.name) ? (
                <p className="st-muted">Your waiver is already on file.</p>
              ) : (
                <p className="st-muted">
                  Everyone climbing needs a signed waiver.{" "}
                  <Link href={`${base}/first-visit#waiver`} onClick={close}>
                    Sign it online now
                  </Link>{" "}
                  and skip the clipboard at the desk.
                </p>
              )}
              <button type="button" className="st-btn" data-variant="primary" onClick={close}>
                Done
              </button>
            </>
          ) : session ? (
            <form onSubmit={submit} className="st-form">
              <p className="st-label">{`${DAYS[session.day]}, ${span(session.start, session.length)}`}</p>
              <h2 id={`${uid}-title`} className="st-dialog-title">
                {CLASSES[session.classId].name}
              </h2>
              <p className="st-muted">{`${CLASSES[session.classId].level} with ${session.coach}. ${seatsText(left)} left.`}</p>
              <div className="st-field">
                <label htmlFor={`${uid}-name`}>Your name</label>
                <input
                  ref={nameRef}
                  id={`${uid}-name`}
                  className="st-input"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="st-field">
                <label htmlFor={`${uid}-email`}>Email</label>
                <input
                  id={`${uid}-email`}
                  className="st-input"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <fieldset className="st-seg">
                <legend>Seats</legend>
                {[1, 2, 3].map((n) => (
                  <label key={n} data-disabled={n > left || undefined}>
                    <input
                      type="radio"
                      name="seats"
                      value={n}
                      checked={seats === n}
                      disabled={n > left}
                      onChange={() => setSeats(n)}
                    />
                    <span>{String(n)}</span>
                  </label>
                ))}
              </fieldset>
              <button type="submit" className="st-btn" data-variant="primary" disabled={left === 0}>
                {`Book ${seatsText(seats)}`}
              </button>
              <SimNote>Simulation: the booking goes to the owner&rsquo;s side of this demo, and nowhere else. You pay at the desk.</SimNote>
            </form>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
