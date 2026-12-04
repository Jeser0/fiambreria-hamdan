"use client";

import { ShoppingCart } from "lucide-react";
import { useCartDrawer } from "./cart/CartDrawerProvider";
import styles from "./cart/cart.module.css";

export default function OrderCartButton() {
  const { openCart, isOpen, count, addition } = useCartDrawer();
  return (
    <button
      type="button"
      onClick={() => openCart()}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls="global-cart-drawer"
      aria-label={`Mi carrito. ${count} artículos`}
      data-cart-trigger
      className="cart-board soft-press checkout-focus relative flex items-center gap-2 px-4 py-2.5 text-sm font-black text-[#1f1a13] transition hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(111,78,24,0.2)]"
    >
      <ShoppingCart key={addition} size={20} aria-hidden="true" className={addition ? styles.pulse : undefined} />
      <span className="hidden whitespace-nowrap text-sm font-black sm:inline">Mi carrito</span>
      <span
        className="absolute -right-1 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[#fff7d1] bg-[#9f1720] px-1 text-xs text-white"
      >
        {count}
      </span>
    </button>
  );
}
