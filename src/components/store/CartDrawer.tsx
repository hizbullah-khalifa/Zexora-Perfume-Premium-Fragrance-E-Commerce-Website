"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const router = useRouter();
  const {
    settings,
    cart,
    cartOpen,
    cartSubtotal,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const freeThreshold = settings.freeShippingThreshold || 15000;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / freeThreshold) * 100);

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            aria-label="Shopping Bag"
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#F8F5EF] text-[#101010] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="bg-[#101010] text-[#F8F5EF] px-6 py-5 flex items-center justify-between border-b border-[#C8A96B]/25">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-[#C8A96B]" />
                <div>
                  <h2 className="font-luxury text-lg tracking-wider">
                    YOUR SHOPPING BAG
                  </h2>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C8A96B]">
                    {cart.reduce((s, i) => s + i.quantity, 0)} Selected{" "}
                    {cart.length === 1 ? "Creation" : "Creations"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping bag"
                className="p-2 text-[#E8DFD2] hover:text-[#C8A96B] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Complimentary shipping bar */}
            <div className="px-6 py-3.5 bg-[#E8DFD2]/55 border-b border-[#E8DFD2]">
              <div className="flex items-center gap-2 text-xs text-[#101010]/85 mb-2">
                <Truck className="w-4 h-4 text-[#A68648] shrink-0" />
                {remainingForFree <= 0 ? (
                  <span>
                    Complimentary <strong className="font-semibold">White-Glove Express Delivery</strong> unlocked.
                  </span>
                ) : (
                  <span>
                    Add{" "}
                    <strong className="font-semibold">
                      {formatPrice(remainingForFree, settings.currencySymbol)}
                    </strong>{" "}
                    for complimentary express delivery.
                  </span>
                )}
              </div>
              <div className="h-1 w-full bg-[#E8DFD2] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-[#C8A96B]"
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-14">
                  <div className="w-16 h-16 rounded-full border border-[#C8A96B]/40 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#C8A96B]" />
                  </div>
                  <h3 className="font-luxury text-xl text-[#101010] mb-2">
                    Your Bag Is Empty
                  </h3>
                  <p className="text-sm text-[#101010]/65 max-w-xs mb-6">
                    Explore our artisanal Extraits de Parfum and bespoke gift coffrets to discover your signature scent.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="px-7 py-3 bg-[#101010] text-[#F8F5EF] hover:bg-[#C8A96B] hover:text-[#101010] text-xs uppercase tracking-[0.2em] font-semibold transition-colors"
                  >
                    Explore Fragrances
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={`${item.productId}-${item.sizeLabel}`}
                    className="flex gap-4 pb-5 border-b border-[#E8DFD2]"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="relative w-20 h-26 bg-[#101010] shrink-0 overflow-hidden border border-[#E8DFD2]"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="font-luxury text-base text-[#101010] hover:text-[#A68648] truncate"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(item.productId, item.sizeLabel)
                            }
                            aria-label={`Remove ${item.name}`}
                            className="text-[#101010]/40 hover:text-red-700 transition-colors p-0.5"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#A68648] mt-0.5">
                          Bottle Size: {item.sizeLabel}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#E8DFD2] bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.productId,
                                item.sizeLabel,
                                item.quantity - 1
                              )
                            }
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#F8F5EF]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.productId,
                                item.sizeLabel,
                                item.quantity + 1
                              )
                            }
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center hover:bg-[#F8F5EF]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-semibold text-[#101010]">
                            {formatPrice(
                              item.price * item.quantity,
                              settings.currencySymbol
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-6 bg-[#FFFFFF] border-t border-[#E8DFD2] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#101010]/70">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#101010]">
                      {formatPrice(cartSubtotal, settings.currencySymbol)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#101010]/70 text-xs">
                    <span>Atelier Packaging & Sample Vial</span>
                    <span className="text-[#A68648] font-medium">Complimentary</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    router.push("/checkout");
                  }}
                  className="block w-full py-4 text-center bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold transition-colors duration-300"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
