import { ChevronRight } from "lucide-react";

export default function CatalogSubcategories({ items, selected, onSelect }: {
  items: readonly { id: string; label: string }[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <aside aria-labelledby="subcategories-title" className="h-fit min-w-0 rounded-xl border border-[#e2ddd6] bg-[#fffdf7] p-2">
      <h2 id="subcategories-title" className="border-b border-[#e7e1d7] pb-3 pt-0.5 text-sm font-medium text-[#921e26]">Subcategorías</h2>
      <nav aria-label="Filtrar por subcategoría" className="mt-2.5 flex gap-1 overflow-x-auto min-[600px]:flex-col min-[600px]:overflow-visible">
        {[{ id: "todos", label: "Todos" }, ...items].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            aria-pressed={selected === item.id}
            className={`checkout-focus flex min-h-11 shrink-0 items-center justify-between gap-2 rounded-lg px-2 py-2.5 text-left text-xs! transition-colors motion-reduce:transition-none min-[600px]:min-h-[38px] ${selected === item.id
              ? "bg-[#f3e1ad] text-[#8e2027]"
              : "text-[#654936] hover:bg-[#f8efd9]"}`}
          >
            {item.label}<ChevronRight size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-[#b08b4f]" />
          </button>
        ))}
      </nav>
    </aside>
  );
}
