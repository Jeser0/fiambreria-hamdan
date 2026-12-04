import type { Metadata } from "next";
import HamdanFooter from "@/components/HamdanFooter";
import HamdanHeader from "@/components/HamdanHeader";
import { ShoppingBagIcon } from "@/components/Icons";
import CentralStore from "@/components/CentralStore";
import { publicPageMetadata } from "@/data/seo";
import { getCatalogSnapshot } from "@/lib/catalog-db";

export const metadata: Metadata = publicPageMetadata("store");

export default async function TiendaPage() {
  const initialCatalog = await getCatalogSnapshot();
  return (
    <main className="min-h-screen bg-[#fffaf0] text-[#382a22]">
      <HamdanHeader />
      <section aria-labelledby="store-title" className="paper-surface border-b border-[#7f241f]/10">
        <div className="mx-auto max-w-[1500px] px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-[#a26e24]">
            <ShoppingBagIcon size={18} /> Tienda Hamdan
          </p>
          <h1 id="store-title" className="font-display mt-4 text-4xl font-black text-[#7c171c] sm:text-5xl">
            Elegí cómo querés comprar
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#5e4a40]">
            Para tu mesa o tu negocio. Encontrá nuestros productos en el catálogo
            minorista o mayorista y armá tu pedido.
          </p>
        </div>
      </section>
      <CentralStore initialCatalog={initialCatalog} />
      <HamdanFooter />
    </main>
  );
}
