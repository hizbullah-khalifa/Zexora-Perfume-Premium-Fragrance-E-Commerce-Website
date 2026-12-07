"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, ShoppingBag, Star, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/format";

export function QuickViewModal() {
  const {
    settings,
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  const [variantState, setVariantState] = useState<{ id: string; idx: number }>({
    id: "",
    idx: 0,
  });
  const [imgState, setImgState] = useState<{ id: string; idx: number }>({
    id: "",
    idx: 0,
  });

  if (!quickViewProduct) return null;

  const selectedVariantIdx =
    variantState.id === quickViewProduct.id ? variantState.idx : 0;
  const selectedImgIdx =
    imgState.id === quickViewProduct.id ? imgState.idx : 0;
  const setSelectedVariantIdx = (idx: number) =>
    setVariantState({ id: quickViewProduct.id, idx });
  const setSelectedImgIdx = (idx: number) =>
    setImgState({ id: quickViewProduct.id, idx });

  const variants = quickViewProduct.variants;
  const activeVariant = variants[selectedVariantIdx] || variants[0];
  const price = activeVariant ? activeVariant.price : quickViewProduct.price;
  const originalPrice = activeVariant
    ? activeVariant.originalPrice
    : quickViewProduct.originalPrice;
  const stock = activeVariant ? activeVariant.stock : quickViewProduct.stock;
  const images = quickViewProduct.images.length
    ? quickViewProduct.images
    : [{ id: "def", url: "/images/noir-oud-imperial.jpg", alt: quickViewProduct.name, sortOrder: 0, isPrimary: true }];

  const liked = isInWishlist(quickViewProduct.id);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setQuickViewProduct(null)}
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.3 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl bg-[#F8F5EF] text-[#101010] border border-[#C8A96B]/40 shadow-2xl grid grid-cols-1 md:grid-cols-2 overflow-hidden my-auto"
        >
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            aria-label="Close quick view"
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#101010]/80 text-white hover:bg-[#C8A96B] hover:text-[#101010] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left Gallery */}
          <div className="bg-[#101010] relative flex flex-col">
            <div className="relative aspect-[3/4] w-full">
              <Image
                src={images[selectedImgIdx]?.url || images[0].url}
                alt={quickViewProduct.name}
                fill
                sizes="(max-width: 768px) 100vw, 450px"
                className="object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-3 bg-[#101010] border-t border-white/10">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImgIdx(i)}
                    className={`relative w-14 h-16 overflow-hidden border transition-all ${
                      selectedImgIdx === i
                        ? "border-[#C8A96B]"
                        : "border-white/15 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt || quickViewProduct.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Info */}
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#A68648] font-semibold">
                  {quickViewProduct.concentration}
                </span>
                <div className="flex items-center gap-1 text-xs">
                  <Star className="w-3.5 h-3.5 fill-[#C8A96B] text-[#C8A96B]" />
                  <span className="font-semibold">
                    {quickViewProduct.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              <h2 className="font-luxury text-3xl text-[#101010]">
                {quickViewProduct.name}
              </h2>
              <p className="text-sm text-[#101010]/70 mt-1">
                {quickViewProduct.subtitle}
              </p>

              <div className="flex items-baseline gap-3 mt-4">
                <span className="text-2xl font-semibold text-[#101010]">
                  {formatPrice(price, settings.currencySymbol)}
                </span>
                {originalPrice && originalPrice > price && (
                  <span className="text-sm text-[#101010]/45 line-through">
                    {formatPrice(originalPrice, settings.currencySymbol)}
                  </span>
                )}
              </div>

              <p className="text-sm text-[#101010]/80 leading-relaxed mt-4">
                {quickViewProduct.description}
              </p>

              {/* Olfactory Notes */}
              <div className="mt-5 p-4 bg-[#E8DFD2]/50 border border-[#E8DFD2] space-y-2 text-xs">
                <div>
                  <span className="uppercase tracking-[0.18em] text-[#A68648] font-semibold mr-2">
                    Top:
                  </span>
                  <span>{quickViewProduct.topNotes.join(" · ")}</span>
                </div>
                <div>
                  <span className="uppercase tracking-[0.18em] text-[#A68648] font-semibold mr-2">
                    Heart:
                  </span>
                  <span>{quickViewProduct.heartNotes.join(" · ")}</span>
                </div>
                <div>
                  <span className="uppercase tracking-[0.18em] text-[#A68648] font-semibold mr-2">
                    Base:
                  </span>
                  <span>{quickViewProduct.baseNotes.join(" · ")}</span>
                </div>
              </div>

              {/* Bottle Sizes */}
              {variants.length > 0 && (
                <div className="mt-5">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold mb-2">
                    Select Bottle Volume
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {variants.map((v, i) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantIdx(i)}
                        className={`px-4 py-2 text-xs border transition-colors ${
                          selectedVariantIdx === i
                            ? "bg-[#101010] text-[#F8F5EF] border-[#101010]"
                            : "bg-white text-[#101010] border-[#E8DFD2] hover:border-[#C8A96B]"
                        }`}
                      >
                        {v.sizeLabel} — {formatPrice(v.price, settings.currencySymbol)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-[#E8DFD2] space-y-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={stock <= 0}
                  onClick={() => {
                    addToCart({
                      productId: quickViewProduct.id,
                      slug: quickViewProduct.slug,
                      name: quickViewProduct.name,
                      image: images[0].url,
                      variantId: activeVariant?.id,
                      sizeLabel: activeVariant?.sizeLabel || "100 ml",
                      price,
                      originalPrice,
                      quantity: 1,
                      maxStock: stock,
                    });
                    setQuickViewProduct(null);
                  }}
                  className="flex-1 py-3.5 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {stock > 0 ? "Add to Bag" : "Out of Stock"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct)}
                  aria-label="Toggle wishlist"
                  className={`px-4 border transition-colors ${
                    liked
                      ? "bg-[#C8A96B] border-[#C8A96B] text-[#101010]"
                      : "bg-white border-[#E8DFD2] text-[#101010] hover:border-[#C8A96B]"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
                </button>
              </div>

              <Link
                href={`/products/${quickViewProduct.slug}`}
                onClick={() => setQuickViewProduct(null)}
                className="flex items-center justify-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A68648] hover:text-[#101010] py-1.5 transition-colors"
              >
                Read Full Olfactory Editorial <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
