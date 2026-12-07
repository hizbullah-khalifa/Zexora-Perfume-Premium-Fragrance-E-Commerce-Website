"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { CategorySummaryDTO, ProductDTO } from "@/lib/types";
import { ProductCard } from "./ProductCard";

const PRICE_RANGES = [
  { id: "all", label: "All Prices", min: 0, max: 9999999 },
  { id: "under-24000", label: "Under PKR 24,000", min: 0, max: 23999 },
  { id: "24000-32000", label: "PKR 24,000 – PKR 32,000", min: 24000, max: 32000 },
  { id: "over-32000", label: "PKR 32,000+", min: 32001, max: 9999999 },
];

export function ShopCatalogue({
  initialProducts,
  categories,
  initialCategory = "all",
  initialQuery = "",
}: {
  initialProducts: ProductDTO[];
  categories: CategorySummaryDTO[];
  initialCategory?: string;
  initialQuery?: string;
}) {
  const [search, setSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedGender, setSelectedGender] = useState<string>("ALL");
  const [priceRangeId, setPriceRangeId] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === priceRangeId) || PRICE_RANGES[0];
    const q = search.trim().toLowerCase();

    const list = initialProducts.filter((p) => {
      if (q) {
        const hay = [
          p.name,
          p.subtitle || "",
          p.fragranceFamily,
          p.description,
          ...p.topNotes,
          ...p.heartNotes,
          ...p.baseNotes,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (selectedGender !== "ALL" && p.genderLine !== selectedGender) {
        return false;
      }

      if (selectedCategory !== "all") {
        if (selectedCategory === "best-sellers") {
          if (!p.isBestSeller && !p.categories.some((c) => c.slug === "best-sellers")) {
            return false;
          }
        } else if (selectedCategory === "new-arrivals") {
          if (!p.isNewArrival && !p.categories.some((c) => c.slug === "new-arrivals")) {
            return false;
          }
        } else if (selectedCategory === "exclusive-luxury") {
          if (!p.isExclusive && !p.categories.some((c) => c.slug === "exclusive-luxury")) {
            return false;
          }
        } else if (!p.categories.some((c) => c.slug === selectedCategory)) {
          return false;
        }
      }

      if (p.price < range.min || p.price > range.max) {
        return false;
      }

      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        sorted.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "featured":
      default:
        sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
        break;
    }

    return sorted;
  }, [
    initialProducts,
    search,
    selectedCategory,
    selectedGender,
    priceRangeId,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedGender("ALL");
    setPriceRangeId("all");
    setSortBy("featured");
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-12 lg:py-16">
      {/* Search + Sort Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-8 border-b border-[#E8DFD2]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#A68648] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by perfume, oud, rose, sandalwood..."
            className="w-full pl-11 pr-10 py-3 bg-[#FFFFFF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm text-[#101010]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#101010]/40 hover:text-[#101010]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-3 bg-[#FFFFFF] border border-[#E8DFD2] text-xs uppercase tracking-[0.18em] font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#C8A96B]" />
            Filters
          </button>

          <span className="hidden sm:inline text-xs text-[#101010]/60">
            Showing <strong className="text-[#101010]">{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "creation" : "creations"}
          </span>

          <select
            aria-label="Sort fragrances"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-3 bg-[#FFFFFF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-xs uppercase tracking-[0.14em] font-medium"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest Editions</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Main Layout */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-8 ${
            mobileFiltersOpen ? "block" : "hidden lg:block"
          }`}
        >
          {/* Collections */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.24em] text-[#A68648] font-semibold mb-4">
              Collections
            </h3>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`w-full text-left px-3 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
                  selectedCategory === "all"
                    ? "bg-[#101010] text-[#F8F5EF] font-semibold"
                    : "hover:bg-[#E8DFD2]/50 text-[#101010]/80"
                }`}
              >
                All Fragrances
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`w-full text-left px-3 py-2 text-xs uppercase tracking-[0.14em] flex items-center justify-between transition-colors ${
                    selectedCategory === cat.slug
                      ? "bg-[#101010] text-[#F8F5EF] font-semibold"
                      : "hover:bg-[#E8DFD2]/50 text-[#101010]/80"
                  }`}
                >
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Fragrance Line */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.24em] text-[#A68648] font-semibold mb-4">
              Fragrance Line
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {["ALL", "MEN", "WOMEN", "GIFT"].map((line) => (
                <button
                  key={line}
                  type="button"
                  aria-pressed={selectedGender === line}
                  onClick={() => setSelectedGender(line)}
                  className={`py-2 px-3 text-[11px] uppercase tracking-[0.16em] border transition-colors cursor-pointer ${
                    selectedGender === line
                      ? "bg-[#C8A96B] border-[#C8A96B] text-[#101010] font-semibold"
                      : "bg-[#FFFFFF] border-[#E8DFD2] text-[#101010]/80 hover:border-[#C8A96B]"
                  }`}
                >
                  {line === "ALL" ? "All Lines" : line}
                </button>
              ))}
            </div>
          </div>

          {/* Price Tier */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.24em] text-[#A68648] font-semibold mb-4">
              Price Tier
            </h3>
            <div className="space-y-1.5">
              {PRICE_RANGES.map((range) => (
                <button
                  key={range.id}
                  type="button"
                  onClick={() => setPriceRangeId(range.id)}
                  className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                    priceRangeId === range.id
                      ? "bg-[#101010] text-[#F8F5EF] font-semibold"
                      : "hover:bg-[#E8DFD2]/50 text-[#101010]/80"
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="w-full py-2.5 border border-[#101010]/30 hover:border-[#101010] text-xs uppercase tracking-[0.2em] font-medium transition-colors"
          >
            Reset All Filters
          </button>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-20 text-center bg-[#FFFFFF] border border-[#E8DFD2] px-6"
            >
              <h3 className="font-luxury text-2xl text-[#101010] mb-2">
                No Matching Fragrances
              </h3>
              <p className="text-sm text-[#101010]/65 max-w-md mx-auto mb-6">
                Adjust your price filter, collection, or search query to explore more of the ZEXORA catalogue.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-7 py-3 bg-[#101010] text-[#F8F5EF] text-xs uppercase tracking-[0.2em]"
              >
                Show All Fragrances
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-7">
              {filtered.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
