"use client";

import { useToday } from "../../_kit/store";
import { DAYS, WEEK, hoursLine } from "./data";

/** The week's hours; today's row is marked once the clock is known. */
export function VisitHours() {
  const today = useToday();
  const day = today ? today.getDay() : -1;
  return (
    <div className="st-table-wrap">
      <table className="st-hours">
        <caption className="st-vh">Opening hours</caption>
        <tbody>
          {WEEK.map((d) => (
            <tr key={d} data-today={d === day || undefined}>
              <th scope="row">
                {DAYS[d]}{" "}
                {d === day ? <span className="st-tag">Today</span> : null}
              </th>
              <td>{hoursLine(d)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
