"use client";

import { useRef } from "react";
import { ArrowRight, CircleAlert, LoaderCircle, Trash2 } from "lucide-react";
import type { StoreMode } from "@/data/catalog";
import type { CatalogSnapshot } from "@/lib/catalog";
import { buildOrderLines, calculateOrderTotal, categoryLabel, formatARS, getWholesaleMinimums, productLabel } from "@/lib/order";
import { useStoreCart } from "@/lib/useStoreCart";
import { useCurrentCatalog } from "@/lib/useCurrentCatalog";
import CartDrawerItem from "./CartDrawerItem";
import EmptyCart from "./EmptyCart";
import styles from "./cart.module.css";

const emptyCatalog: CatalogSnapshot = { categories: [], products: [] };

export default function CartDrawerContents({ mode, onClose, onNavigate }: {
  mode: StoreMode;
  onClose: () => void;
  onNavigate: (destination: string) => void;
}) {
  // Never validate persistence against an empty loading/failed catalog.
  const cart = useStoreCart(mode);
  const { snapshot, minimums, error, refresh, hasRefreshed } = useCurrentCatalog(emptyCatalog);
  const listRef = useRef<HTMLUListElement>(null);
  const lines = buildOrderLines(mode, cart.selected, cart.quantities, snapshot.products);
  const unavailable = cart.selected.filter((id) => !lines.some((line) => line.product.id === id));
  const minimumStatuses = getWholesaleMinimums(mode, lines, snapshot.categories, minimums);
  const canContinue = cart.loaded && hasRefreshed && !error && !unavailable.length && lines.length > 0 && lines.every((line) => !line.quantityError) && minimumStatuses.every((item) => item.missing === 0);
  const total = calculateOrderTotal(lines);

  function keepShopping() {
    if (["/tienda", "/mayorista", "/minorista"].includes(window.location.pathname)) onClose();
    else onNavigate(`/tienda?modo=${mode}`);
  }

  function remove(id: string) {
    const rows = [...(listRef.current?.querySelectorAll<HTMLLIElement>("li[data-cart-product]") ?? [])];
    const index = rows.findIndex((row) => row.dataset.cartProduct === id);
    const next = rows[index + 1] ?? rows[index - 1];
    (next?.querySelector<HTMLElement>("button:not(:disabled)") ?? document.querySelector<HTMLButtonElement>('button[aria-label="Cerrar carrito"]'))?.focus({ preventScroll: true });
    cart.removeProduct(id);
  }

  if (!cart.selected.length && cart.loaded) return <EmptyCart onExplore={() => onNavigate("/tienda")} />;

  if (!hasRefreshed || (error && snapshot.categories.length === 0)) {
    return (
      <div className={styles.message}>
        {!hasRefreshed ? <p role="status" className="flex items-center justify-center gap-2"><LoaderCircle size={20} className="motion-safe:animate-spin" aria-hidden="true" /> Cargando tu carrito…</p> : (
          <>
            <CircleAlert size={32} aria-hidden="true" />
            <p role="alert">{error}</p>
            <button type="button" className={styles.primary} onClick={() => void refresh()}>Reintentar</button>
            <button type="button" className={styles.secondary} onClick={keepShopping}>Seguir comprando</button>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <div className={styles.listRegion}>
        {error && <p role="alert" className={styles.notice}>{error} <button type="button" onClick={() => void refresh()}>Reintentar</button></p>}
        <ul ref={listRef} className={styles.list} aria-label={`Artículos del carrito ${mode}`}>
          {lines.map((line) => (
            <CartDrawerItem
              key={line.product.id}
              line={line}
              label={productLabel(line.product, snapshot.categories)}
              category={categoryLabel(line.product.category, snapshot.categories)}
              rawQuantity={cart.quantities[line.product.id] ?? ""}
              onQuantity={(value) => cart.setQuantity(line.product.id, value)}
              onRemove={() => remove(line.product.id)}
            />
          ))}
          {unavailable.map((id) => (
            <li key={id} className={styles.item} data-cart-product={id}>
              <p className={styles.productName}>Artículo no disponible</p>
              <p className={styles.error}>Este artículo sigue guardado, pero no está disponible en el catálogo {mode}. Quitalo para continuar.</p>
              <button type="button" className={styles.secondary} onClick={() => remove(id)}><Trash2 size={16} aria-hidden="true" /> Eliminar artículo no disponible</button>
            </li>
          ))}
        </ul>
      </div>

      <footer className={styles.summary}>
        {minimumStatuses.length > 0 && (
          <div className={styles.minimums} aria-live="polite" aria-atomic="true">
            <p className={styles.eyebrow}>Mínimos mayoristas</p>
            {minimumStatuses.map((item) => <p key={item.category} className={item.missing ? styles.error : styles.success}>
              {item.label}: {item.quantity}/{item.minimum} {item.unit}.
              {item.missing
                ? item.missing === 1
                  ? ` Falta 1 ${item.category === "pizzas" ? "unidad" : "paquete"}.`
                  : ` Faltan ${item.missing} ${item.unit}.`
                : " Mínimo cumplido."}
            </p>)}
          </div>
        )}
        <div className={styles.totalRow} aria-live="polite" aria-atomic="true">
          <div><p>{cart.selected.length} {cart.selected.length === 1 ? "artículo" : "artículos"}</p><p className={styles.eyebrow}>Total estimado</p></div>
          <strong data-testid="drawer-total">{formatARS(total)}</strong>
        </div>
        {lines.some((line) => line.quantityError) && <p className={styles.error} role="status">Revisá las cantidades para continuar.</p>}
        {!cart.persistent && <p className={styles.error}>El navegador no permite guardar el carrito. Se conserva mientras sigas en esta página.</p>}
        <button type="button" className={styles.primary} disabled={!canContinue} onClick={() => onNavigate(`/pedido/${mode}`)}>Continuar pedido <ArrowRight size={18} aria-hidden="true" /></button>
        <button type="button" className={styles.secondary} onClick={keepShopping}>Seguir comprando</button>
        <p className={styles.disclaimer}>Confirmamos disponibilidad y total final por WhatsApp.</p>
      </footer>
    </>
  );
}
