import { OwnerPage, Pill, Stat } from "../../../_kit/owner";

export const metadata = { title: "Report" };

/** A made-up month, to show what the report looks like. */
const VISITS = [
  { day: "Mon", value: 318 },
  { day: "Tue", value: 362 },
  { day: "Wed", value: 341 },
  { day: "Thu", value: 436 },
  { day: "Fri", value: 297 },
  { day: "Sat", value: 518 },
  { day: "Sun", value: 452 },
];

const PASSES = [
  { name: "Day passes", count: 412, note: "171 with rental shoes", cents: 892400 },
  { name: "10-visit cards", count: 37, note: "9 student, 4 youth", cents: 633000 },
  { name: "New memberships", count: 22, note: "158 active at month end", cents: 165800 },
  { name: "Rental shoes at the desk", count: 236, note: "On top of the 171 bought online", cents: 118000 },
];

const CLASS_FILL = [
  { name: "Intro to Bouldering", pct: 92, note: "12 sessions" },
  { name: "Youth Club", pct: 88, note: "13 sessions" },
  { name: "Movement Lab", pct: 74, note: "9 sessions" },
  { name: "Open Set Night", pct: 61, note: "4 sessions" },
  { name: "Strength and Mobility", pct: 52, note: "13 sessions, 1 cancelled" },
];

const PAGES = [
  { page: "The wall", path: "/wall", views: 4120 },
  { page: "Home", path: "/", views: 3560 },
  { page: "Classes", path: "/classes", views: 2940 },
  { page: "Passes", path: "/passes", views: 1480 },
  { page: "First visit", path: "/first-visit", views: 1210 },
  { page: "Visit", path: "/visit", views: 860 },
];

const n = (v: number) => v.toLocaleString("en-US");
const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US")}`;

export default function ReportPage() {
  const visits = VISITS.reduce((s, v) => s + v.value, 0);
  const peak = Math.max(...VISITS.map((v) => v.value));
  const revenue = PASSES.reduce((s, p) => s + p.cents, 0);

  return (
    <OwnerPage
      title="Monthly report"
      lede="What lands in your inbox on the 1st of each month. This is a sample month with made-up numbers; what you did as a customer shows on the other pages."
      actions={<Pill tone="muted">Sample month</Pill>}
    >
      <div className="simk-grid">
        <Stat label="Visits" value={n(visits)} note="Check-ins at the desk" />
        <Stat label="Pass and shoe sales" value={usd(revenue)} note="Online and at the desk" />
        <Stat label="Class seats filled" value="78%" note="51 sessions" />
        <Stat label="Waivers signed online" value="126" note="Out of 151 new climbers" />
      </div>

      <div className="simk-cols">
        <div className="simk-stack">
          <section className="simk-card" aria-labelledby="st-r-visits">
            <h2 id="st-r-visits">Visits by weekday</h2>
            <p>Totals for the month. Thursday is Open Set Night.</p>
            <ol className="st-o-bars">
              {VISITS.map((v) => (
                <li key={v.day} data-peak={v.value === peak || undefined}>
                  <span className="st-o-bar-value">{n(v.value)}</span>
                  <span className="st-o-bar-track" aria-hidden="true">
                    <span className="st-o-bar" style={{ blockSize: `${Math.round((v.value / peak) * 100)}%` }} />
                  </span>
                  <span className="st-o-bar-label">{v.day}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="simk-card" aria-labelledby="st-r-passes">
            <h2 id="st-r-passes">Passes sold</h2>
            <div className="simk-table-wrap">
              <table className="simk-table">
                <thead>
                  <tr>
                    <th scope="col">Type</th>
                    <th scope="col" data-num>
                      Sold
                    </th>
                    <th scope="col" data-num>
                      Takings
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {PASSES.map((p) => (
                    <tr key={p.name}>
                      <th scope="row">
                        {p.name}
                        <br />
                        <span className="simk-muted">{p.note}</span>
                      </th>
                      <td data-num>{n(p.count)}</td>
                      <td data-num>{usd(p.cents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="simk-stack">
          <section className="simk-card" aria-labelledby="st-r-fill">
            <h2 id="st-r-fill">How full classes ran</h2>
            <p>Seats booked as a share of capacity.</p>
            <ul className="st-o-meters">
              {CLASS_FILL.map((c) => (
                <li key={c.name}>
                  <span className="st-o-meter-name">
                    <strong>{c.name}</strong>
                    <small className="simk-muted">{c.note}</small>
                  </span>
                  <span className="st-o-meter-pct">{`${c.pct}%`}</span>
                  <span className="st-o-meter" aria-hidden="true">
                    <span style={{ inlineSize: `${c.pct}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="simk-card" aria-labelledby="st-r-pages">
            <h2 id="st-r-pages">Most-viewed pages</h2>
            <div className="simk-table-wrap">
              <table className="simk-table">
                <thead>
                  <tr>
                    <th scope="col">Page</th>
                    <th scope="col" data-num>
                      Views
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {PAGES.map((p) => (
                    <tr key={p.path}>
                      <th scope="row">{p.page}</th>
                      <td data-num>{n(p.views)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="simk-muted st-o-after">
              The wall page is read most on the morning after a reset. Counted without cookies.
            </p>
          </section>
        </div>
      </div>
    </OwnerPage>
  );
}
