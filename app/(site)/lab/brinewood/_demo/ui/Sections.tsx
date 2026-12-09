"use client";

import { useId, useState, type RefObject } from "react";
import { Menu, X, Clock, MapPin, Phone } from "@/components/ui/icons";
import { site } from "@/content/site";
import { MODELS, MODEL_IDS, SHIPPING, WOODS, railById, usd, type Build } from "../catalog";
import { BRAND } from "../tokens";
import { Droplet, ShoppingBag, Truck } from "../icons";
import { BoardOutline } from "./BoardOutline";
import styles from "../demo.module.css";

export type SectionId = "build" | "engrave" | "how" | "boards" | "care" | "checkout";

const NAV: { id: SectionId; label: string }[] = [
  { id: "boards", label: "Boards" },
  { id: "build", label: "Build yours" },
  { id: "how", label: "How they’re made" },
];

/* --------------------------------------------------------------- nav */

export function Nav({
  go,
  cartCount,
  onCart,
  cartRef,
}: {
  go: (id: SectionId) => void;
  cartCount: number;
  onCart: () => void;
  cartRef: RefObject<HTMLButtonElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const link = (id: SectionId, className: string, label: string) => (
    <a
      href={`#bw-${id}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        setOpen(false);
        go(id);
      }}
    >
      {label}
    </a>
  );
  return (
    <header className={styles.nav}>
      <a
        href="#bw-build"
        className={styles.brand}
        onClick={(e) => {
          e.preventDefault();
          go("build");
        }}
      >
        <span className={styles.brandMark}>{BRAND.short}</span>
        <span className={styles.brandSub}>Boardworks</span>
      </a>
      <span className={styles.fictional}>Fictional workshop · demo store</span>
      <nav aria-label="Brinewood" style={{ display: "contents" }}>
        <ul className={styles.navLinks}>
          {NAV.map((n) => (
            <li key={n.id}>{link(n.id, styles.navLink, n.label)}</li>
          ))}
        </ul>
      </nav>
      <div className={styles.navEnd}>
        <button
          ref={cartRef}
          type="button"
          className={styles.cartBtn}
          onClick={onCart}
          aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "board" : "boards"}`}
        >
          <ShoppingBag />
          <span aria-hidden="true" className={styles.cartWord}>
            Cart
          </span>
          <span className={styles.cartCount} aria-hidden="true">
            {cartCount}
          </span>
        </button>
        <button
          type="button"
          className={styles.menuBtn}
          aria-expanded={open}
          aria-controls={menuId}
          aria-label="Menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X aria-hidden="true" strokeWidth={1.75} /> : <Menu aria-hidden="true" strokeWidth={1.75} />}
        </button>
      </div>
      {open ? (
        <div id={menuId} className={styles.menuPanel}>
          <ul>
            {NAV.map((n) => (
              <li key={n.id}>{link(n.id, "", n.label)}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </header>
  );
}

/* ------------------------------------------------- how they're made */

export function howSteps(b: Build): { title: string; body: string }[] {
  const wood = WOODS[b.wood];
  const rail = railById(b.rail);
  return [
    {
      title: "Deck skin",
      body: `A 4 mm skin of ${wood.name.toLowerCase()}, ${
        wood.look.book ? "book-matched so the grain mirrors across the centre line" : "laid up one strip at a time"
      }. The clear coat goes on last, which is why the grain looks wet.`,
    },
    {
      title: "Rails",
      body: `Thin strips bent around the outline one at a time, glued, then planed by hand to a soft rail. ${
        rail.color ? `Yours are painted ${rail.name.toLowerCase()} before the clear coat.` : "Yours are left natural under the clear coat."
      }`,
    },
    {
      title: "Frame and stringer",
      body: "A spine down the middle and ribs along its length, cut from marine plywood. The holes keep it light: inside, the board is mostly air.",
    },
    {
      title: "Bottom skin",
      body: "A second skin, flat through the middle and lifted toward the nose and tail for rocker, then glassed for knocks and sand.",
    },
    {
      title: "Fin box",
      body: "Set into a solid block at the tail, so the fin comes out for travel. A small brass vent beside the pad lets the air inside settle when the sun warms the board.",
    },
  ];
}

export function How({
  build,
  activeStep,
  titleRef,
  stepsRef,
}: {
  build: Build;
  activeStep: number;
  titleRef: RefObject<HTMLHeadingElement | null>;
  stepsRef: RefObject<HTMLOListElement | null>;
}) {
  const uid = useId();
  const steps = howSteps(build);
  return (
    <section className={styles.how} data-bw-section="how" aria-labelledby={`${uid}-how`}>
      <div className={styles.howIntro}>
        <p className={styles.eyebrow}>How they’re made</p>
        <h3 id={`${uid}-how`} ref={titleRef} tabIndex={-1} className={styles.howTitle}>
          Take one apart.
        </h3>
        <p>
          Every Brinewood is hollow: a light frame, skinned in thin wood and sealed. Keep scrolling and your board comes apart, layer by layer.
        </p>
      </div>
      <ol ref={stepsRef} className={styles.steps}>
        {steps.map((s, i) => (
          <li key={s.title} className={styles.step} data-active={activeStep === i ? "" : undefined}>
            <span className={styles.stepNum} aria-hidden="true">
              {String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
            </span>
            <h4 className={styles.stepTitle}>{s.title}</h4>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ----------------------------------------------------------- boards */

export function Compare({
  titleRef,
  onPick,
}: {
  titleRef: RefObject<HTMLHeadingElement | null>;
  onPick: (model: Build["model"]) => void;
}) {
  const uid = useId();
  const rows: { label: string; value: (id: Build["model"]) => string }[] = [
    { label: "Length", value: (id) => MODELS[id].length },
    { label: "Width", value: (id) => MODELS[id].width },
    { label: "Thickness", value: (id) => MODELS[id].thick },
    { label: "Volume", value: (id) => `${MODELS[id].volumeL} L` },
    { label: "Weight", value: (id) => `${MODELS[id].weightLb} lb` },
    { label: "From", value: (id) => usd(MODELS[id].base) },
  ];
  return (
    <section className={styles.section} data-bw-section="boards" aria-labelledby={`${uid}-boards`}>
      <div className={styles.sectionHead}>
        <p className={styles.eyebrow}>The boards</p>
        <h3 id={`${uid}-boards`} ref={titleRef} tabIndex={-1} className={styles.sectionTitle}>
          Three shapes, drawn to scale.
        </h3>
        <p className={styles.lede}>Each one is built to order in any wood, with any rail, pad and fins.</p>
      </div>
      <div className={styles.compareWrap}>
        <table className={styles.compare}>
          <caption className={styles.srOnly}>Brinewood models compared</caption>
          <thead>
            <tr>
              <td />
              {MODEL_IDS.map((id) => (
                <th key={id} scope="col">
                  <span className={styles.compareModel}>
                    <span className={styles.compareName}>{MODELS[id].name}</span>
                    <BoardOutline model={id} shared className={styles.compareShape} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Shape</th>
              {MODEL_IDS.map((id) => (
                <td key={id} className={styles.compareFor}>
                  {MODELS[id].shapeLine}
                </td>
              ))}
            </tr>
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                {MODEL_IDS.map((id) => (
                  <td key={id}>{r.value(id)}</td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row">Good for</th>
              {MODEL_IDS.map((id) => (
                <td key={id} className={styles.compareFor}>
                  {MODELS[id].forWhat}
                </td>
              ))}
            </tr>
            <tr>
              <td />
              {MODEL_IDS.map((id) => (
                <td key={id}>
                  <button type="button" className={`${styles.btn} ${styles.btnGhost} ${styles.btnSmall} ${styles.compareCta}`} onClick={() => onPick(id)}>
                    Build<span className={styles.srOnly}> a {MODELS[id].name}</span>
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- care */

export function Care({ titleRef }: { titleRef: RefObject<HTMLHeadingElement | null> }) {
  const uid = useId();
  return (
    <section className={styles.section} data-bw-section="care" aria-labelledby={`${uid}-care`} style={{ background: "var(--paper2)" }}>
      <div className={styles.sectionHead}>
        <p className={styles.eyebrow}>Ordering and care</p>
        <h3 id={`${uid}-care`} ref={titleRef} tabIndex={-1} className={styles.sectionTitle}>
          Made after you order.
        </h3>
      </div>
      <div className={styles.careGrid}>
        <article className={styles.careCard}>
          <Clock aria-hidden="true" strokeWidth={1.75} />
          <h4>Lead time</h4>
          <p>Each board is started when you order it. Most take about three weeks; walnut decks and double inlays add about a week.</p>
        </article>
        <article className={styles.careCard}>
          <Truck />
          <h4>Delivery or pickup</h4>
          <p>
            Boards travel by freight in a padded crate ({usd(SHIPPING)} a board, anywhere in the lower 48), or you can collect yours from the workshop for free.
          </p>
        </article>
        <article className={styles.careCard}>
          <Droplet />
          <h4>Care</h4>
          <p>Rinse with fresh water after salt, store it out of the sun, and close the vent before you paddle. Small dings take a dab of epoxy.</p>
        </article>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- footer */

export function Footer({ go }: { go: (id: SectionId) => void }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerGrid}>
        <div>
          <p className={styles.brand} style={{ minHeight: 0 }}>
            <span className={styles.brandMark}>{BRAND.short}</span>
            <span className={styles.brandSub}>Boardworks</span>
          </p>
          <p style={{ marginTop: "0.6rem" }}>{BRAND.line}</p>
        </div>
        <ul aria-label="Store">
          {(["boards", "build", "how", "care"] as const).map((id) => (
            <li key={id}>
              <a
                href={`#bw-${id}`}
                className={styles.footerLink}
                onClick={(e) => {
                  e.preventDefault();
                  go(id);
                }}
              >
                {id === "boards" ? "The boards" : id === "build" ? "Build yours" : id === "how" ? "How they’re made" : "Ordering and care"}
              </a>
            </li>
          ))}
        </ul>
        <ul aria-label="Contact">
          <li className={styles.footerLink} style={{ gap: "0.5rem" }}>
            <MapPin aria-hidden="true" strokeWidth={1.75} size={16} />
            {BRAND.address}
          </li>
          <li className={styles.footerLink} style={{ gap: "0.5rem" }}>
            <Phone aria-hidden="true" strokeWidth={1.75} size={16} />
            {BRAND.phoneDisplay} (placeholder)
          </li>
          <li className={styles.footerLink}>{BRAND.domain}</li>
        </ul>
      </div>
      <p className={styles.footerNote}>
        {BRAND.name} is a fictional business, made up for a web design demo by {site.name}. Its boards, prices and lead times are invented, and nothing here is for sale.
      </p>
    </footer>
  );
}
