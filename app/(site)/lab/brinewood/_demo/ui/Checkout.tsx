"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowLeft, CircleAlert } from "@/components/ui/icons";
import { BRAND } from "../tokens";
import { SHIPPING, buildCode, buildTitle, leadLine, price, specRows, usd } from "../catalog";
import { cartCount, cartTotal, lineTotal, type CartItem, type Contact, type Delivery, type Order } from "../store";
import { Store, Truck } from "../icons";
import { Thumb } from "./CartDrawer";
import { BuildDrawing } from "./BoardOutline";
import styles from "../demo.module.css";

const STATES = new Set(
  "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" "),
);

type Errors = Partial<Record<string, string>>;

function validateContact(c: Contact): Errors {
  const e: Errors = {};
  if (!c.name.trim()) e.name = "Enter your name.";
  if (!c.email.trim()) e.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim())) e.email = "Enter an email address like name@example.com.";
  if (c.phone.trim() && c.phone.replace(/\D/g, "").length < 10) e.phone = "Enter a 10-digit phone number, or leave it blank.";
  return e;
}

function validateDelivery(d: Delivery): Errors {
  const e: Errors = {};
  if (d.method !== "ship") return e;
  if (!d.street.trim()) e.street = "Enter the street address.";
  if (!d.town.trim()) e.town = "Enter the town or city.";
  if (!d.state.trim()) e.state = "Enter the state.";
  else if (!STATES.has(d.state.trim().toUpperCase())) e.state = "Use the two-letter state code, like CT.";
  if (!d.zip.trim()) e.zip = "Enter the ZIP code.";
  else if (!/^\d{5}(-\d{4})?$/.test(d.zip.trim())) e.zip = "Enter a 5-digit ZIP code, like 06475.";
  return e;
}

const LABELS: Record<string, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  street: "Street address",
  town: "Town or city",
  state: "State",
  zip: "ZIP code",
};

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: (describedBy: string | undefined) => ReactNode;
}) {
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.fieldLabel}>
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className={styles.fieldHint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className={styles.error}>
          <CircleAlert aria-hidden="true" strokeWidth={1.75} />
          {error}
        </p>
      ) : null}
      {children(describedBy)}
    </div>
  );
}

function ErrorSummary({ errors, idFor, summaryRef }: { errors: Errors; idFor: (k: string) => string; summaryRef: RefObject<HTMLDivElement | null> }) {
  const keys = Object.keys(errors);
  if (!keys.length) return null;
  return (
    <div ref={summaryRef} className={styles.summaryBox} role="alert" tabIndex={-1}>
      <h4>
        {keys.length === 1 ? "There is a problem" : `There are ${keys.length} problems`}
      </h4>
      <ul>
        {keys.map((k) => (
          <li key={k}>
            <a
              href={`#${idFor(k)}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(idFor(k))?.focus();
              }}
            >
              {LABELS[k]}: {errors[k]}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

const STEPS = ["Contact", "Delivery", "Payment"] as const;

export function Checkout({
  items,
  onBack,
  onPlace,
  titleRef,
}: {
  items: CartItem[];
  onBack: () => void;
  onPlace: (order: Order) => void;
  titleRef: RefObject<HTMLHeadingElement | null>;
}) {
  const uid = `bw${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const idFor = (k: string) => `${uid}-${k}`;
  const [step, setStep] = useState(0);
  const [contact, setContact] = useState<Contact>({ name: "", email: "", phone: "" });
  const [delivery, setDelivery] = useState<Delivery>({ method: "ship", street: "", town: "", state: "", zip: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const subtotal = cartTotal(items);
  const boards = cartCount(items);
  const shipping = step >= 1 && delivery.method === "ship" ? SHIPPING * boards : 0;
  const total = subtotal + shipping;

  // After a failed submit, focus the error summary; after a step change, its heading.
  useEffect(() => {
    if (attempt) summaryRef.current?.focus();
  }, [attempt]);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    stepRef.current?.focus();
  }, [step]);

  function next(e: React.FormEvent) {
    e.preventDefault();
    const errs = step === 0 ? validateContact(contact) : step === 1 ? validateDelivery(delivery) : {};
    setErrors(errs);
    if (Object.keys(errs).length) {
      setAttempt((a) => a + 1);
      return;
    }
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    const n = 1000 + Math.floor(Math.random() * 9000);
    onPlace({
      number: `${n}`,
      items,
      contact,
      delivery,
      subtotal,
      shipping: delivery.method === "ship" ? SHIPPING * boards : 0,
      total: subtotal + (delivery.method === "ship" ? SHIPPING * boards : 0),
    });
  }

  const input = (k: keyof Contact | keyof Delivery, value: string, set: (v: string) => void, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field id={idFor(k)} label={LABELS[k]!} error={errors[k]} hint={extra.title}>
      {(describedBy) => (
        <input
          id={idFor(k)}
          className={styles.input}
          value={value}
          onChange={(e) => set(e.target.value)}
          aria-invalid={errors[k] ? true : undefined}
          aria-describedby={describedBy}
          {...extra}
          title={undefined}
        />
      )}
    </Field>
  );

  return (
    <div className={styles.checkout}>
      <div className={styles.coHead}>
        <span className={styles.brand}>
          <span className={styles.brandMark}>{BRAND.short}</span>
          <span className={styles.brandSub}>Checkout</span>
        </span>
        <button type="button" className={styles.linkBtn} onClick={onBack}>
          <ArrowLeft aria-hidden="true" strokeWidth={1.75} />
          Back to the store
        </button>
      </div>
      <div className={styles.coBody}>
        <div>
          <h3 ref={titleRef} tabIndex={-1} className={styles.coTitle}>
            Checkout
          </h3>
          <ol className={styles.stepper} aria-label="Checkout steps">
            {STEPS.map((s, i) => (
              <li key={s} data-state={i < step ? "done" : i === step ? "current" : "todo"} aria-current={i === step ? "step" : undefined}>
                {i + 1}. {s}
                {i < step ? <span className={styles.srOnly}> (done)</span> : null}
              </li>
            ))}
          </ol>

          <form className={styles.form} onSubmit={next} noValidate>
            <h4 ref={stepRef} tabIndex={-1} className={styles.fieldLabel} style={{ fontSize: "1.25rem", outline: "none" }}>
              {STEPS[step]}
            </h4>
            <ErrorSummary errors={errors} idFor={idFor} summaryRef={summaryRef} />

            {step === 0 ? (
              <div className={styles.formGrid}>
                {input("name", contact.name, (v) => setContact({ ...contact, name: v }), { autoComplete: "name" })}
                <div className={`${styles.formGrid} ${styles.formGrid2}`}>
                  {input("email", contact.email, (v) => setContact({ ...contact, email: v }), {
                    type: "email",
                    autoComplete: "email",
                    inputMode: "email",
                    title: "For the order confirmation. Nothing is sent from this demo.",
                  })}
                  {input("phone", contact.phone, (v) => setContact({ ...contact, phone: v }), {
                    type: "tel",
                    autoComplete: "tel",
                    inputMode: "tel",
                    title: "Optional. For the freight company.",
                  })}
                </div>
              </div>
            ) : null}

            {step === 1 ? (
              <>
                <fieldset className={styles.choice} style={{ border: 0, padding: 0, margin: 0 }}>
                  <legend className={styles.srOnly}>How should it reach you?</legend>
                  {(
                    [
                      { id: "ship", title: `Ship it: ${usd(SHIPPING)} a board`, body: "By freight in a padded crate, anywhere in the lower 48.", Icon: Truck },
                      { id: "pickup", title: "Pick it up: free", body: `From the workshop. ${BRAND.address}.`, Icon: Store },
                    ] as const
                  ).map((o) => (
                    <label key={o.id} className={`${styles.option} ${styles.choiceOpt}`}>
                      <input
                        type="radio"
                        name={`${uid}-method`}
                        className={styles.radio}
                        checked={delivery.method === o.id}
                        onChange={() => {
                          setDelivery({ ...delivery, method: o.id });
                          setErrors({});
                        }}
                      />
                      <o.Icon />
                      <span className={styles.optionText}>
                        <span className={styles.optionName}>{o.title}</span>
                        <span className={styles.optionMeta}>{o.body}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
                {delivery.method === "ship" ? (
                  <div className={styles.formGrid}>
                    {input("street", delivery.street, (v) => setDelivery({ ...delivery, street: v }), { autoComplete: "street-address" })}
                    <div className={`${styles.formGrid} ${styles.formGrid3}`}>
                      {input("town", delivery.town, (v) => setDelivery({ ...delivery, town: v }), { autoComplete: "address-level2" })}
                      {input("state", delivery.state, (v) => setDelivery({ ...delivery, state: v }), {
                        autoComplete: "address-level1",
                        maxLength: 2,
                        title: "Two letters, like CT.",
                      })}
                      {input("zip", delivery.zip, (v) => setDelivery({ ...delivery, zip: v }), {
                        autoComplete: "postal-code",
                        inputMode: "numeric",
                      })}
                    </div>
                  </div>
                ) : (
                  <p className={styles.note}>We’ll email you when it’s ready to collect. The address above is a placeholder.</p>
                )}
              </>
            ) : null}

            {step === 2 ? (
              <>
                <div className={styles.demoPay}>
                  <strong>Demo: nothing is charged and no payment details are taken.</strong>
                  <p>
                    {BRAND.name} is a fictional workshop, so this store has no card form. A real store would hand payment to a provider such as Stripe here.
                  </p>
                </div>
                <dl className={styles.reviewList}>
                  <div>
                    <dt className={styles.srOnly}>Contact</dt>
                    <dd>
                      {contact.name} · {contact.email}
                      {contact.phone ? ` · ${contact.phone}` : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className={styles.srOnly}>Delivery</dt>
                    <dd>
                      {delivery.method === "ship"
                        ? `Ship to ${delivery.street}, ${delivery.town}, ${delivery.state.toUpperCase()} ${delivery.zip}`
                        : "Pick up at the workshop"}
                    </dd>
                  </div>
                </dl>
              </>
            ) : null}

            <div className={styles.formActions}>
              <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>
                {step === 0 ? "Continue to delivery" : step === 1 ? "Continue to payment" : `Place demo order · ${usd(total)}`}
              </button>
              {step > 0 ? (
                <button
                  type="button"
                  className={styles.linkBtn}
                  onClick={() => {
                    setErrors({});
                    setStep(step - 1);
                  }}
                >
                  Back to {STEPS[step - 1]!.toLowerCase()}
                </button>
              ) : null}
            </div>
          </form>
        </div>

        <aside className={styles.coSummary} aria-label="Order summary">
          <h4>Order summary</h4>
          <ul className={styles.sumItems}>
            {items.map((it) => (
              <li key={it.id} className={styles.sumItem}>
                <Thumb item={it} className={styles.thumb} svgClassName={styles.thumbSvg} />
                <span>
                  {buildTitle(it.build)}
                  {it.qty > 1 ? ` × ${it.qty}` : ""}
                </span>
                <span className={styles.itemPrice}>{usd(lineTotal(it))}</span>
              </li>
            ))}
          </ul>
          <dl className={styles.totals}>
            <div>
              <dt>Subtotal</dt>
              <dd>{usd(subtotal)}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>{step === 0 ? "Next step" : delivery.method === "ship" ? usd(shipping) : "Free pickup"}</dd>
            </div>
            <div className={styles.total}>
              <dt>Total</dt>
              <dd>{usd(total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------- confirmation */

export function Confirmation({ order, onDone, titleRef }: { order: Order; onDone: () => void; titleRef: RefObject<HTMLHeadingElement | null> }) {
  return (
    <div className={styles.checkout}>
      <div className={styles.coHead}>
        <span className={styles.brand}>
          <span className={styles.brandMark}>{BRAND.short}</span>
          <span className={styles.brandSub}>Order</span>
        </span>
      </div>
      <div className={styles.done}>
        <div className={styles.doneBanner}>
          <p className={styles.eyebrow}>Demo order No. {order.number}</p>
          <h3 ref={titleRef} tabIndex={-1} className={styles.coTitle}>
            Thank you, {order.contact.name.split(" ")[0]}.
          </h3>
          <p className={styles.lede}>
            {order.delivery.method === "ship"
              ? `Your ${order.items.length === 1 ? "board" : "boards"} would ship to ${order.delivery.town}, ${order.delivery.state.toUpperCase()}.`
              : "You’d collect from the workshop."}{" "}
            Here’s the build sheet the workshop would work from.
          </p>
          <div className={styles.demoPay}>
            <strong>This was a demo. Nothing was charged, nothing was ordered, and no email was sent.</strong>
            <p>{BRAND.name} is a fictional workshop, invented to show how a store like this could work.</p>
          </div>
        </div>

        {order.items.map((it, i) => (
          <article key={it.id} className={styles.sheet} aria-labelledby={`sheet-${it.id}`}>
            <div className={styles.sheetHead}>
              <h4 id={`sheet-${it.id}`} className={styles.sheetTitle}>
                Build sheet {i + 1}: {buildTitle(it.build)}
              </h4>
              <span className={styles.mono} style={{ fontSize: "0.8125rem" }}>
                {buildCode(it.build)}
              </span>
            </div>
            <div className={styles.sheetBody}>
              {it.thumb ? (
                <Image src={it.thumb} alt={`The finished board as configured: ${buildTitle(it.build)}.`} width={480} height={300} unoptimized className={styles.sheetImg} />
              ) : (
                <BuildDrawing build={it.build} className={styles.sheetSvg} />
              )}
              <dl className={styles.spec}>
                {specRows(it.build).map((r) => (
                  <div key={r.label}>
                    <dt>{r.label}</dt>
                    <dd>{r.value}</dd>
                  </div>
                ))}
                <div>
                  <dt>Quantity</dt>
                  <dd>{it.qty}</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>
                    {usd(price(it.build))}
                    {it.qty > 1 ? ` each, ${usd(lineTotal(it))} in all` : ""}
                  </dd>
                </div>
                <div>
                  <dt>Lead time</dt>
                  <dd>{leadLine(it.build)}</dd>
                </div>
              </dl>
            </div>
          </article>
        ))}

        <dl className={`${styles.totals} ${styles.coSummary}`}>
          <div>
            <dt>Subtotal</dt>
            <dd>{usd(order.subtotal)}</dd>
          </div>
          <div>
            <dt>{order.delivery.method === "ship" ? "Freight" : "Workshop pickup"}</dt>
            <dd>{order.shipping ? usd(order.shipping) : "Free"}</dd>
          </div>
          <div className={styles.total}>
            <dt>Total (not charged)</dt>
            <dd>{usd(order.total)}</dd>
          </div>
        </dl>
        <div>
          <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={onDone}>
            Back to the workshop
          </button>
        </div>
      </div>
    </div>
  );
}
