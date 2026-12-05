import { Beef, Milk, Pizza, Sandwich } from "lucide-react";
import type { CatalogCategoryId } from "@/data/catalog";
import { categoryMedia } from "@/data/category-media";
import type { CatalogCategories } from "@/lib/catalog";

const icons = { fiambres: Beef, quesos: Milk, "sandwich-x4": Sandwich, "sandwich-x8": Sandwich, pizzas: Pizza };

export default function CategoryCards({ categories, selected, onSelect }: {
  categories: CatalogCategories;
  selected: "todos" | CatalogCategoryId | null;
  onSelect: (category: "todos" | CatalogCategoryId) => void;
}) {
  return (
    <section aria-labelledby="categories-title" className="min-w-0 border-b border-[#e2ddd2] pb-[18px]">
      <h2 id="categories-title" className="sr-only">Elegí una categoría</h2>
      <div role="group" aria-label="Filtrar por categoría" className="grid grid-cols-5 gap-1 max-[479px]:grid-cols-3">
        {categoryMedia.map((media) => {
          const category = categories.find((item) => item.id === media.id);
          if (!category) return null;
          const Icon = icons[media.id];
          const active = selected === media.id;
          return (
            <button
              key={media.id}
              type="button"
              onClick={() => onSelect(media.id)}
              aria-label={`Filtrar por ${category.label}`}
              aria-pressed={active}
              className={`checkout-focus flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-1 rounded-md border px-1 py-1.5 text-center text-xs! leading-tight! transition-colors motion-reduce:transition-none ${active
                ? "border-[#c59762] bg-[#831c24] font-semibold! text-[#fffdf5]"
                : "border-[#e5c690] bg-[#fdf9ef] text-[#921e26] hover:bg-[#f5e5bd]"}`}
            >
              <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
              <span>{category.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
