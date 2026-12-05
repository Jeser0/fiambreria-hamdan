import type { Metadata } from "next";
import HamdanFooter from "@/components/HamdanFooter";
import HamdanHeader from "@/components/HamdanHeader";
import CentralStore from "@/components/CentralStore";
import { publicPageMetadata } from "@/data/seo";
import { getCatalogSnapshot } from "@/lib/catalog-db";

export const metadata: Metadata = publicPageMetadata("store");

export default async function TiendaPage() {
  const initialCatalog = await getCatalogSnapshot();
  return (
    <main className="min-h-screen bg-[#fffaf0] text-[#382a22]">
      <HamdanHeader />
      <CentralStore initialCatalog={initialCatalog} />
      <HamdanFooter />
    </main>
  );
}
