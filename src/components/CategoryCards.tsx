import Image from "next/image";
import { Check } from "lucide-react";
import type { CatalogCategoryId } from "@/data/catalog";
import { categoryMedia } from "@/data/category-media";
import type { CatalogCategories } from "@/lib/catalog";

export default function CategoryCards({
  categories,
  selected,
  onSelect,
}: {
  categories: CatalogCategories;
  selected: "todos" | CatalogCategoryId | null;
  onSelect: (category: "todos" | CatalogCategoryId) => void;
}) {
  return (
    <section aria-labelledby="categories-title" className="mb-4 min-w-0 scroll-mt-40">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="categories-title" className="font-display text-2xl font-black text-[#7c171c]">
          Elegí una categoría
        </h2>
        <button
          type="button"
          onClick={() => onSelect("todos")}
          aria-pressed={selected === "todos"}
          className={`checkout-focus rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors duration-250 ${selected === "todos"
            ? "border-[#8f1f23] bg-[#8f1f23] text-[#fff8e9]"
            : "border-[#d6ae55]/45 bg-[#fff8e9] text-[#742026] hover:bg-[#f8e8b6]"}`}
        >
          Todos los productos
        </button>
      </div>

      <div
        role="group"
        aria-label="Filtrar por categoría"
        className="-mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-3 py-3 sm:mx-auto sm:grid sm:w-[70%] sm:max-w-[940px] sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:w-[68%] lg:grid-cols-5"
      >
        {categoryMedia.map((media) => {
          const category = categories.find((item) => item.id === media.id);
          if (!category) return null;
          const active = selected === media.id;

          return (
            <button
              key={media.id}
              type="button"
              onClick={() => onSelect(media.id)}
              aria-label={`Filtrar por ${category.label}`}
              aria-pressed={active}
              className={`checkout-focus relative aspect-[334/675] w-[min(44vw,10rem)] shrink-0 snap-start rounded-[1.25rem] border-2 bg-[#fff5e4] shadow-[0_6px_18px_rgba(94,48,24,0.08)] transition duration-250 ease-[ease-in-out] hover:shadow-[0_12px_28px_rgba(198,138,29,0.22)] motion-safe:hover:-translate-y-1 motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98] motion-reduce:transition-none sm:w-full ${
                active
                  ? "border-[#8f1f23] ring-2 ring-[#8f1f23]/15 ring-offset-2 ring-offset-[#fffaf0]"
                  : "border-transparent hover:border-[#d6ae55]/60"
              }`}
            >
              <Image
                src={media.src}
                alt={media.alt}
                width={media.width}
                height={media.height}
                loading={media.id === "fiambres" ? "eager" : "lazy"}
                sizes="(min-width: 1500px) 176px, (min-width: 1024px) calc( 13.6vw - 21.5px), (min-width: 640px) calc( 23.333vw - 21.867px), (min-width: 364px) 160px, 44vw"
                className="absolute inset-0 h-full w-full rounded-2xl object-contain"
              />
              {active && (
                <span aria-hidden="true" className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#8f1f23] text-[#fff8e9] shadow-sm">
                  <Check size={14} strokeWidth={2.5} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
