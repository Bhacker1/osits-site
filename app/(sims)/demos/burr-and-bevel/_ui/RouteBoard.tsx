"use client";

import { useToday } from "../../_kit/store";
import { hours, portWrenTime, stops } from "./data";
import { RouteMap } from "./glyphs";

/** The weekly stops as a table beside the route drawing; today's stop lights up after mount. */
export function RouteBoard() {
  const today = useToday();
  const day = today ? portWrenTime(today).day : null;
  const todayStop = day === null ? null : (stops.find((s) => s.day === day) ?? null);

  return (
    <div className="bb-route">
      <div className="bb-route-table">
        <div className="bb-table-wrap">
          <table className="bb-table">
            <caption className="bb-sr">The weekly stops, Tuesday to Saturday</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Place</th>
                <th scope="col">Hours</th>
              </tr>
            </thead>
            <tbody>
              {stops.map((s) => {
                const isToday = todayStop?.id === s.id;
                return (
                  <tr key={s.id} data-today={isToday ? "" : undefined}>
                    <th scope="row">
                      <span className="bb-td-day">{s.dayName}</span>
                      {isToday ? (
                        <>
                          {" "}
                          <span className="bb-tag">Today</span>
                        </>
                      ) : null}
                    </th>
                    <td>
                      <span className="bb-td-place">{s.place}</span>{" "}
                      <span className="bb-td-sub">{s.where}</span>
                    </td>
                    <td className="bb-td-hours">{hours(s)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="bb-route-off">
          {day === null
            ? "No stops on Sunday or Monday: that’s when the stones get flattened and the van gets serviced."
            : todayStop
              ? `Today is ${todayStop.dayName}: the van is at ${todayStop.place}, ${hours(todayStop)}.`
              : "No stop today. Sunday and Monday are for flattening stones and servicing the van."}
        </p>
      </div>
      <RouteMap today={todayStop?.id ?? null} />
    </div>
  );
}
