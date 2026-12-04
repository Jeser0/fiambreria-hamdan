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
    <section id="catalogo" className="scroll-mt-36 py-5 lg:py-6">
      <div className="mx-auto max-w-[1500px] px-5 sm:px-6 lg:px-8">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <StoreSwitcher mode={mode} onModeChange={(nextMode) => {
            if (nextMode !== mode) updateFilters({ modo: nextMode, categoria: "", q: "" });
          }} />
        </div>

        <LiveStoreCatalog
          mode={mode}
          initialCatalog={initialCatalog}
          visualCategories
          filters={{
            category,
            query,
            onCategoryChange: (nextCategory) => updateFilters({ categoria: nextCategory, q: nextCategory === "todos" ? "" : query }),
            onQueryChange: (nextQuery) => updateFilters({ q: nextQuery }, true),
          }}
        />
      </div>
    </section>
  );
}
