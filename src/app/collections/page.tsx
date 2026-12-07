import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getCollections } from "@/lib/store-queries";
import { StoreShell } from "@/components/store/StoreShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Luxury Fragrance Collections",
  description:
    "Explore The Men's Collection, The Women's Collection, Exclusive Luxury, Signature Fragrances, Best Sellers, New Arrivals, and Gift Coffrets.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsIndexPage() {
  const categories = await getCollections();

  return (
    <StoreShell>
      <section className="bg-[#101010] text-[#F8F5EF] py-16 lg:py-22 px-6 border-b border-[#C8A96B]/25">
        <div className="max-w-[1440px] mx-auto text-center space-y-3">
          <span className="text-[11px] uppercase tracking-[0.32em] text-[#C8A96B]">
            Curated Signature Houses
          </span>
          <h1 className="font-luxury text-4xl sm:text-5xl lg:text-6xl text-white">
            Olfactory Collections
          </h1>
          <p className="text-sm sm:text-base text-[#E8DFD2]/80 max-w-2xl mx-auto">
            From commanding smoked agarwood to luminous white florals and private-reserve gift coffrets—discover the house chapter crafted for your presence.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className="group relative block aspect-[3/4] overflow-hidden bg-[#101010] border border-[#E8DFD2] hover:border-[#C8A96B] transition-colors"
            >
              <Image
                src={cat.imageUrl || "/images/collection-men.jpg"}
                alt={cat.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101010]/95 via-[#101010]/35 to-transparent" />
              <div className="absolute inset-4 border border-[#C8A96B]/25 group-hover:border-[#C8A96B]/60 transition-colors pointer-events-none" />

              <div className="absolute inset-x-0 bottom-0 p-6 text-[#F8F5EF]">
                <span className="text-[10px] uppercase tracking-[0.26em] text-[#C8A96B]">
                  {cat.subtitle || "ZEXORA Signature"}
                </span>
                <h2 className="font-luxury text-2xl text-white mt-1">
                  {cat.name}
                </h2>
                {cat.description && (
                  <p className="text-xs text-[#E8DFD2]/75 mt-2 line-clamp-2">
                    {cat.description}
                  </p>
                )}
                <span className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#C8A96B] group-hover:translate-x-1 transition-transform">
                  Explore Collection <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </StoreShell>
  );
}
