import type { Metadata } from "next";
import { EMAIL, PHONE, PHONE_HREF, turnaroundPolicy } from "../../_ui/data";
import { PAGES } from "../../_ui/pages";
import { RequestForm } from "../../_ui/RequestForm";

export const metadata: Metadata = { title: PAGES.request.title, description: PAGES.request.description };

export default function RequestPage() {
  return (
    <>
      <header className="bb-pagehead">
        <div className="bb-wrap">
          <p className="bb-eyebrow">Send it ahead</p>
          <h1 className="bb-h1">Send a request</h1>
          <p className="bb-lede">
            Tell me what you’re bringing and which stop suits you. I reply by the evening before, and your things go
            to the front of the bench.
          </p>
        </div>
      </header>

      <section className="bb-sec bb-sec-tight" aria-label="Request form">
        <div className="bb-wrap bb-req">
          <RequestForm />
          <aside className="bb-req-aside" aria-labelledby="bb-req-aside-h">
            <h2 id="bb-req-aside-h" className="bb-h3">
              Good to know
            </h2>
            <ul className="bb-req-facts">
              {turnaroundPolicy.map((line) => (
                <li key={line}>{line}</li>
              ))}
              <li>No request needed: you can always just turn up at a stop.</li>
              <li>Pay at the van when you collect, cash or card.</li>
            </ul>
            <h2 className="bb-h3">Rather talk?</h2>
            <p className="bb-req-contact">
              <a href={PHONE_HREF}>{PHONE}</a>
              <br />
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
