"use client";

import { cx } from "@/components/ui/cx";
import { Check } from "@/components/ui/icons";
import { ROOMS, roomById, usd } from "../tokens";
import { useDemo } from "../state";
import { SectionLink } from "./Nav";
import s from "../lanthorn.module.css";

/**
 * The four rooms as a native radio group (arrow keys move and choose, as
 * radios do). Choosing one restyles the 3D room with a quick crossfade.
 */
export function RoomPicker() {
  const { room, changeRoom, idFor } = useDemo();
  const current = roomById(room);
  return (
    <div className={s.picker}>
      <fieldset className={s.pickerSet}>
        <legend className="sr-only">Choose a room</legend>
        <ul role="list" className={s.pickerList}>
          {ROOMS.map((r) => (
            <li key={r.id}>
              <label className={s.pickerOption}>
                <input
                  type="radio"
                  name={idFor("room")}
                  value={r.id}
                  checked={room === r.id}
                  onChange={() => changeRoom(r.id)}
                  className={s.pickerInput}
                />
                <span className={s.pickerMark} aria-hidden="true">
                  <Check strokeWidth={2} />
                </span>
                <span className={s.pickerName}>{r.name}</span>
                <span className={s.pickerShort}>{r.short}</span>
                <span className={s.pickerRate}>
                  from {usd(r.rate.weekday)}
                  <span className={s.pickerPer}> a night</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className={s.pickerDetail}>
        <p className={s.pickerBlurb}>{current.blurb}</p>
        <dl className={s.facts}>
          <div>
            <dt>Bed</dt>
            <dd>{current.bed}</dd>
          </div>
          <div>
            <dt>Sleeps</dt>
            <dd>{current.sleeps}</dd>
          </div>
          <div>
            <dt>Size</dt>
            <dd>{current.sqft} sq ft</dd>
          </div>
          <div>
            <dt>Nightly</dt>
            <dd>
              {usd(current.rate.weekday)} weeknights, {usd(current.rate.weekend)} Fri and Sat
            </dd>
          </div>
        </dl>
        <SectionLink to="book" className={cx(s.buttonLight, s.pickerBook)}>
          Check dates for {current.name.replace(/^The /, "the ")}
        </SectionLink>
      </div>
    </div>
  );
}
