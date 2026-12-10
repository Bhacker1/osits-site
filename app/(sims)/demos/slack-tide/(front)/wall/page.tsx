import { WallBoard } from "../../_ui/WallBoard";

export const metadata = { title: "The wall" };

export default function Wall() {
  return (
    <>
      <header className="st-page-head">
        <div className="st-wrap">
          <p className="st-eyebrow">Wall plan</p>
          <h1 className="st-h1">The wall</h1>
          <p className="st-lede">
            Six sectors, reset one at a time on a rolling schedule. Here is how many problems are up in each circuit,
            when each sector was last reset and when it is due next.
          </p>
        </div>
      </header>
      <section className="st-section st-section-tight" aria-label="Sectors">
        <div className="st-wrap">
          <WallBoard />
        </div>
      </section>
    </>
  );
}
