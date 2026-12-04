"use client";

import { useSearchParams } from "next/navigation";
import type { CatalogCategoryId } from "@/data/catalog";
import type { CatalogSnapshot } from "@/lib/catalog";
import LiveStoreCatalog from "./LiveStoreCatalog";
import StoreSwitcher from "./StoreSwitcher";

export default function CentralStore({ initialCatalog }: { initialCatalog: CatalogSnapshot }) {
  const searchParams = useSearchParams();
  const mode = searchParams.get("modo") === "mayorista" ? "mayorista" : "minorista";
  const requestedCategory = searchParams.get("categoria");
  const category = initialCatalog.categories.some((item) => item.id === requestedCategory)
    ? requestedCategory as CatalogCategoryId
    : "todos";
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
    <section id="catalogo" className="scroll-mt-36 py-8 lg:py-10">
      <div className="mx-auto max-w-[1500px] px-5 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <StoreSwitcher mode={mode} onModeChange={(nextMode) => updateFilters({ modo: nextMode })} />
          <p className="text-sm font-semibold text-[#795e4f]" role="status">
            {mode === "mayorista" ? "Precios mayoristas · Mínimos por categoría" : "Precios minoristas · Sin mínimos mayoristas"}
          </p>
        </div>

        <LiveStoreCatalog
          mode={mode}
          initialCatalog={initialCatalog}
          visualCategories
          filters={{
            category,
            query,
            onCategoryChange: (nextCategory) => updateFilters({ categoria: nextCategory === "todos" ? "" : nextCategory }),
            onQueryChange: (nextQuery) => updateFilters({ q: nextQuery }, true),
          }}
        />
      </div>
    </section>
  );
}
