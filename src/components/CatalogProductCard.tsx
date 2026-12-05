import { Check, Plus } from "lucide-react";
import { priceForMode, type CatalogProduct, type StoreMode } from "@/data/catalog";
import { formatARS } from "@/lib/order";
import ProductMedia from "./ProductMedia";

export default function CatalogProductCard({ product, mode, selected, recentlyAdded, loaded, minimum, onToggle }: {
  product: CatalogProduct;
  mode: StoreMode;
  selected: boolean;
  recentlyAdded: boolean;
  loaded: boolean;
  minimum?: number;
  onToggle: () => void;
}) {
  const price = priceForMode(product, mode);
  return (
    <article id={product.id} className={`product-card flex min-w-0 flex-col rounded-xl border bg-[#fffdf8] p-2 ${selected ? "product-card-selected border-[#8f1f23]/50" : "border-[#e2ddd6]"} ${recentlyAdded ? "product-card-added" : ""}`}>
      <ProductMedia name={product.name} category={product.category} image={product.image} imageAlt={product.imageAlt} catalog />
      <h3 className="mt-2.5 text-sm font-medium leading-5 text-[#921e26]">{product.name}</h3>
      <div className="mt-auto pt-2">
        {mode === "mayorista" && Boolean(minimum) && (
          <p className="mb-2 text-xs leading-5 text-[#8b651f]">Mínimo mayorista: {minimum} {product.category === "pizzas" ? "unidades" : "paquetes"} surtidos</p>
        )}
        <p className="text-sm font-semibold text-[#674734]">{typeof price === "number" ? formatARS(price) : "Consultar"}</p>
        {mode === "mayorista" && product.wholesaleSamePrice && <p className="mt-1 text-xs text-[#806b58]">Mismo precio que por menor</p>}
        <button
          type="button"
          disabled={!loaded}
          onClick={onToggle}
          aria-pressed={selected}
          aria-label={`${selected ? "Quitar del" : "Agregar al"} carrito: ${product.name}`}
          className="checkout-focus mt-2 flex min-h-10 w-full items-center justify-center gap-1 rounded-lg bg-[#831c24] px-2 py-1.5 text-xs! font-medium! text-white transition-colors hover:bg-[#69171e] disabled:opacity-50 motion-reduce:transition-none min-[600px]:min-h-7"
        >
          {selected ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
          {selected ? "Agregado" : "Agregar"}
        </button>
      </div>
    </article>
  );
}
