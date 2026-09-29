"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "./icons";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./LinkButton";
import { useHydrated } from "./use-hydrated";
import { cx } from "./cx";

type Props = {
  /** Dialog heading (an <h2>); the dialog is aria-labelledby it. */
  title: ReactNode;
  /** Optional line under the title; wired to aria-describedby. */
  description?: ReactNode;
  /** Trigger button content (text and/or an icon element). */
  triggerLabel: ReactNode;
  triggerVariant?: ButtonVariant;
  triggerSize?: ButtonSize;
  triggerClassName?: string;
  /**
   * Progressive enhancement: without JS the trigger is a link to this URL
   * (e.g. "/emergency"); with JS it opens the dialog instead.
   */
  fallbackHref?: string;
  /** sm 28rem · md 40rem · lg 60rem · full (edge to edge). */
  size?: "sm" | "md" | "lg" | "full";
  tone?: "night" | "day";
  closeLabel?: string;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: ReactNode;
};

/**
 * Shared modal: native <dialog> + showModal() (the browser traps focus and
 * makes the page inert). Initial focus goes to the Close button, focus returns
 * to the trigger, Esc and a backdrop click close it, the page behind is
 * scroll-locked by CSS (html:has(dialog[open]:modal)). Entry/exit use
 * @starting-style and only animate when motion is allowed.
 */
export function Dialog({
  title,
  description,
  triggerLabel,
  triggerVariant = "ghost",
  triggerSize = "md",
  triggerClassName,
  fallbackHref,
  size = "md",
  tone = "night",
  closeLabel = "Close",
  onOpenChange,
  className,
  children,
}: Props) {
  const uid = useId();
  const dialogId = `dialog-${uid}`;
  const titleId = `${dialogId}-title`;
  const descId = `${dialogId}-desc`;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const pointerDownOnBackdrop = useRef(false);
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();

  const show = useCallback(() => {
    const d = dialogRef.current;
    if (!d || d.open) return;
    d.showModal();
    closeRef.current?.focus();
    setOpen(true);
    onOpenChange?.(true);
  }, [onOpenChange]);

  const close = useCallback(() => dialogRef.current?.close(), []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClose = () => {
      setOpen(false);
      onOpenChange?.(false);
      triggerRef.current?.focus();
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, [onOpenChange]);

  const triggerClasses = buttonClasses({ variant: triggerVariant, size: triggerSize, className: triggerClassName });
  const trigger =
    fallbackHref && !hydrated ? (
      <a href={fallbackHref} className={triggerClasses}>
        {triggerLabel}
      </a>
    ) : (
      <button
        ref={(el) => {
          triggerRef.current = el;
        }}
        type="button"
        className={triggerClasses}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={show}
      >
        {triggerLabel}
      </button>
    );

  return (
    <>
      {trigger}
      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        data-size={size}
        className={cx("ui-dialog", tone === "day" ? "day tone-day" : "night tone-night", className)}
        onPointerDown={(e) => {
          pointerDownOnBackdrop.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          // Clicks on ::backdrop target the <dialog> itself; the content box
          // fills the dialog, so this is never a click inside the panel.
          if (e.target === e.currentTarget && pointerDownOnBackdrop.current) close();
          pointerDownOnBackdrop.current = false;
        }}
      >
        <div className="ui-dialog-inner">
          <div className="ui-dialog-head">
            <div className="min-w-0">
              <h2 id={titleId} className="text-h4 font-semibold text-fg">
                {title}
              </h2>
              {description ? (
                <p id={descId} className="mt-1 text-small text-fg-muted">
                  {description}
                </p>
              ) : null}
            </div>
            <button ref={closeRef} type="button" className="icon-btn" onClick={close}>
              <X aria-hidden="true" strokeWidth={1.75} />
              <span>{closeLabel}</span>
            </button>
          </div>
          <div className="ui-dialog-body">{children}</div>
        </div>
      </dialog>
    </>
  );
}
