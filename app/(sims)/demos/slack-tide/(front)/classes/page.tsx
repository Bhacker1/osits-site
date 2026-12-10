import { CLASSES } from "../../_ui/data";
import { Timetable } from "../../_ui/Timetable";
import type { ClassId } from "../../state";

export const metadata = { title: "Classes" };

const ORDER: ClassId[] = ["intro", "lab", "youth", "openset", "strength"];

export default function Classes() {
  return (
    <>
      <header className="st-page-head">
        <div className="st-wrap">
          <p className="st-eyebrow">Timetable</p>
          <h1 className="st-h1">Classes this week</h1>
          <p className="st-lede">
            Small groups with one coach. Book a seat here and pay at the desk on the day. If a class is cancelled, it
            says so below.
          </p>
        </div>
      </header>

      <section className="st-section st-section-tight" aria-label="Timetable">
        <div className="st-wrap">
          <Timetable />
        </div>
      </section>

      <section className="st-section st-band" aria-labelledby="st-kinds-h">
        <div className="st-wrap">
          <h2 id="st-kinds-h" className="st-h2">
            What each class is
          </h2>
          <dl className="st-kinds">
            {ORDER.map((id) => (
              <div key={id}>
                <dt>{CLASSES[id].name}</dt>
                <dd>
                  <span className="st-kinds-meta">{`${CLASSES[id].level} · ${CLASSES[id].price}`}</span>{" "}
                  {CLASSES[id].blurb}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
