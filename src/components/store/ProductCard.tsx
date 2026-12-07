"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

export function ProductCard({
  product,
  index = 0,
}: {
  product: ProductDTO;
  index?: number;
}) {
  const {
    settings,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setQuickViewProduct,
  } = useStore();
  const [hovered, setHovered] = useState(false);

  const primaryImage =
    product.images[0]?.url || "/images/noir-oud-imperial.jpg";
  const secondaryImage = product.images[1]?.url || primaryImage;
  const liked = isInWishlist(product.id);

  const defaultVariant =
    product.variants.find((v) => v.volumeMl === 100) || product.variants[0];
  const displayPrice = defaultVariant ? defaultVariant.price : product.price;
  const displayOriginal = defaultVariant
    ? defaultVariant.originalPrice
    : product.originalPrice;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: primaryImage,
      variantId: defaultVariant?.id,
      sizeLabel: defaultVariant?.sizeLabel || "100 ml",
      price: displayPrice,
      originalPrice: displayOriginal,
      quantity: 1,
      maxStock: defaultVariant?.stock ?? product.stock,
    });
  };

  const categoryLabel =
    product.categories[0]?.name ||
    (product.genderLine === "MEN"
      ? "The Men's Collection"
      : product.genderLine === "WOMEN"
      ? "The Women's Collection"
      : "Gift Collection");

  return (
    <motion.article
      initial={{ opacity: 0.94, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.2) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col bg-[#FFFFFF] border border-[#E8DFD2] hover:border-[#C8A96B]/70 transition-all duration-500 shadow-[0_8px_30px_rgba(16,16,16,0.04)] hover:shadow-[0_22px_50px_rgba(16,16,16,0.10)]"
    >
      {/* Image Frame */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#101010]">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <Image
            src={primaryImage}
            alt={product.images[0]?.alt || product.name}
            fill
            loading="eager"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />
          {hovered && secondaryImage !== primaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} editorial view`}
              fill
              loading="eager"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover scale-105 transition-opacity duration-500"
            />
          )}
        </Link>

        {/* Subtle gradient bottom overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#101010]/70 via-[#101010]/20 to-transparent" />

        {/* Badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 z-10">
          {product.discountPercent > 0 && (
            <span className="px-2.5 py-1 bg-[#C8A96B] text-[#101010] text-[10px] font-bold tracking-[0.18em] uppercase">
              Save {product.discountPercent}%
            </span>
          )}
          {product.isExclusive && (
            <span className="px-2.5 py-1 bg-[#101010]/85 backdrop-blur-sm border border-[#C8A96B]/40 text-[#C8A96B] text-[9px] font-semibold tracking-[0.2em] uppercase">
              Private Reserve
            </span>
          )}
          {!product.isExclusive && product.isNewArrival && (
            <span className="px-2.5 py-1 bg-[#F8F5EF]/95 text-[#101010] text-[9px] font-semibold tracking-[0.2em] uppercase">
              New Edition
            </span>
          )}
        </div>

        {/* Action Icons: Wishlist + Quick View */}
        <div className="absolute top-3.5 right-3.5 flex flex-col gap-2 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product);
            }}
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 ${
              liked
                ? "bg-[#C8A96B] border-[#C8A96B] text-[#101010]"
                : "bg-[#101010]/65 border-white/20 text-white hover:bg-[#C8A96B] hover:border-[#C8A96B] hover:text-[#101010]"
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#101010]/65 backdrop-blur-md border border-white/20 text-white hover:bg-[#C8A96B] hover:border-[#C8A96B] hover:text-[#101010] transition-all duration-300"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Add to Bag reveal bar */}
        <div className="absolute inset-x-3 bottom-3 z-10 translate-y-2 opacity-95 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 transition-all duration-300">
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className="w-full py-2.5 px-4 bg-[#101010]/92 hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] border border-[#C8A96B]/50 text-[11px] uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 transition-colors duration-300 disabled:opacity-50"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {product.stock > 0 ? "Add to Bag" : "Sold Out"}
          </button>
        </div>
      </div>

      {/* Product Metadata */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#A68648] font-semibold truncate">
              {categoryLabel}
            </span>
            <div className="flex items-center gap-1 text-xs text-[#101010] shrink-0">
              <Star className="w-3 h-3 fill-[#C8A96B] text-[#C8A96B]" />
              <span className="font-semibold">{product.rating.toFixed(1)}</span>
              <span className="text-[#101010]/50 text-[11px]">
                ({product.reviewCount})
              </span>
            </div>
          </div>

          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="font-luxury text-xl text-[#101010] group-hover:text-[#A68648] transition-colors leading-snug">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-[#101010]/65 mt-1 line-clamp-1">
            {product.subtitle || product.fragranceFamily}
          </p>
        </div>

        {/* Bottle sizes & Price */}
        <div className="pt-3 border-t border-[#E8DFD2]/80 flex items-end justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {product.variants.slice(0, 3).map((v) => (
              <span
                key={v.id}
                className="text-[10px] px-2 py-0.5 bg-[#F8F5EF] border border-[#E8DFD2] text-[#101010]/80 tracking-wide"
              >
                {v.sizeLabel}
              </span>
            ))}
          </div>

          <div className="text-right shrink-0">
            {displayOriginal && displayOriginal > displayPrice && (
              <span className="block text-[11px] text-[#101010]/45 line-through">
                {formatPrice(displayOriginal, settings.currencySymbol)}
              </span>
            )}
            <span className="text-base font-semibold text-[#101010]">
              {formatPrice(displayPrice, settings.currencySymbol)}
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
