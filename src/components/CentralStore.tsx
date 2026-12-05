"use client";

import { useSearchParams } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import type { CatalogCategoryId } from "@/data/catalog";
import type { CatalogSnapshot } from "@/lib/catalog";
import LiveStoreCatalog from "./LiveStoreCatalog";
import StoreSwitcher from "./StoreSwitcher";
import { useCartDrawer } from "./cart/CartDrawerProvider";

export default function CentralStore({ initialCatalog }: { initialCatalog: CatalogSnapshot }) {
  const searchParams = useSearchParams();
  const { openCart, isOpen, count } = useCartDrawer();
  const mode = searchParams.get("modo") === "mayorista" ? "mayorista" : "minorista";
  const requestedCategory = searchParams.get("categoria");
  const category = requestedCategory === "todos"
    ? "todos"
    : initialCatalog.categories.some((item) => item.id === requestedCategory)
      ? requestedCategory as CatalogCategoryId
      : null;
  const query = searchParams.get("q") ?? "";

  function updateFilters(changes: Record<string, string>, replace = false) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    const next = `${url.pathname}${url.search}${url.hash}`;
    if (replace) window.history.replaceState(null, "", next);
    else if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`)
      window.history.pushState(null, "", next);
  }

  return (
    <section id="catalogo" aria-labelledby="store-title" className="scroll-mt-28 px-[7px] py-4 lg:px-6 lg:py-6">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-3 flex justify-end">
          <StoreSwitcher mode={mode} onModeChange={(nextMode) => {
            if (nextMode !== mode) updateFilters({ modo: nextMode, categoria: "", subcategoria: "", q: "" });
          }} />
        </div>

        <div data-store-surface className="rounded-[14px] border border-[#e1dcd1] bg-[#faf7ed] p-[11px] [font-family:Arial,Helvetica,sans-serif]">
          <div className="mb-3 flex min-h-[36px] items-center justify-between gap-3">
            <h1 id="store-title" className="text-lg font-semibold text-[#921e26]">Tienda Hamdan</h1>
            <button
              type="button"
              onClick={() => openCart(mode)}
              aria-label={`Abrir mi carrito de la tienda ${mode}`}
              aria-haspopup="dialog"
              aria-expanded={isOpen}
              aria-controls="global-cart-drawer"
              className="checkout-focus flex min-h-9 items-center gap-2 rounded-lg bg-[#f6dfa0] px-2 py-2 text-xs! text-[#8f2528] transition-colors hover:bg-[#eed18b] motion-reduce:transition-none"
            >
              <ShoppingCart size={16} strokeWidth={1.7} aria-hidden="true" />
              Mi carrito{count > 0 && <span className="rounded-full bg-[#831c24] px-1.5 text-white">{count}</span>}
            </button>
          </div>
          <LiveStoreCatalog
            mode={mode}
            initialCatalog={initialCatalog}
            visualCategories
            filters={{
              category,
              query,
              subcategory: searchParams.get("subcategoria") ?? "todos",
              onCategoryChange: (nextCategory) => updateFilters({ categoria: nextCategory, subcategoria: "", q: nextCategory === "todos" ? "" : query }),
              onSubcategoryChange: (nextSubcategory) => updateFilters({ subcategoria: nextSubcategory === "todos" ? "" : nextSubcategory }),
              onQueryChange: (nextQuery) => updateFilters({ q: nextQuery }, true),
            }}
          />
        </div>
      </div>
    </section>
  );
}
