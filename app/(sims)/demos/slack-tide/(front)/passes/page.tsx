import { PassShop } from "../../_ui/PassShop";
import { PASSES, PASS_ORDER, RATES, SHOES_CENTS } from "../../_ui/data";

export const metadata = { title: "Passes" };

function dollars(cents: number): string {
  return cents % 100 === 0 ? `$${cents / 100}` : `$${(cents / 100).toFixed(2)}`;
}

export default function Passes() {
  return (
    <>
      <header className="st-page-head">
        <div className="st-wrap">
          <p className="st-eyebrow">Passes and prices</p>
          <h1 className="st-h1">Passes</h1>
          <p className="st-lede">
            Pay by the visit, buy ten at once, or climb as often as you like for a monthly price. Buy online and give
            your name at the desk.
          </p>
        </div>
      </header>

      <section className="st-section" aria-labelledby="st-price-h">
        <div className="st-wrap">
          <h2 id="st-price-h" className="st-h2">
            Prices
          </h2>
          <div className="st-table-wrap">
            <table className="st-price-table">
              <thead>
                <tr>
                  <th scope="col">Pass</th>
                  <th scope="col">
                    {RATES.adult.label}{" "}
                    <small>{RATES.adult.note}</small>
                  </th>
                  <th scope="col">
                    {RATES.student.label}{" "}
                    <small>{RATES.student.note}</small>
                  </th>
                  <th scope="col">
                    {RATES.youth.label}{" "}
                    <small>{RATES.youth.note}</small>
                  </th>
                </tr>
              </thead>
              <tbody>
                {PASS_ORDER.map((t) => (
                  <tr key={t}>
                    <th scope="row">
                      {PASSES[t].name}{" "}
                      <small>{PASSES[t].terms}</small>
                    </th>
                    <td>{`${dollars(PASSES[t].cents.adult)}${PASSES[t].per ? ` ${PASSES[t].per}` : ""}`}</td>
                    <td>{`${dollars(PASSES[t].cents.student)}${PASSES[t].per ? ` ${PASSES[t].per}` : ""}`}</td>
                    <td>{`${dollars(PASSES[t].cents.youth)}${PASSES[t].per ? ` ${PASSES[t].per}` : ""}`}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">
                    Rental shoes{" "}
                    <small>Per visit, any pass</small>
                  </th>
                  <td>{dollars(SHOES_CENTS)}</td>
                  <td>{dollars(SHOES_CENTS)}</td>
                  <td>{dollars(SHOES_CENTS)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="st-muted st-after-table">
            Members get the member price on every class and bring a friend for half price on Sundays.
          </p>
        </div>
      </section>

      <section className="st-section st-band" aria-label="Buy a pass">
        <div className="st-wrap st-shop-wrap">
          <PassShop />
        </div>
      </section>
    </>
  );
}
