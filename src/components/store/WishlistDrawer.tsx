"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/format";

export function WishlistDrawer() {
  const {
    settings,
    wishlist,
    wishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    addToCart,
  } = useStore();

  return (
    <AnimatePresence>
      {wishlistOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWishlistOpen(false)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            aria-label="Saved Fragrances Wishlist"
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#F8F5EF] text-[#101010] shadow-2xl flex flex-col"
          >
            <div className="bg-[#101010] text-[#F8F5EF] px-6 py-5 flex items-center justify-between border-b border-[#C8A96B]/25">
              <div className="flex items-center gap-3">
                <Heart className="w-5 h-5 text-[#C8A96B]" />
                <div>
                  <h2 className="font-luxury text-lg tracking-wider">
                    CURATED WISHLIST
                  </h2>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C8A96B]">
                    {wishlist.length} Saved{" "}
                    {wishlist.length === 1 ? "Fragrance" : "Fragrances"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label="Close wishlist"
                className="p-2 text-[#E8DFD2] hover:text-[#C8A96B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {wishlist.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-14">
                  <Heart className="w-10 h-10 text-[#C8A96B] mb-4" strokeWidth={1.3} />
                  <h3 className="font-luxury text-xl mb-2">No Saved Scents Yet</h3>
                  <p className="text-sm text-[#101010]/65 max-w-xs mb-6">
                    Tap the heart icon on any ZEXORA creation to build your personal olfactory wardrobe.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setWishlistOpen(false)}
                    className="px-7 py-3 bg-[#101010] text-[#F8F5EF] hover:bg-[#C8A96B] hover:text-[#101010] text-xs uppercase tracking-[0.2em] font-semibold transition-colors"
                  >
                    Discover Signatures
                  </Link>
                </div>
              ) : (
                wishlist.map((product) => {
                  const defaultVariant =
                    product.variants.find((v) => v.volumeMl === 100) ||
                    product.variants[0];
                  const image =
                    product.images[0]?.url || "/images/noir-oud-imperial.jpg";
                  const price = defaultVariant
                    ? defaultVariant.price
                    : product.price;

                  return (
                    <div
                      key={product.id}
                      className="flex gap-4 pb-5 border-b border-[#E8DFD2]"
                    >
                      <Link
                        href={`/products/${product.slug}`}
                        onClick={() => setWishlistOpen(false)}
                        className="relative w-20 h-26 bg-[#101010] shrink-0 overflow-hidden"
                      >
                        <Image
                          src={image}
                          alt={product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${product.slug}`}
                              onClick={() => setWishlistOpen(false)}
                              className="font-luxury text-base hover:text-[#A68648] truncate"
                            >
                              {product.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(product)}
                              aria-label="Remove from wishlist"
                              className="text-[#101010]/40 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs text-[#101010]/65">
                            {product.fragranceFamily}
                          </p>
                          <p className="text-sm font-semibold mt-1">
                            {formatPrice(price, settings.currencySymbol)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            addToCart(
                              {
                                productId: product.id,
                                slug: product.slug,
                                name: product.name,
                                image,
                                variantId: defaultVariant?.id,
                                sizeLabel: defaultVariant?.sizeLabel || "100 ml",
                                price,
                                originalPrice: defaultVariant?.originalPrice,
                                quantity: 1,
                                maxStock: defaultVariant?.stock ?? product.stock,
                              },
                              true
                            );
                            setWishlistOpen(false);
                          }}
                          className="mt-2 inline-flex items-center justify-center gap-2 py-2 px-4 bg-[#101010] text-[#F8F5EF] hover:bg-[#C8A96B] hover:text-[#101010] text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Move to Bag
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
