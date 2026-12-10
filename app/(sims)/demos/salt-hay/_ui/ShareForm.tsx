"use client";

import { useId, useState } from "react";
import { simCode, useAnnounce, useSim, useSimReady, useToday } from "../../_kit/store";
import { SimNote } from "../../_kit/SimPay";
import type { Share, State } from "../state";
import { SHARE_DAYS, SHARE_PRICES, WEEKDAYS, price } from "./catalog";

export function planLabel(s: Pick<Share, "freq" | "dozens">): string {
  return `${s.freq === "weekly" ? "Every week" : "Every other week"}, ${s.dozens} dozen`;
}

/** "Tuesday, Dec 15" for the next time that weekday comes round, or just "Tuesday" before the clock is known. */
export function nextPickup(today: Date | null, weekday: number, extraWeeks = 0): string {
  if (!today) return WEEKDAYS[weekday]!;
  const ahead = (weekday - today.getDay() + 7) % 7 || 7;
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + ahead + extraWeeks * 7, 12);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

export function ShareForm() {
  const ready = useSimReady();
  const today = useToday();
  const announce = useAnnounce();
  const [data, update] = useSim<State>();
  const uid = useId();

  const [freq, setFreq] = useState<Share["freq"]>("weekly");
  const [dozens, setDozens] = useState<Share["dozens"]>(2);
  const [day, setDay] = useState(6);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [again, setAgain] = useState(false);
  const [tried, setTried] = useState(false);

  const mine = data.shares.find((s) => s.id === data.lastShare);
  if (ready && mine && !again) {
    return (
      <div className="sh-panel sh-confirm" role="status">
        <h2>You&rsquo;re on the list, {mine.name.split(" ")[0]}.</h2>
        <p>
          {planLabel(mine)}, picked up on {WEEKDAYS[mine.day]}s. Your first share is set aside for{" "}
          {nextPickup(today, mine.day)}. Pay at the dock table when you collect; {price(SHARE_PRICES[mine.dozens], true)} a pickup.
        </p>
        <p className="sh-hint">To skip a week or pause, reply to the reminder email we send the evening before each pickup.</p>
        <button type="button" className="sh-btn" onClick={() => setAgain(true)}>
          Sign up someone else
        </button>
      </div>
    );
  }

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const valid = name.trim().length > 0 && emailOk;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!valid) return;
    const share: Share = {
      id: `FS-${simCode()}`,
      name: name.trim(),
      email: email.trim(),
      freq,
      dozens,
      day,
      offset: 0,
      paused: false,
      yours: true,
    };
    update((d) => ({ ...d, shares: [share, ...d.shares], lastShare: share.id }));
    announce(`Farm share for ${share.name} is on the owner’s list.`);
    setAgain(false);
    setName("");
    setEmail("");
    setTried(false);
  }

  return (
    <form className="sh-panel sh-shareform" onSubmit={submit} noValidate aria-labelledby={`${uid}-h`}>
      <h2 id={`${uid}-h`}>Start a share</h2>
      <fieldset className="sh-choices" data-cols="2">
        <legend>How often</legend>
        <label className="sh-choice">
          <input type="radio" name={`${uid}-f`} checked={freq === "weekly"} onChange={() => setFreq("weekly")} />
          <span>
            <strong>Every week</strong>
          </span>
        </label>
        <label className="sh-choice">
          <input type="radio" name={`${uid}-f`} checked={freq === "biweekly"} onChange={() => setFreq("biweekly")} />
          <span>
            <strong>Every other week</strong>
          </span>
        </label>
      </fieldset>
      <fieldset className="sh-choices" data-cols="2">
        <legend>How many</legend>
        {([2, 4] as const).map((n) => (
          <label className="sh-choice" key={n}>
            <input type="radio" name={`${uid}-n`} checked={dozens === n} onChange={() => setDozens(n)} />
            <span>
              <strong>{n} dozen</strong>
              <small>{price(SHARE_PRICES[n], true)} a pickup</small>
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset className="sh-choices" data-cols="5">
        <legend>Pickup day</legend>
        {SHARE_DAYS.map((d) => (
          <label className="sh-choice" key={d}>
            <input type="radio" name={`${uid}-d`} checked={day === d} onChange={() => setDay(d)} />
            <span>
              <strong>{WEEKDAYS[d]}</strong>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="sh-fields" data-cols="2">
        <div className="sh-field">
          <label htmlFor={`${uid}-name`}>Name</label>
          <input
            id={`${uid}-name`}
            className="sh-input"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={tried && !name.trim() ? true : undefined}
          />
        </div>
        <div className="sh-field">
          <label htmlFor={`${uid}-email`}>Email</label>
          <input
            id={`${uid}-email`}
            className="sh-input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={tried && !emailOk ? true : undefined}
          />
        </div>
      </div>
      <p className="sh-missing" aria-live="polite">
        {tried && !valid ? "Add your name and an email address so we can send the weekly reminder." : ""}
      </p>
      <button type="submit" className="sh-btn" data-variant="primary">
        Start my share, {price(SHARE_PRICES[dozens], true)} {freq === "weekly" ? "a week" : "every other week"}
      </button>
      <SimNote />
    </form>
  );
}
