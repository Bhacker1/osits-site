"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { SimPay } from "../../_kit/SimPay";
import { BrandName, money, simCode, useAnnounce, useSim, useSimInfo } from "../../_kit/store";
import type { Pass, PassType, Rate, State } from "../state";
import { PASSES, PASS_ORDER, RATES, SHOES_CENTS, nextPlaced, waiverFor } from "./data";

const RATE_ORDER: Rate[] = ["adult", "student", "youth"];

export function PassShop() {
  const [data, update] = useSim<State>();
  const { base } = useSimInfo();
  const announce = useAnnounce();
  const uid = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const [type, setType] = useState<PassType>("day");
  const [rate, setRate] = useState<Rate>("adult");
  const [shoes, setShoes] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bought, setBought] = useState<Pass | null>(null);

  const pass = PASSES[type];
  const cents = pass.cents[rate] + (type === "day" && shoes ? SHOES_CENTS : 0);

  function buy(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const code = `ST-${simCode()}`;
    const p: Pass = {
      id: `p-${code}`,
      code,
      type,
      rate,
      shoes: type === "day" && shoes,
      name: name.trim(),
      email: email.trim(),
      cents,
      checkedIn: false,
      placed: nextPlaced(data),
      yours: true,
    };
    update((d) => ({ ...d, passes: [...d.passes, p] }));
    announce(`${pass.name} ${code} for ${p.name} is on today’s front desk list.`);
    setBought(p);
    requestAnimationFrame(() => cardRef.current?.focus());
  }

  if (bought) {
    const b = PASSES[bought.type];
    const onFile = waiverFor(data.waivers, bought.name);
    return (
      <div className="st-bought" ref={cardRef} tabIndex={-1} aria-labelledby={`${uid}-card`}>
        <div className="st-pass-card">
          <div className="st-pass-card-top">
            <span className="st-pass-card-brand">
              <BrandName />
            </span>
            <span>{b.name}</span>
          </div>
          <p className="st-label">Pass code</p>
          <p id={`${uid}-card`} className="st-pass-code">
            {bought.code}
          </p>
          <dl className="st-receipt">
            <div>
              <dt>Name</dt>
              <dd>{bought.name}</dd>
            </div>
            <div>
              <dt>Rate</dt>
              <dd>{`${RATES[bought.rate].label}${bought.shoes ? ", rental shoes included" : ""}`}</dd>
            </div>
            <div>
              <dt>Paid</dt>
              <dd>{`${money(bought.cents)}${b.per ? `, then ${money(bought.cents)} ${b.per}` : ""}`}</dd>
            </div>
            <div>
              <dt>Terms</dt>
              <dd>{b.terms}</dd>
            </div>
          </dl>
          <p className="st-pass-card-foot">At the desk, give your name or read out the code. A copy went to {bought.email}.</p>
        </div>
        <div className="st-bought-next">
          {onFile ? (
            <p>Your waiver is on file, so you can walk straight in.</p>
          ) : (
            <p>
              One more thing before you climb: the waiver.{" "}
              <Link href={`${base}/first-visit#waiver`}>Sign it online</Link> and the desk will see it.
            </p>
          )}
          <button
            type="button"
            className="st-btn"
            onClick={() => {
              setBought(null);
              setShoes(false);
            }}
          >
            Buy another pass
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="st-shop" onSubmit={buy} aria-labelledby={`${uid}-h`}>
      <h2 id={`${uid}-h`} className="st-h2">
        Buy a pass online
      </h2>

      <fieldset className="st-choice">
        <legend className="st-step">
          <span aria-hidden="true">1</span> Pass
        </legend>
        <div className="st-choice-grid">
          {PASS_ORDER.map((t) => (
            <label key={t} className="st-option">
              <input type="radio" name="pass" value={t} checked={type === t} onChange={() => setType(t)} />
              <span className="st-option-name">{PASSES[t].name}</span>
              <span className="st-option-price">
                {money(PASSES[t].cents[rate], { trim: true })}
                {PASSES[t].per ? <small>{` ${PASSES[t].per}`}</small> : null}
              </span>
              <span className="st-option-note">{PASSES[t].terms}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="st-choice">
        <legend className="st-step">
          <span aria-hidden="true">2</span> Rate
        </legend>
        <div className="st-choice-row">
          {RATE_ORDER.map((r) => (
            <label key={r} className="st-option st-option-sm">
              <input type="radio" name="rate" value={r} checked={rate === r} onChange={() => setRate(r)} />
              <span className="st-option-name">{RATES[r].label}</span>
              <span className="st-option-note">{RATES[r].note}</span>
            </label>
          ))}
        </div>
        {type === "day" ? (
          <label className="st-check">
            <input type="checkbox" checked={shoes} onChange={(e) => setShoes(e.target.checked)} />
            <span>{`Add rental shoes, ${money(SHOES_CENTS, { trim: true })}`}</span>
          </label>
        ) : null}
      </fieldset>

      <fieldset className="st-choice">
        <legend className="st-step">
          <span aria-hidden="true">3</span> Whose pass
        </legend>
        <div className="st-two">
          <div className="st-field">
            <label htmlFor={`${uid}-name`}>Name of the climber</label>
            <input
              id={`${uid}-name`}
              className="st-input"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="st-field">
            <label htmlFor={`${uid}-email`}>Email for the receipt</label>
            <input
              id={`${uid}-email`}
              className="st-input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
      </fieldset>

      <SimPay amount={money(cents)} label="Pay">
        <p className="st-shop-sum">
          {`${pass.name}, ${RATES[rate].label.toLowerCase()}${type === "day" && shoes ? ", with rental shoes" : ""}`}
          {pass.per ? `. Renews monthly at ${money(pass.cents[rate])}; stop any time with seven days’ notice.` : "."}
        </p>
      </SimPay>
    </form>
  );
}
