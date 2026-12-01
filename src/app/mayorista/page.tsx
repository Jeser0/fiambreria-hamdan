import type { Metadata } from "next";
import HamdanFooter from "@/components/HamdanFooter";
import HamdanHeader from "@/components/HamdanHeader";
import LiveStoreCatalog from "@/components/LiveStoreCatalog";
import StoreSwitcher from "@/components/StoreSwitcher";
import type { CatalogCategoryId } from "@/data/catalog";
import { publicPageMetadata } from "@/data/seo";
import { getCatalogSnapshot } from "@/lib/catalog-db";

export const metadata: Metadata = publicPageMetadata("wholesale");

type StorePageProps = {
  searchParams: Promise<{
    q?: string | string[];
    categoria?: string | string[];
  }>;
};

export default async function MayoristaPage({
  searchParams,
}: StorePageProps) {
  const [params, catalogSnapshot] = await Promise.all([
    searchParams,
    getCatalogSnapshot(),
  ]);

  const query = Array.isArray(params.q)
    ? params.q[0] ?? ""
    : params.q ?? "";

  const requestedCategory = Array.isArray(params.categoria)
    ? params.categoria[0]
    : params.categoria;

  const categories = catalogSnapshot.categories.map((category) => ({
    id: category.id,
    label: category.label,
  }));

  const validCategories = categories.map((category) => category.id);

  const initialCategory = validCategories.includes(
    requestedCategory as CatalogCategoryId,
  )
    ? (requestedCategory as CatalogCategoryId)
    : "todos";

  return (
    <main className="min-h-screen bg-[#fffaf0] text-[#382a22]">
      <HamdanHeader />

      <section id="catalogo" className="scroll-mt-36 py-6 sm:py-9">
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-black tracking-tight text-[#7c171c] sm:text-4xl">Tienda Hamdan</h1>
              <p className="mt-2 text-sm leading-6 text-[#6e5a4f]">Elegí tus productos. Los mínimos mayoristas se verifican en el carrito.</p>
            </div>
            <StoreSwitcher mode="mayorista" />
          </div>

          <LiveStoreCatalog
            key={`${query}-${initialCategory}`}
            mode="mayorista"
            initialQuery={query}
            initialCategory={initialCategory}
            initialCatalog={catalogSnapshot}
          />
        </div>
      </section>

      <HamdanFooter />
    </main>
  );
}
