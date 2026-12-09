"use client";

import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import { Minus, Plus, X } from "@/components/ui/icons";
import { buildTitle, finName, padById, price, railById, usd, WOODS } from "../catalog";
import { MAX_QTY, cartTotal, lineTotal, type CartItem } from "../store";
import { Trash, PenLine } from "../icons";
import { BuildDrawing } from "./BoardOutline";
import styles from "../demo.module.css";

export function Thumb({ item, className, svgClassName }: { item: CartItem; className: string; svgClassName: string }) {
  if (item.thumb) {
    return <Image src={item.thumb} alt="" width={480} height={300} unoptimized className={className} />;
  }
  return <BuildDrawing build={item.build} className={svgClassName} />;
}

export function shortSpec(item: CartItem): string {
  const b = item.build;
  const rail = railById(b.rail);
  const pad = padById(b.pad);
  return [
    b.inlay ? `${b.inlay === 1 ? "single" : "double"} ${WOODS[WOODS[b.wood].inlay].name.toLowerCase()} inlay` : "no inlay",
    rail.color ? `${rail.name.toLowerCase()} rails` : "natural rails",
    pad.material === "cork" ? "cork pad" : `${pad.name.toLowerCase()} EVA pad`,
    `${finName(b).toLowerCase()} fins`,
    b.engraving ? `engraved “${b.engraving}”` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

type Props = {
  items: CartItem[];
  onClose: () => void;
  onQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onEdit: (id: string) => void;
  onCheckout: () => void;
  /** The item just added or updated. */
  highlight: string | null;
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function CartDrawer({ items, onClose, onQty, onRemove, onEdit, onCheckout, highlight }: Props) {
  const uid = useId();
  const panel = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, []);

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const nodes = [...(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
    if (!nodes.length) return;
    const first = nodes[0]!;
    const last = nodes[nodes.length - 1]!;
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === title.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  const total = cartTotal(items);

  return (
    <>
      <button type="button" className={styles.scrim} aria-label="Close the cart" tabIndex={-1} onClick={onClose} />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={`${uid}-t`} className={styles.drawer} onKeyDown={onKeyDown}>
        <div className={styles.drawerHead}>
          <h3 id={`${uid}-t`} ref={title} tabIndex={-1} className={styles.drawerTitle}>
            Your cart
          </h3>
          <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Close the cart">
            <X aria-hidden="true" strokeWidth={1.75} />
          </button>
        </div>
        <div className={styles.drawerBody}>
          {items.length === 0 ? (
            <div className={styles.empty}>
              <p>No boards yet. Build one, then add it here.</p>
              <button type="button" className={`${styles.btn} ${styles.btnGhost}`} onClick={onClose}>
                Back to the board
              </button>
            </div>
          ) : (
            <ul className={styles.items}>
              {items.map((it) => (
                <li key={it.id} className={styles.item} data-new={highlight === it.id ? "" : undefined}>
                  <Thumb item={it} className={styles.thumb} svgClassName={styles.thumbSvg} />
                  <div>
                    <p className={styles.itemTitle}>{buildTitle(it.build)}</p>
                    <p className={styles.itemSpec}>{shortSpec(it)}</p>
                    <div className={styles.itemRow}>
                      <div className={styles.qty} role="group" aria-label={`Quantity of ${buildTitle(it.build)}`}>
                        <button type="button" aria-label="One fewer" disabled={it.qty <= 1} onClick={() => onQty(it.id, it.qty - 1)}>
                          <Minus aria-hidden="true" strokeWidth={1.75} />
                        </button>
                        <output aria-live="polite" aria-label="Quantity">
                          {it.qty}
                        </output>
                        <button type="button" aria-label="One more" disabled={it.qty >= MAX_QTY} onClick={() => onQty(it.id, it.qty + 1)}>
                          <Plus aria-hidden="true" strokeWidth={1.75} />
                        </button>
                      </div>
                      <span className={styles.itemPrice}>
                        {usd(lineTotal(it))}
                        {it.qty > 1 ? <span className={styles.srOnly}> ({usd(price(it.build))} each)</span> : null}
                      </span>
                    </div>
                    <div className={styles.itemActions}>
                      <button type="button" className={styles.linkBtn} onClick={() => onEdit(it.id)}>
                        <PenLine />
                        Edit build<span className={styles.srOnly}>: {buildTitle(it.build)}</span>
                      </button>
                      <button type="button" className={styles.linkBtn} onClick={() => onRemove(it.id)}>
                        <Trash />
                        Remove<span className={styles.srOnly}>: {buildTitle(it.build)}</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length ? (
          <div className={styles.drawerFoot}>
            <p className={styles.subtotal}>
              <span>Subtotal</span>
              <strong>{usd(total)}</strong>
            </p>
            <p className={styles.note}>Delivery or workshop pickup is chosen at checkout.</p>
            <button type="button" className={`${styles.btn} ${styles.btnPrimary} ${styles.btnBlock}`} onClick={onCheckout}>
              Check out
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}
