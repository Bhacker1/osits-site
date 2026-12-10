import { ADDRESS, EMAIL, PHONE } from "../../_ui/data";
import { VisitHours } from "../../_ui/VisitHours";

export const metadata = { title: "Visit" };

const FAQ = [
  {
    q: "Do I need to book?",
    a: "Not to climb. Walk in any time we are open. Only classes need a booked seat.",
  },
  {
    q: "When is it quiet?",
    a: "Weekday mornings and early afternoons. Weekday evenings from 5:30 and Saturday afternoons are the busiest.",
  },
  {
    q: "Can I bring my kids?",
    a: "Yes. Under 14s climb with a parent or guardian who also has a pass, or come to Youth Club on their own.",
  },
  {
    q: "Is there anywhere to leave my things?",
    a: "Cubbies by the benches are free. Lockers take a quarter, which you get back.",
  },
  {
    q: "Can I watch without climbing?",
    a: "Yes, from the benches by the desk, at no charge. Please stay off the mats.",
  },
];

export default function Visit() {
  return (
    <>
      <header className="st-page-head">
        <div className="st-wrap">
          <p className="st-eyebrow">Hours and directions</p>
          <h1 className="st-h1">Visit</h1>
          <p className="st-lede">
            The grey boat shed at the end of Netloft Lane, between the ferry slip and the sail loft.
          </p>
        </div>
      </header>

      <section className="st-section st-section-tight" aria-label="Hours, address and contact">
        <div className="st-wrap st-visit-grid">
          <div>
            <h2 className="st-h3">Hours</h2>
            <VisitHours />
            <p className="st-muted">Last entry 45 minutes before closing. Holiday hours go up as a notice on the home page.</p>
          </div>
          <div className="st-visit-facts">
            <div>
              <h2 className="st-h3">Address</h2>
              <address className="st-address">
                {ADDRESS.street}
                <br />
                {ADDRESS.town}
              </address>
            </div>
            <div>
              <h2 className="st-h3">Parking</h2>
              <p>
                Free lot behind the shed with 30 spaces. After 6 pm, overflow parking on Netloft Lane is free too. Bike
                rack by the doors.
              </p>
            </div>
            <div>
              <h2 className="st-h3">Ask the desk</h2>
              <p className="st-contact">
                <a href={PHONE.href}>{PHONE.label}</a>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="st-section st-band" aria-labelledby="st-faq-h">
        <div className="st-wrap st-faq-wrap">
          <h2 id="st-faq-h" className="st-h2">
            Questions people ask
          </h2>
          <div className="st-faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
