"use client";

import { useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { Check, CircleAlert } from "@/components/ui/icons";
import {
  ENGRAVING_MAX,
  ENGRAVING_PRICE,
  FIN_MATS,
  FIN_SETUPS,
  INLAYS,
  MODELS,
  MODEL_IDS,
  PADS,
  RAILS,
  WOODS,
  WOOD_IDS,
  buildCode,
  finDelta,
  inlayName,
  leadLine,
  parseBuildCode,
  price,
  priceLines,
  railById,
  padById,
  sanitizeEngraving,
  usd,
  woodSwatch,
  type Build,
} from "../catalog";
import { Copy } from "../icons";
import { BRAND } from "../tokens";
import { BoardOutline } from "./BoardOutline";
import { PriceRoll } from "./PriceRoll";
import styles from "../demo.module.css";

const plus = (n: number) => (n ? `+${usd(n)}` : "Included");

function Group({ num, legend, value, children, id }: { num: string; legend: string; value?: string; children: ReactNode; id?: string }) {
  return (
    <fieldset className={styles.group} id={id}>
      <legend className={styles.legend}>
        <span className={styles.legendNum} aria-hidden="true">
          {num}
        </span>
        <span>{legend}</span>
        {value ? (
          <span className={styles.legendValue} aria-hidden="true">
            {value}
          </span>
        ) : null}
      </legend>
      {children}
    </fieldset>
  );
}

function Radio({
  name,
  checked,
  onChange,
  className,
  children,
  describedBy,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  className?: string;
  children: ReactNode;
  describedBy?: string;
}) {
  return (
    <label className={`${styles.option} ${className ?? ""}`}>
      <input
        type="radio"
        name={name}
        className={styles.radio}
        checked={checked}
        onChange={onChange}
        aria-describedby={describedBy}
      />
      {children}
    </label>
  );
}

/** Inlay glyph: none, one stripe, two stripes. */
function InlayGlyph({ count }: { count: number }) {
  return (
    <svg viewBox="0 0 38 14" className={styles.segGlyph} aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="37" height="13" rx="6.5" fill="none" stroke="currentColor" />
      {count === 1 ? <rect x="2" y="6" width="34" height="2" fill="currentColor" /> : null}
      {count === 2 ? (
        <>
          <rect x="2" y="3.5" width="34" height="1.6" fill="currentColor" />
          <rect x="2" y="8.9" width="34" height="1.6" fill="currentColor" />
        </>
      ) : null}
    </svg>
  );
}

type Props = {
  build: Build;
  onChange: (patch: Partial<Build>) => void;
  onAdd: () => void;
  adding: boolean;
  editing: boolean;
  onStopEditing: () => void;
  onEngraveFocus: () => void;
  announce: (msg: string) => void;
  titleRef: RefObject<HTMLHeadingElement | null>;
  addRef: RefObject<HTMLButtonElement | null>;
};

export function Configurator({ build, onChange, onAdd, adding, editing, onStopEditing, onEngraveFocus, announce, titleRef, addRef }: Props) {
  const uid = `bw${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const name = (k: string) => `${uid}-${k}`;
  const [dropped, setDropped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);
  const [loadText, setLoadText] = useState("");
  const [loadError, setLoadError] = useState("");
  const codeInput = useRef<HTMLInputElement>(null);
  const code = buildCode(build);
  const total = price(build);

  async function copyCode(input: HTMLInputElement | null) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(code);
      ok = true;
    } catch {
      if (input) {
        input.select();
        ok = document.execCommand("copy");
      }
    }
    setCopied(ok);
    announce(ok ? "Build code copied." : "Couldn’t copy. The code is selected; copy it with your keyboard.");
    if (ok) window.setTimeout(() => setCopied(false), 2200);
  }

  function load(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseBuildCode(loadText);
    if (!parsed) {
      setLoadError("That isn’t a Brinewood build code. Codes start with BW-, like BW-CR106-CED-I1-RNAT-PCRK-F1W.");
      return;
    }
    setLoadError("");
    setLoadText("");
    setLoadOpen(false);
    onChange(parsed);
    announce(`Build loaded: ${MODELS[parsed.model].name} in ${WOODS[parsed.wood].name.toLowerCase()}.`);
  }

  return (
    <section className={styles.panel} data-bw-section="build" aria-labelledby={`${uid}-title`}>
      <div className={styles.panelHead}>
        <p className={styles.eyebrow}>Build yours</p>
        <h3 id={`${uid}-title`} ref={titleRef} tabIndex={-1} className={styles.panelTitle}>
          Build your board
        </h3>
        <p className={styles.lede}>
          {BRAND.line} Pick a shape and everything that goes on it. The board and the price follow along.
        </p>
      </div>

      <div className={styles.groups}>
        <Group num="01" legend="Model" value={`${MODELS[build.model].name} ${MODELS[build.model].length}`}>
          <div className={styles.models}>
            {MODEL_IDS.map((id) => {
              const m = MODELS[id];
              return (
                <Radio key={id} name={name("model")} checked={build.model === id} onChange={() => onChange({ model: id })} className={styles.model}>
                  <span className={styles.modelTop}>
                    <span className={styles.modelName}>{m.name}</span>
                    <span className={styles.modelLen}>
                      {m.length} × {m.width}
                    </span>
                    <span className={styles.modelPrice}>{usd(m.base)}</span>
                  </span>
                  <BoardOutline model={id} shared className={styles.modelShape} />
                  <span className={styles.optionMeta}>
                    {m.shapeLine}. {m.forWhat}
                  </span>
                </Radio>
              );
            })}
          </div>
        </Group>

        <Group num="02" legend="Deck wood" value={WOODS[build.wood].name}>
          <div className={styles.woods}>
            {WOOD_IDS.map((id) => {
              const w = WOODS[id];
              return (
                <Radio key={id} name={name("wood")} checked={build.wood === id} onChange={() => onChange({ wood: id })} className={styles.wood}>
                  <span className={styles.woodChip} style={{ background: woodSwatch(id) }} aria-hidden="true" />
                  <span className={styles.optionText}>
                    <span className={styles.optionName}>{w.name}</span>
                    <span className={styles.optionMeta}>{w.note}</span>
                  </span>
                  <span className={styles.delta}>{plus(w.delta)}</span>
                </Radio>
              );
            })}
          </div>
        </Group>

        <Group num="03" legend="Inlay" value={inlayName(build)}>
          <div className={styles.segmented}>
            {INLAYS.map((o) => (
              <Radio key={o.count} name={name("inlay")} checked={build.inlay === o.count} onChange={() => onChange({ inlay: o.count })} className={styles.seg}>
                <InlayGlyph count={o.count} />
                <span className={styles.optionName}>{o.name}</span>
                <span className={styles.delta}>{plus(o.delta)}</span>
              </Radio>
            ))}
          </div>
          {build.inlay ? (
            <p className={styles.note} style={{ marginTop: "0.6rem" }}>
              In {WOODS[WOODS[build.wood].inlay].name.toLowerCase()}, to stand out against {WOODS[build.wood].name.toLowerCase()}.
            </p>
          ) : null}
        </Group>

        <Group num="04" legend="Rails" value={railById(build.rail).name}>
          <div className={styles.chips}>
            {RAILS.map((r) => (
              <Radio key={r.id} name={name("rail")} checked={build.rail === r.id} onChange={() => onChange({ rail: r.id })} className={styles.chip}>
                <span className={styles.dot} style={{ background: r.color ?? woodSwatch(build.wood) }} aria-hidden="true" />
                <span className={styles.optionText}>
                  <span className={styles.optionName}>{r.name}</span>
                  <span className={styles.optionMeta}>{plus(r.delta)}</span>
                </span>
              </Radio>
            ))}
          </div>
        </Group>

        <Group num="05" legend="Traction pad" value={padById(build.pad).material === "cork" ? "Cork" : `${padById(build.pad).name} EVA`}>
          <div className={styles.chips}>
            {PADS.map((p) => (
              <Radio key={p.id} name={name("pad")} checked={build.pad === p.id} onChange={() => onChange({ pad: p.id })} className={styles.chip}>
                <span
                  className={styles.dot}
                  style={{
                    background:
                      p.material === "cork"
                        ? `radial-gradient(circle at 30% 30%, #d8b07a 0 2px, transparent 3px), radial-gradient(circle at 70% 60%, #8f6235 0 2px, transparent 3px), ${p.color}`
                        : p.color,
                  }}
                  aria-hidden="true"
                />
                <span className={styles.optionText}>
                  <span className={styles.optionName}>{p.material === "cork" ? "Cork" : `${p.name} EVA`}</span>
                  <span className={styles.optionMeta}>{plus(p.delta)}</span>
                </span>
              </Radio>
            ))}
          </div>
        </Group>

        <Group num="06" legend="Fins" value={`${FIN_SETUPS.find((f) => f.id === build.fins)!.name}, ${build.finMat}`}>
          <div className={styles.finRows}>
            <div>
              <p className={styles.subLabel} id={`${uid}-setup`}>
                Setup
              </p>
              <div className={styles.segmented} role="radiogroup" aria-labelledby={`${uid}-setup`}>
                {FIN_SETUPS.map((f) => (
                  <Radio key={f.id} name={name("fins")} checked={build.fins === f.id} onChange={() => onChange({ fins: f.id })} className={styles.seg}>
                    <span className={styles.optionName}>{f.name}</span>
                    <span className={styles.optionMeta}>{f.detail}</span>
                    <span className={styles.delta}>{plus(finDelta(f.id, "wood"))}</span>
                  </Radio>
                ))}
              </div>
            </div>
            <div>
              <p className={styles.subLabel} id={`${uid}-finmat`}>
                Material
              </p>
              <div className={styles.segmented} role="radiogroup" aria-labelledby={`${uid}-finmat`}>
                {FIN_MATS.map((f) => (
                  <Radio key={f.id} name={name("finmat")} checked={build.finMat === f.id} onChange={() => onChange({ finMat: f.id })} className={styles.seg}>
                    <span className={styles.optionName}>{f.name}</span>
                    <span className={styles.delta}>{plus(finDelta(build.fins, f.id) - finDelta(build.fins, "wood"))}</span>
                  </Radio>
                ))}
              </div>
            </div>
          </div>
        </Group>

        <div className={styles.group} data-bw-section="engrave" id={`${uid}-engrave`}>
          <div className={styles.field}>
            <div className={styles.fieldRow}>
              <label htmlFor={`${uid}-engraving`} className={styles.legend} style={{ float: "none", marginBottom: 0 }}>
                <span className={styles.legendNum} aria-hidden="true">
                  07
                </span>
                <span>Engraving</span>
              </label>
              <span className={styles.counter} aria-hidden="true">
                {build.engraving.length}/{ENGRAVING_MAX}
              </span>
            </div>
            <p className={styles.fieldHint} id={`${uid}-engraving-hint`}>
              Laser-burned into the deck near the tail, up to {ENGRAVING_MAX} characters. {usd(ENGRAVING_PRICE)} when there’s text.
            </p>
            <input
              id={`${uid}-engraving`}
              className={`${styles.input} ${styles.engraveInput}`}
              type="text"
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
              maxLength={ENGRAVING_MAX + 4}
              placeholder="A name, a date, a place"
              value={build.engraving}
              aria-describedby={`${uid}-engraving-hint${dropped ? ` ${uid}-engraving-note` : ""}`}
              onFocus={onEngraveFocus}
              onChange={(e) => {
                const { text, dropped: lost } = sanitizeEngraving(e.target.value);
                setDropped(lost);
                onChange({ engraving: text });
              }}
            />
            {dropped ? (
              <p className={styles.error} id={`${uid}-engraving-note`} role="status">
                <CircleAlert aria-hidden="true" strokeWidth={1.75} />
                Letters, numbers, spaces and . , ’ &amp; ! ? - / # + : only, up to {ENGRAVING_MAX}.
              </p>
            ) : null}
          </div>
        </div>

        <div className={styles.group}>
          <div className={styles.field}>
            <label htmlFor={`${uid}-code`} className={styles.fieldLabel}>
              Build code
            </label>
            <p className={styles.fieldHint} id={`${uid}-code-hint`}>
              Save it, send it to someone, or paste it back in later to load this exact board.
            </p>
            <div className={styles.codeRow}>
              <input
                id={`${uid}-code`}
                ref={codeInput}
                className={`${styles.input} ${styles.codeInput}`}
                readOnly
                value={code}
                aria-describedby={`${uid}-code-hint`}
                onFocus={(e) => e.currentTarget.select()}
              />
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={() => copyCode(codeInput.current)}>
                {copied ? <Check aria-hidden="true" strokeWidth={1.75} /> : <Copy />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <div>
              <button
                type="button"
                className={styles.linkBtn}
                aria-expanded={loadOpen}
                aria-controls={`${uid}-load`}
                onClick={() => {
                  setLoadOpen((o) => !o);
                  setLoadError("");
                }}
              >
                Load a build
              </button>
            </div>
            {loadOpen ? (
              <form id={`${uid}-load`} className={styles.loadBox} onSubmit={load} noValidate>
                <label htmlFor={`${uid}-loadinput`} className={styles.fieldLabel}>
                  Paste a build code
                </label>
                <div className={styles.codeRow}>
                  <input
                    id={`${uid}-loadinput`}
                    className={`${styles.input} ${styles.codeInput}`}
                    value={loadText}
                    autoComplete="off"
                    spellCheck={false}
                    aria-invalid={loadError ? true : undefined}
                    aria-describedby={loadError ? `${uid}-loaderror` : undefined}
                    onChange={(e) => setLoadText(e.target.value)}
                  />
                  <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>
                    Load
                  </button>
                </div>
                {loadError ? (
                  <p className={styles.error} id={`${uid}-loaderror`} role="alert">
                    <CircleAlert aria-hidden="true" strokeWidth={1.75} />
                    {loadError}
                  </p>
                ) : null}
              </form>
            ) : null}
          </div>

          <details className={styles.breakdown}>
            <summary>Price breakdown</summary>
            <dl className={styles.lines}>
              {priceLines(build).map((l) => (
                <div key={l.label}>
                  <dt>{l.label}</dt>
                  <dd>{l.amount ? usd(l.amount) : "Included"}</dd>
                </div>
              ))}
              <div>
                <dt>
                  <strong>Total</strong>
                </dt>
                <dd>
                  <strong>{usd(total)}</strong>
                </dd>
              </div>
            </dl>
          </details>
        </div>
      </div>

      {editing ? (
        <p className={styles.editing}>
          You’re changing a board that’s already in your cart.{" "}
          <button type="button" className={styles.linkBtn} onClick={onStopEditing}>
            Stop editing
          </button>
        </p>
      ) : null}

      <div className={styles.buyBar}>
        <div className={styles.buyPrice}>
          <span className={styles.buyAmount}>
            <PriceRoll value={total} />
            <span className={styles.srOnly}>{usd(total)}</span>
          </span>
          <span className={styles.buyLead}>{leadLine(build)}</span>
        </div>
        <div className={styles.buyActions}>
          <button ref={addRef} type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={onAdd} aria-disabled={adding || undefined}>
            {adding ? "Adding…" : editing ? "Update cart" : "Add to cart"}
          </button>
        </div>
      </div>
    </section>
  );
}
