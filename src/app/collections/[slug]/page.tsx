import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCollections, getProducts } from "@/lib/store-queries";
import { StoreShell } from "@/components/store/StoreShell";
import { ProductCard } from "@/components/store/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCollections();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return { title: "Collection Not Found" };

  return {
    title: category.name,
    description:
      category.description ||
      `Explore ${category.name} by ZEXORA PERFUME.`,
    alternates: { canonical: `/collections/${slug}` },
    openGraph: {
      title: `${category.name} | ZEXORA PERFUME`,
      description: category.description || undefined,
      images: category.imageUrl ? [{ url: category.imageUrl }] : undefined,
    },
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, products] = await Promise.all([
    getCollections(),
    getProducts({ category: slug, sort: "featured" }),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) {
    notFound();
  }

  return (
    <StoreShell>
      {/* Editorial Hero */}
      <section className="relative bg-[#101010] text-[#F8F5EF] overflow-hidden border-b border-[#C8A96B]/25">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#C8A96B] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Collections
            </Link>
            <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96B]">
              {category.subtitle || "ZEXORA Olfactory Edition"}
            </p>
            <h1 className="font-luxury text-4xl sm:text-5xl lg:text-6xl text-white leading-tight">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-base text-[#E8DFD2]/85 max-w-xl leading-relaxed">
                {category.description}
              </p>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] max-w-md ml-auto overflow-hidden border border-[#C8A96B]/40">
              <Image
                src={category.imageUrl || "/images/collection-men.jpg"}
                alt={category.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 450px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Collection Fragrances */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-24">
        <div className="flex items-center justify-between mb-10 pb-4 border-b border-[#E8DFD2]">
          <p className="text-xs uppercase tracking-[0.22em] text-[#101010]/70">
            {products.length} {products.length === 1 ? "Creation" : "Creations"} in Collection
          </p>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-[0.2em] text-[#A68648] hover:text-[#101010]"
          >
            Browse All Fragrances →
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="py-20 text-center bg-[#FFFFFF] border border-[#E8DFD2]">
            <h2 className="font-luxury text-2xl mb-2">Curating New Editions</h2>
            <p className="text-sm text-[#101010]/65 mb-6">
              New creations for {category.name} are arriving shortly from our atelier.
            </p>
            <Link
              href="/shop"
              className="px-8 py-3.5 bg-[#101010] text-[#F8F5EF] text-xs uppercase tracking-[0.22em]"
            >
              Explore All Perfumes
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {products.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </section>
    </StoreShell>
  );
}
