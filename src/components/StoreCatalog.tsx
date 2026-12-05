"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import CategoryCards from "./CategoryCards";
import CatalogSubcategories from "./CatalogSubcategories";
import CatalogProductCard from "./CatalogProductCard";
import { productsForMode, type CatalogCategoryId, type CatalogProduct, type StoreMode } from "@/data/catalog";
import { catalogSubcategories, matchesSubcategory, normalizeCatalogText } from "@/data/catalog-navigation";
import { categoryLabel } from "@/lib/order";
import { useStoreCart } from "@/lib/useStoreCart";
import styles from "./StoreCatalog.module.css";

type CategoryFilter = "todos" | CatalogCategoryId;

export type StoreCatalogFilters = {
  query: string;
  category: CategoryFilter | null;
  subcategory?: string;
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: CategoryFilter) => void;
  onSubcategoryChange?: (subcategory: string) => void;
};

export default function StoreCatalog({ mode, initialQuery = "", initialCategory = "todos", catalog, categories, minimums, filters }: {
  mode: StoreMode;
  initialQuery?: string;
  initialCategory?: CategoryFilter;
  catalog: readonly CatalogProduct[];
  categories: readonly { id: CatalogCategoryId; label: string }[];
  minimums: Partial<Record<CatalogCategoryId, number>>;
  visualCategories?: boolean;
  filters?: StoreCatalogFilters;
}) {
  const products = useMemo(() => productsForMode(mode, catalog), [mode, catalog]);
  const [localQuery, setLocalQuery] = useState(initialQuery);
  const [localCategory, setLocalCategory] = useState<CategoryFilter>(initialCategory);
  const [localSubcategory, setLocalSubcategory] = useState("todos");
  const query = filters?.query ?? localQuery;
  const category = filters ? filters.category : localCategory;
  const subcategories = category && category !== "todos" ? catalogSubcategories[category] : [];
  const requestedSubcategory = filters?.subcategory ?? localSubcategory;
  const subcategory = subcategories.some((item) => item.id === requestedSubcategory) ? requestedSubcategory : "todos";
  const setQuery = filters?.onQueryChange ?? setLocalQuery;
  const setSubcategory = filters?.onSubcategoryChange ?? setLocalSubcategory;

  function setCategory(next: CategoryFilter) {
    if (filters) filters.onCategoryChange(next);
    else {
      setLocalCategory(next);
      setLocalSubcategory("todos");
    }
  }

  const cart = useStoreCart(mode, catalog);
  const [recentlyAdded, setRecentlyAdded] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const addFeedbackTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (addFeedbackTimer.current) window.clearTimeout(addFeedbackTimer.current);
  }, []);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalizeCatalogText(query);
    return products.filter((product) => (
      (category === "todos" || product.category === category)
      && matchesSubcategory(product, subcategory)
      && (!normalizedQuery || normalizeCatalogText(`${product.name} ${categoryLabel(product.category, categories)}`).includes(normalizedQuery))
    ));
  }, [category, categories, products, query, subcategory]);

  function toggleProduct(product: CatalogProduct) {
    const removing = cart.selected.includes(product.id);
    cart.toggleProduct(product.id);
    setStatusMessage(`${product.name} fue ${removing ? "quitado del" : "agregado al"} carrito.`);
    if (addFeedbackTimer.current) window.clearTimeout(addFeedbackTimer.current);
    setRecentlyAdded(removing ? null : product.id);
    if (!removing) addFeedbackTimer.current = window.setTimeout(() => setRecentlyAdded(null), 1100);
  }

  const title = category && category !== "todos" ? categoryLabel(category, categories) : "Todos los productos";
  const subcategoryLabel = subcategories.find((item) => item.id === subcategory)?.label ?? "Todos";

  return (
    <>
      <CategoryCards categories={categories} selected={category} onSelect={setCategory} />
      {category === null ? (
        <div className="py-12 text-center text-sm leading-6 text-[#796052]">
          <p role="status">¿Qué estás buscando hoy? Seleccioná una categoría para descubrir nuestros productos.</p>
          <button type="button" onClick={() => setCategory("todos")} className="checkout-focus mt-4 rounded-lg border border-[#e5c690] bg-[#f3e1ad] px-4 py-2.5 text-[#831c24]">Todos los productos</button>
        </div>
      ) : (
        <div className="mt-[18px] grid min-w-0 gap-[11px] min-[600px]:grid-cols-[minmax(115px,17.2%)_minmax(0,1fr)]">
          <CatalogSubcategories items={subcategories} selected={subcategory} onSelect={setSubcategory} />
          <div className="min-w-0">
            <nav aria-label="Ruta del catálogo" className="flex flex-wrap items-center gap-1 text-xs leading-5 text-[#706c65]">
              <button type="button" onClick={() => setCategory("todos")} className="checkout-focus rounded hover:text-[#831c24]">Tienda</button>
              <span aria-hidden="true">/</span><span>{title}</span><span aria-hidden="true">/</span><span aria-current="location">{subcategoryLabel}</span>
            </nav>
            <h2 className="mb-2 mt-2 text-base font-semibold text-[#921e26]" id="catalog-results-title">{title}</h2>
            <label className="field-shell flex min-h-10 items-center gap-2 rounded-lg border border-[#e2ddd6] bg-[#fffdf8] px-2.5 py-2 text-xs text-[#8b704b]">
              <Search size={16} strokeWidth={1.7} aria-hidden="true" className="shrink-0 text-[#b08b4f]" />
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar productos..." className="min-w-0 flex-1 bg-transparent text-xs! outline-none placeholder:text-[#93794f]" aria-label={`Buscar productos de la tienda ${mode}`} />
            </label>
            <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{statusMessage || `${filteredProducts.length} productos encontrados`}</p>
            <div key={`${mode}-${category}-${subcategory}`} aria-labelledby="catalog-results-title" className={`${styles.enter} mt-2 grid grid-cols-2 gap-2`}>
              {filteredProducts.map((product) => (
                <CatalogProductCard key={product.id} product={product} mode={mode} selected={cart.selected.includes(product.id)} recentlyAdded={recentlyAdded === product.id} loaded={cart.loaded} minimum={minimums[product.category]} onToggle={() => toggleProduct(product)} />
              ))}
            </div>
            {filteredProducts.length === 0 && (
              <div className="mt-3 rounded-xl border border-dashed border-[#d5bf99] bg-[#fffdf8] px-4 py-10 text-center text-sm text-[#725f54]">
                <p className="font-semibold text-[#921e26]">No encontramos ese producto</p>
                <p className="mt-2">Probá con otra subcategoría o búsqueda.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
