"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck } from "lucide-react";
import type { StoreMode } from "@/data/catalog";
import { cartModeFromLocation } from "@/lib/cart-drawer";
import { useStoreCart } from "@/lib/useStoreCart";
import CartDrawer from "./CartDrawer";
import styles from "./cart.module.css";

const CartDrawerContext = createContext<{
  openCart: (mode?: StoreMode) => void;
  isOpen: boolean;
  count: number;
  addition: number;
} | null>(null);

export function useCartDrawer() {
  const context = useContext(CartDrawerContext);
  if (!context) throw new Error("Cart drawer must be used within CartDrawerProvider.");
  return context;
}

export default function CartDrawerProvider({ children }: { children: ReactNode }) {
  const retail = useStoreCart("minorista");
  const wholesale = useStoreCart("mayorista");
  const counts = { minorista: retail.selected.length, mayorista: wholesale.selected.length };
  const [isOpen, setOpen] = useState(false);
  const [present, setPresent] = useState(false);
  const [mode, setMode] = useState<StoreMode>("minorista");
  const [addition, setAddition] = useState(0);
  const [dismissed, setDismissed] = useState(0);
  const previous = useRef<{ minorista: string[]; mayorista: string[] } | null>(null);
  const frame = useRef<number | null>(null);
  const pendingDestination = useRef<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!retail.loaded || !wholesale.loaded) return;
    const next = { minorista: retail.selected, mayorista: wholesale.selected };
    const before = previous.current;
    const added = before && (
      next.minorista.some((id) => !before.minorista.includes(id)) ||
      next.mayorista.some((id) => !before.mayorista.includes(id))
    );
    previous.current = next;
    if (added) {
      if (frame.current !== null) window.cancelAnimationFrame(frame.current);
      frame.current = window.requestAnimationFrame(() => setAddition((value) => value + 1));
    }
  }, [retail.loaded, retail.selected, wholesale.loaded, wholesale.selected]);

  useEffect(() => () => {
    if (frame.current !== null) window.cancelAnimationFrame(frame.current);
  }, []);

  useEffect(() => {
    if (!addition) return;
    const timer = window.setTimeout(() => setDismissed(addition), 3000);
    return () => window.clearTimeout(timer);
  }, [addition]);

  const openCart = useCallback((hint?: StoreMode) => {
    const routeMode = cartModeFromLocation(window.location.pathname, window.location.search);
    setMode((current) => hint ?? routeMode ?? (
      counts.minorista && !counts.mayorista ? "minorista"
        : counts.mayorista && !counts.minorista ? "mayorista" : current
    ));
    pendingDestination.current = null;
    setPresent(true);
    setOpen(true);
  }, [counts.minorista, counts.mayorista]);

  const close = useCallback(() => setOpen(false), []);
  const navigate = useCallback((destination: string) => {
    pendingDestination.current = destination;
    setOpen(false);
  }, []);
  const closed = useCallback(() => {
    setPresent(false);
    const destination = pendingDestination.current;
    pendingDestination.current = null;
    if (destination) router.push(destination);
  }, [router]);

  return (
    <CartDrawerContext.Provider value={{ openCart, isOpen, count: counts.minorista + counts.mayorista, addition }}>
      {children}
      <CartDrawer open={isOpen} present={present} mode={mode} counts={counts} onModeChange={setMode} onClose={close} onClosed={closed} onNavigate={navigate} />
      {addition > dismissed && (
        <div key={addition} role="status" aria-live="polite" aria-atomic="true" className={styles.toast}>
          <CircleCheck size={20} aria-hidden="true" />
          Producto agregado al carrito
        </div>
      )}
    </CartDrawerContext.Provider>
  );
}
