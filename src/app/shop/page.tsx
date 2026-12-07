import React from "react";
import type { Metadata } from "next";
import { getCollections, getProducts } from "@/lib/store-queries";
import { StoreShell } from "@/components/store/StoreShell";
import { ShopCatalogue } from "@/components/store/ShopCatalogue";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Luxury Fragrances",
  description:
    "Browse the complete ZEXORA PERFUME collection of Extraits de Parfum, Eau de Parfum Intense, and luxury gift coffrets.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts({ sort: "featured" }),
    getCollections(),
  ]);

  return (
    <StoreShell>
      {/* Editorial Header */}
      <section className="bg-[#101010] text-[#F8F5EF] py-16 lg:py-20 px-6 border-b border-[#C8A96B]/25">
        <div className="max-w-[1440px] mx-auto text-center space-y-3">
          <span className="text-[11px] uppercase tracking-[0.32em] text-[#C8A96B]">
            ZEXORA Fragrance Archive
          </span>
          <h1 className="font-luxury text-4xl sm:text-5xl lg:text-6xl text-white">
            The Complete Collection
          </h1>
          <p className="text-sm sm:text-base text-[#E8DFD2]/80 max-w-2xl mx-auto">
            Explore small-batch extraits composed from rare Laotian oud, Mysore sandalwood, Grasse centifolia rose, and sunlit ambergris.
          </p>
        </div>
      </section>

      <ShopCatalogue
        initialProducts={products}
        categories={categories}
        initialCategory={params.category || "all"}
        initialQuery={params.q || ""}
      />
    </StoreShell>
  );
}
