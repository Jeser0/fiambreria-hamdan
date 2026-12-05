import type { CatalogCategoryId, CatalogProduct } from "./catalog";

export function normalizeCatalogText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

// Navigation groups describe existing product names; commercial data stays in the catalog.
export const catalogSubcategories: Record<CatalogCategoryId, readonly {
  id: string;
  label: string;
  matches: RegExp;
}[]> = {
  fiambres: [
    { id: "jamones", label: "Jamones", matches: /jamon|pata de cerdo/ },
    { id: "salames", label: "Salames", matches: /salame|cantimpalo/ },
    { id: "mortadelas", label: "Mortadelas", matches: /mortadela/ },
    { id: "bondiolas", label: "Bondiolas", matches: /bondiola/ },
    { id: "pancetas", label: "Pancetas", matches: /panceta/ },
    { id: "paletas", label: "Paletas", matches: /paleta/ },
  ],
  quesos: [
    { id: "cremosos", label: "Cremosos", matches: /cremoso|cremon|port? salut/ },
    { id: "tybo-danbo", label: "Tybo y Danbo", matches: /tybo|danbo/ },
    { id: "duros", label: "Duros", matches: /sardo|romano|gruyere/ },
    { id: "mozzarellas", label: "Mozzarellas", matches: /mozzarella|muzzarella/ },
    { id: "especiales", label: "Especiales", matches: /roquefort|pategras|provoleta/ },
    { id: "lacteos", label: "Lácteos", matches: /ricota/ },
  ],
  "sandwich-x4": [
    { id: "jamon-queso", label: "Jamón y queso", matches: /jamon/ },
    { id: "salame-queso", label: "Salame y queso", matches: /salame/ },
    { id: "ternera-queso", label: "Ternera y queso", matches: /ternera/ },
  ],
  "sandwich-x8": [
    { id: "jamon-queso", label: "Jamón y queso", matches: /jamon/ },
    { id: "salame-queso", label: "Salame y queso", matches: /salame/ },
    { id: "ternera-queso", label: "Ternera y queso", matches: /ternera/ },
    { id: "pollo", label: "Pollo", matches: /pollo/ },
  ],
  pizzas: [
    { id: "quesos", label: "Quesos", matches: /muzzarella|mozzarella|quesos/ },
    { id: "jamon", label: "Jamón", matches: /jamon/ },
    { id: "bondiola", label: "Bondiola", matches: /bondiola/ },
    { id: "cantimpalo", label: "Cantimpalo", matches: /cantimpalo/ },
    { id: "ternera", label: "Ternera", matches: /ternera/ },
  ],
};

export function matchesSubcategory(product: CatalogProduct, subcategory: string) {
  return subcategory === "todos" || Boolean(catalogSubcategories[product.category]
    .find((item) => item.id === subcategory)?.matches.test(normalizeCatalogText(product.name)));
}
