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
  selected: "todos" | CatalogCategoryId;
  onSelect: (category: "todos" | CatalogCategoryId) => void;
}) {
  return (
    <section aria-labelledby="categories-title" className="min-w-0 scroll-mt-40 xl:col-span-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="categories-title" className="font-display text-2xl font-black text-[#7c171c]">
          Elegí una categoría
        </h2>
        <button
          type="button"
          onClick={() => onSelect("todos")}
          aria-pressed={selected === "todos"}
          className="checkout-focus rounded-xl border border-[#d6ae55]/45 bg-[#fff8e9] px-4 py-2.5 text-sm font-semibold text-[#742026] transition-colors duration-250 hover:bg-[#f8e8b6]"
        >
          Todos los productos
        </button>
      </div>

      <div
        role="group"
        aria-label="Filtrar por categoría"
        className="-mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-3 py-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-5"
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
              className={`checkout-focus relative aspect-[334/675] w-[min(64vw,15rem)] shrink-0 snap-start rounded-[1.75rem] border-2 bg-[#fff5e4] shadow-[0_6px_18px_rgba(94,48,24,0.08)] transition duration-250 ease-[ease-in-out] hover:shadow-[0_12px_28px_rgba(198,138,29,0.22)] motion-safe:hover:-translate-y-1 motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98] motion-reduce:transition-none sm:w-full ${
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
                sizes="(min-width: 1500px) 272px, (min-width: 1024px) calc( 20vw - 28.8px), (min-width: 640px) calc( 33.333vw - 29.333px), (min-width: 375px) 240px, 64vw"
                className="absolute inset-0 h-full w-full rounded-[1.5rem] object-contain"
              />
              {active && (
                <span aria-hidden="true" className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#8f1f23] text-[#fff8e9] shadow-sm">
                  <Check size={16} strokeWidth={2.5} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
