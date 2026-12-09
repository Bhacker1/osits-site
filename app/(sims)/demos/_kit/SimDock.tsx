"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, Check, SquarePen, X } from "@/components/ui/icons";
import { Mark } from "@/components/brand/Mark";
import { brand as studio } from "@/content/brand";
import { useBrand, useDockState } from "./store";

/**
 * The studio's one piece of chrome on a simulation: a small dock at the
 * bottom of the screen. It says what this is, switches between the customer
 * side and the owner side, and opens the dialog where a visitor can put
 * their own name on the site.
 */
export function SimDock() {
  const { sim, unseen, notice, dismissNotice, markSeen, reset } = useDockState();
  const brand = useBrand();
  const pathname = usePathname();
  const ownerBase = `${sim.base}/owner`;
  const onOwner = pathname === ownerBase || pathname.startsWith(`${ownerBase}/`);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  const nameId = useId();
  const titleId = useId();

  // Looking at the owner side clears the "something new" dot.
  useEffect(() => {
    if (onOwner && (unseen > 0 || notice)) markSeen();
  }, [onOwner, unseen, notice, markSeen]);

  function open(focusName: boolean) {
    setDraft(brand.renamed ? brand.name : "");
    dialogRef.current?.showModal();
    if (focusName) nameRef.current?.focus();
  }
  function close() {
    dialogRef.current?.close();
  }

  return (
    <>
      {notice && !onOwner ? (
        <div className="simk-notice" role="status">
          <span className="simk-notice-dot" aria-hidden="true" />
          <p>
            {notice.text}{" "}
            <Link href={ownerBase} className="simk-notice-link">
              See it on the owner&rsquo;s side
              <ArrowRight aria-hidden="true" strokeWidth={2} />
            </Link>
          </p>
          <button type="button" className="simk-notice-x" onClick={dismissNotice} aria-label="Dismiss">
            <X aria-hidden="true" strokeWidth={2} />
          </button>
        </div>
      ) : null}

      <aside className="simk-dock" aria-label="Simulation controls">
        <button type="button" className="simk-dock-about" onClick={() => open(false)} aria-haspopup="dialog">
          <Mark size={24} />
          <span>Simulation</span>
        </button>

        <nav className="simk-dock-sides" aria-label="Which side of the site">
          <Link href={sim.base} aria-current={onOwner ? undefined : "true"}>
            Customer
          </Link>
          <Link href={ownerBase} aria-current={onOwner ? "true" : undefined}>
            Owner
            {unseen > 0 && !onOwner ? (
              <span className="simk-dock-badge">
                <span className="sr-only">, {unseen} new</span>
              </span>
            ) : null}
          </Link>
        </nav>

        <button type="button" className="simk-dock-name" onClick={() => open(true)} aria-haspopup="dialog">
          <SquarePen aria-hidden="true" strokeWidth={1.75} />
          <span className="simk-dock-name-long">Try your name</span>
          <span className="simk-dock-name-short" aria-hidden="true">
            Name
          </span>
        </button>
      </aside>

      <dialog
        ref={dialogRef}
        className="simk-dialog"
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="simk-dialog-body">
          <button type="button" className="simk-dialog-x" onClick={close} aria-label="Close">
            <X aria-hidden="true" strokeWidth={2} />
          </button>

          <p className="simk-dialog-eyebrow">
            <Mark size={24} tone="day" />
            <span>A simulation by {studio.name}</span>
          </p>
          <h2 id={titleId} className="simk-dialog-title">
            The site works. The business is made up.
          </h2>
          <p className="simk-dialog-text">
            {sim.name} is {sim.kind} I invented so you can try a finished website from both sides: what a customer
            sees, and what the owner sees. Every page, form and checkout step works. Nothing you type leaves this
            browser tab, and nothing is charged.
          </p>

          <form
            className="simk-rename"
            onSubmit={(e) => {
              e.preventDefault();
              brand.setName(draft);
              close();
            }}
          >
            <label htmlFor={nameId} className="simk-rename-label">
              Try it with your business name
            </label>
            <div className="simk-rename-row">
              <input
                ref={nameRef}
                id={nameId}
                className="simk-rename-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={sim.name}
                maxLength={40}
                autoComplete="organization"
                enterKeyHint="done"
              />
              <button type="submit" className="simk-rename-apply">
                Apply
              </button>
            </div>

            {sim.accents.length > 0 ? (
              <fieldset className="simk-swatches">
                <legend>Color</legend>
                <SwatchButton
                  label="Original"
                  selected={brand.accent === null}
                  onSelect={() => brand.setAccent(null)}
                  color="var(--sim-accent-default, #334155)"
                />
                {sim.accents.map((accent, i) => (
                  <SwatchButton
                    key={accent.label}
                    label={accent.label}
                    selected={brand.accent === i}
                    onSelect={() => brand.setAccent(i)}
                    color={accent.value}
                  />
                ))}
              </fieldset>
            ) : null}
          </form>

          <div className="simk-dialog-tier">
            <p>
              <span className="simk-dialog-tier-label">This build</span>
              <strong>
                {sim.tier.name} package, from {sim.tier.priceLabel}
              </strong>
            </p>
            <a href="/pricing#packages" className="simk-dialog-link">
              What&rsquo;s included
            </a>
          </div>

          <div className="simk-dialog-actions">
            <a href="/contact" className="simk-dialog-cta">
              Get a site like this
              <ArrowRight aria-hidden="true" strokeWidth={2} />
            </a>
            <a href="/demos" className="simk-dialog-link">
              All live demos
            </a>
            <button
              type="button"
              className="simk-dialog-link"
              onClick={() => {
                reset();
                setDraft("");
                close();
              }}
            >
              Start over
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function SwatchButton({
  label,
  color,
  selected,
  onSelect,
}: {
  label: string;
  color: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className="simk-swatch"
      aria-pressed={selected}
      onClick={onSelect}
      style={{ ["--swatch" as string]: color }}
    >
      <span className="simk-swatch-dot" aria-hidden="true">
        {selected ? <Check strokeWidth={2.5} /> : null}
      </span>
      {label}
    </button>
  );
}
