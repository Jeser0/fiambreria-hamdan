"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { ShoppingCart, X } from "lucide-react";
import type { StoreMode } from "@/data/catalog";
import CartDrawerContents from "./CartDrawerContents";
import EmptyCart from "./EmptyCart";
import styles from "./cart.module.css";

type Props = {
  open: boolean;
  present: boolean;
  mode: StoreMode;
  counts: Record<StoreMode, number>;
  onModeChange: (mode: StoreMode) => void;
  onClose: () => void;
  onClosed: () => void;
  onNavigate: (destination: string) => void;
};

function lockScroll() {
  const scrollY = window.scrollY;
  const { body, documentElement } = document;
  const original = { position: body.style.position, top: body.style.top, width: body.style.width, overflow: body.style.overflow, paddingRight: body.style.paddingRight, rootOverflow: documentElement.style.overflow };
  const scrollbar = window.innerWidth - documentElement.clientWidth;
  const padding = Number.parseFloat(getComputedStyle(body).paddingRight) || 0;
  // Fix the body on phones; desktop overflow locking preserves the sticky header in place.
  if (window.matchMedia("(max-width: 639px)").matches) {
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";
  }
  if (scrollbar) body.style.paddingRight = `${padding + scrollbar}px`;
  documentElement.style.overflow = "hidden";
  return () => {
    body.style.position = original.position;
    body.style.top = original.top;
    body.style.width = original.width;
    body.style.overflow = original.overflow;
    body.style.paddingRight = original.paddingRight;
    documentElement.style.overflow = original.rootOverflow;
    window.scrollTo({ top: scrollY, behavior: "instant" });
  };
}

export default function CartDrawer({ open, present, mode, counts, onModeChange, onClose, onClosed, onNavigate }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const unlock = useRef<(() => void) | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250;
    if (open) {
      if (!dialog.open) {
        trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        unlock.current = lockScroll();
        dialog.showModal();
        closeRef.current?.focus({ preventScroll: true });
      }
      const animation = dialog.animate([{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], { duration, easing: "ease-in-out" });
      return () => animation.cancel();
    }
    if (!dialog.open) return;
    const animation = dialog.animate([{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], { duration, easing: "ease-in-out" });
    void animation.finished.then(() => {
      dialog.close();
      unlock.current?.();
      unlock.current = null;
      if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true });
      onClosed();
    }).catch(() => { /* A new opening cancels the previous closing animation. */ });
    return () => animation.cancel();
  }, [open, onClosed]);

  useEffect(() => () => {
    unlock.current?.();
    unlock.current = null;
  }, []);

  function trapFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]')].filter((element) => element.getClientRects().length > 0);
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first?.focus();
    }
  }

  return (
    <dialog
      id="global-cart-drawer"
      ref={dialogRef}
      className={styles.dialog}
      data-state={open ? "open" : "closing"}
      aria-labelledby="global-cart-title"
      aria-modal="true"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={trapFocus}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }}
    >
      <div className={styles.shell}>
        <header className={styles.header}>
          <div className="flex items-center gap-3">
            <ShoppingCart size={24} strokeWidth={1.7} aria-hidden="true" />
            <div>
              <p className={styles.eyebrow}>Fiambrería Hamdan</p>
              <h2 id="global-cart-title" className="font-display text-3xl font-black">Mi carrito</h2>
            </div>
          </div>
          <button ref={closeRef} type="button" className={styles.iconButton} onClick={onClose} aria-label="Cerrar carrito"><X size={22} aria-hidden="true" /></button>
        </header>
        {counts.minorista + counts.mayorista > 0 && (
          <div className={styles.modeSelector} role="group" aria-label="Modalidad del carrito">
            {(["minorista", "mayorista"] as const).map((item) => (
              <button key={item} type="button" aria-pressed={mode === item} onClick={() => onModeChange(item)}>
                <span>{item === "minorista" ? "Minorista" : "Mayorista"}</span>
                <span className={styles.modeCount}>{counts[item]}</span>
              </button>
            ))}
          </div>
        )}
        {present && (counts.minorista + counts.mayorista > 0 ? (
          <CartDrawerContents mode={mode} onClose={onClose} onNavigate={onNavigate} />
        ) : (
          <EmptyCart onExplore={() => onNavigate("/tienda")} />
        ))}
      </div>
    </dialog>
  );
}
