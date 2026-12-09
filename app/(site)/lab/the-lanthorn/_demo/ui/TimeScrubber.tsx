"use client";

import { cx } from "@/components/ui/cx";
import { useDemo } from "../state";
import { presetClock, TIME_PRESETS } from "../time";
import s from "../lanthorn.module.css";

/**
 * Preview the room at another hour of today: a native radio group (arrow
 * keys step through the hours). Each hour is a real moment computed from
 * today's sunrise and sunset in Old Saybrook; the light travels there
 * unless motion is reduced.
 */
export function TimeScrubber() {
  const { mode, setMode, now, idFor } = useDemo();
  return (
    <fieldset className={s.scrubber} data-ln-scrubber>
      <legend className={s.scrubberLegend}>
        <span className={s.hideNarrow}>Light the room at </span>
        <span className={s.showNarrow}>Light at</span>
      </legend>
      <div className={s.scrubberTrack}>
        {TIME_PRESETS.map((p) => (
          <label key={p.id} className={cx(s.scrubberOption, p.id === "now" && s.scrubberNow)}>
            <input
              type="radio"
              name={idFor("hour")}
              value={p.id}
              checked={mode === p.id}
              onChange={() => setMode(p.id)}
              className={s.scrubberInput}
            />
            <span className={s.scrubberLabel}>
              <span className={s.hideNarrow}>{p.label}</span>
              <span className={s.showNarrow}>{p.short}</span>
            </span>
            <span className={s.scrubberTime}>
              {p.id === "now" ? "live" : presetClock(p.id, now)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
