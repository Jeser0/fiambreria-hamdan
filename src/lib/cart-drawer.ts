import type { CatalogProduct, StoreMode } from "../data/catalog";
import { isPackagedProduct, parseQuantity } from "./order";

export function cartModeFromLocation(pathname: string, search = ""): StoreMode | null {
  if (/^\/(minorista|pedido\/minorista)(\/|$)/.test(pathname)) return "minorista";
  if (/^\/(mayorista|pedido\/mayorista)(\/|$)/.test(pathname)) return "mayorista";
  if (pathname === "/tienda") {
    return new URLSearchParams(search).get("modo") === "mayorista" ? "mayorista" : "minorista";
  }
  return null;
}

// Use existing validation and precision without imposing new commercial quantity rules.
export function adjustCartQuantity(raw: string, product: CatalogProduct, direction: 1 | -1): string {
  const quantity = parseQuantity(raw);
  const base = isPackagedProduct(product)
    ? direction === 1 ? Math.floor(quantity) : Math.ceil(quantity)
    : quantity;
  const next = Math.round((base + direction) * 1000) / 1000;
  return next > 0 && next <= 999999 ? String(next) : raw;
}
