"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import type { ProductDTO } from "@/lib/types";
import { formatPrice } from "@/lib/format";

const QUICK_NOTES = ["Oud", "Sandalwood", "Rose", "Amber", "Cedar", "Saffron"];

export function SearchModal() {
  const { settings, searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(query)}&limit=6`
        );
        if (res.ok && active) {
          const data = await res.json();
          setResults(data.products || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, searchOpen]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#101010]/95 backdrop-blur-xl text-[#F8F5EF] overflow-y-auto"
        >
          <div className="max-w-5xl mx-auto px-6 py-10">
            <div className="flex items-center justify-between mb-10">
              <span className="text-[11px] uppercase tracking-[0.3em] text-[#C8A96B]">
                ZEXORA Olfactory Search
              </span>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-2 text-[#E8DFD2] hover:text-[#C8A96B] transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="relative border-b border-[#C8A96B]/40 pb-4 mb-6">
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-6 h-6 text-[#C8A96B]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
                placeholder="Search by perfume, note, or fragrance family..."
                className="w-full bg-transparent pl-10 pr-4 text-2xl sm:text-3xl font-luxury text-white placeholder:text-white/30 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-10">
              <span className="text-[11px] uppercase tracking-[0.2em] text-white/50 mr-2">
                Signature Notes:
              </span>
              {QUICK_NOTES.map((note) => (
                <button
                  key={note}
                  type="button"
                  onClick={() => setQuery(note)}
                  className="px-3.5 py-1.5 rounded-full border border-[#C8A96B]/30 text-xs text-[#E8DFD2] hover:bg-[#C8A96B] hover:text-[#101010] transition-colors"
                >
                  {note}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-32 bg-white/5 animate-pulse border border-white/10"
                  />
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-luxury text-2xl text-white/80 mb-2">
                  No creations found for &ldquo;{query}&rdquo;
                </p>
                <p className="text-sm text-white/50">
                  Try searching for Oud, Sandalwood, Rose, Amber, or browse all collections.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="group flex gap-4 p-3 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-[#C8A96B]/50 transition-all"
                  >
                    <div className="relative w-20 h-24 shrink-0 overflow-hidden bg-black">
                      <Image
                        src={
                          product.images[0]?.url || "/images/noir-oud-imperial.jpg"
                        }
                        alt={product.name}
                        fill
                        sizes="80px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[#C8A96B]">
                          {product.fragranceFamily}
                        </span>
                        <h3 className="font-luxury text-lg text-white group-hover:text-[#C8A96B] truncate">
                          {product.name}
                        </h3>
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#E8DFD2]">
                        <span className="font-semibold">
                          {formatPrice(product.price, settings.currencySymbol)}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C8A96B] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-10 pt-6 border-t border-white/10 text-center">
              <Link
                href={query ? `/shop?q=${encodeURIComponent(query)}` : "/shop"}
                onClick={() => setSearchOpen(false)}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-[#C8A96B] hover:text-white transition-colors"
              >
                View Full Fragrance Catalogue <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
