"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Award,
  Gift,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import type {
  BannerDTO,
  CategorySummaryDTO,
  ProductDTO,
  SiteSettingsDTO,
} from "@/lib/types";
import { ProductCard } from "./ProductCard";

const PRODUCT_TABS = [
  { id: "all", label: "Signature Icons" },
  { id: "best", label: "Best Sellers" },
  { id: "new", label: "New Arrivals" },
  { id: "exclusive", label: "Exclusive Luxury" },
] as const;

type TabId = (typeof PRODUCT_TABS)[number]["id"];

export function HomeExperience({
  settings,
  categories,
  products,
  banners,
}: {
  settings: SiteSettingsDTO;
  categories: CategorySummaryDTO[];
  products: ProductDTO[];
  banners: BannerDTO[];
}) {
  const [activeTab, setActiveTab] = useState<TabId>("all");

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const heroImageY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0.15]);

  const heroBanner = banners.find((b) => b.placement === "HERO");
  const promoBanner = banners.find((b) => b.placement === "PROMO");

  const primaryTriptychSlugs = ["men", "women", "exclusive-luxury"];
  const primaryCollections = primaryTriptychSlugs
    .map((slug) => categories.find((c) => c.slug === slug))
    .filter((c): c is CategorySummaryDTO => Boolean(c));

  const secondaryOrder = [
    "signature-fragrances",
    "best-sellers",
    "new-arrivals",
    "gift-collection",
  ];
  const secondaryCollections = secondaryOrder
    .map((slug) => categories.find((c) => c.slug === slug))
    .filter((c): c is CategorySummaryDTO => Boolean(c));

  const filteredProducts = useMemo(() => {
    switch (activeTab) {
      case "best":
        return products.filter((p) => p.isBestSeller).slice(0, 8);
      case "new":
        return products.filter((p) => p.isNewArrival).slice(0, 8);
      case "exclusive":
        return products.filter((p) => p.isExclusive).slice(0, 8);
      case "all":
      default:
        return products.slice(0, 8);
    }
  }, [activeTab, products]);

  const heroTitle = heroBanner?.title || settings.heroHeadline;
  const heroSubtitle = heroBanner?.subtitle || settings.heroSubheadline;
  const heroImage = heroBanner?.imageUrl || settings.heroImageUrl;

  return (
    <div className="overflow-x-hidden">
      {/* 1. SPECTACULAR CINEMATIC HERO */}
      <section
        ref={heroRef}
        className="relative min-h-[92vh] lg:min-h-[96vh] bg-[#101010] text-[#F8F5EF] flex items-center overflow-hidden"
      >
        {/* Parallax Obsidian Bottle Backdrop */}
        <motion.div
          style={{ scale: heroImageScale, y: heroImageY }}
          initial={{ scale: 1.08, opacity: 0.75 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={heroImage}
            alt="ZEXORA PERFUME Signature Obsidian Flacon"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center lg:object-right"
          />
        </motion.div>

        {/* Left-to-right obsidian chiaroscuro gradient for crisp editorial typography */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101010] via-[#101010]/78 to-[#101010]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-transparent to-[#101010]/40" />

        <motion.div
          style={{ opacity: heroTextOpacity }}
          className="relative z-10 max-w-[1440px] mx-auto w-full px-6 sm:px-10 lg:px-14 pt-28 pb-24"
        >
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0.9, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-3 mb-6"
            >
              <span className="w-8 h-[1px] bg-[#C8A96B]" />
              <span className="text-[11px] uppercase tracking-[0.34em] text-[#C8A96B] font-semibold">
                {heroBanner?.badge || "HAUTE PARFUMERIE • LAHORE & GRASSE"}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0.92, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="font-luxury text-4xl sm:text-5xl md:text-6xl xl:text-[4.25rem] leading-[1.06] tracking-tight text-white"
            >
              {heroTitle}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0.92, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-6 text-base sm:text-lg text-[#E8DFD2]/90 leading-relaxed max-w-xl font-light"
            >
              {heroSubtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0.95, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link
                href={heroBanner?.ctaLink || "/shop"}
                className="group px-8 py-4 bg-[#C8A96B] hover:bg-[#dec48e] text-[#101010] text-xs uppercase tracking-[0.24em] font-semibold inline-flex items-center gap-3 transition-all duration-300 shadow-[0_14px_34px_rgba(200,169,107,0.28)]"
              >
                <span>{heroBanner?.ctaText || "EXPLORE COLLECTION"}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href={heroBanner?.secondaryCtaLink || "/about"}
                className="px-8 py-4 border border-[#C8A96B]/60 hover:border-[#C8A96B] hover:bg-[#C8A96B]/10 text-[#F8F5EF] text-xs uppercase tracking-[0.24em] font-medium transition-all duration-300"
              >
                {heroBanner?.secondaryCtaText || "DISCOVER ZEXORA"}
              </Link>
            </motion.div>

            {/* Subtle Olfactory Pillars */}
            <motion.div
              initial={{ opacity: 0.9, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-14 pt-7 border-t border-white/10 grid grid-cols-3 gap-6 max-w-lg text-xs"
            >
              <div>
                <p className="font-luxury text-lg text-[#C8A96B]">32%</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#E8DFD2]/70 mt-0.5">
                  Extrait Concentration
                </p>
              </div>
              <div>
                <p className="font-luxury text-lg text-[#C8A96B]">180 Days</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#E8DFD2]/70 mt-0.5">
                  Oak Maceration
                </p>
              </div>
              <div>
                <p className="font-luxury text-lg text-[#C8A96B]">Grasse</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#E8DFD2]/70 mt-0.5">
                  Rare Absolutes
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="hidden md:flex absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-2 text-[9px] uppercase tracking-[0.3em] text-[#C8A96B]/80"
        >
          <span>Scroll to Explore</span>
          <span className="w-[1px] h-6 bg-gradient-to-b from-[#C8A96B] to-transparent" />
        </motion.div>
      </section>

      {/* 2. LUXURY COLLECTIONS: MEN / WOMEN / UNISEX TRIPTYCH */}
      <section className="py-20 lg:py-28 px-6 lg:px-12 max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-[11px] uppercase tracking-[0.3em] text-[#A68648] font-semibold">
              Curated Olfactory Houses
            </span>
            <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl text-[#101010] mt-2">
              The Signature Collections
            </h2>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#101010] hover:text-[#A68648] border-b border-[#101010] hover:border-[#A68648] pb-1 transition-colors self-start"
          >
            View All Collections <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {primaryCollections.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0.94, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
            >
              <Link
                href={`/collections/${cat.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden bg-[#101010] border border-[#E8DFD2]"
              >
                <Image
                  src={cat.imageUrl || "/images/collection-men.jpg"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101010]/95 via-[#101010]/60 via-45% to-transparent" />
                <div className="absolute inset-4 border border-[#C8A96B]/25 group-hover:border-[#C8A96B]/60 transition-colors pointer-events-none" />

                <div className="absolute inset-x-0 bottom-0 p-7 sm:p-8 text-[#F8F5EF] drop-shadow-sm">
                  <span className="text-[10px] uppercase tracking-[0.28em] text-[#C8A96B] font-semibold">
                    {cat.subtitle}
                  </span>
                  <h3 className="font-luxury text-2xl sm:text-3xl text-white mt-1.5">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#E8DFD2]/90 mt-2 line-clamp-2 max-w-xs">
                    {cat.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#C8A96B] group-hover:translate-x-1 transition-transform">
                    Explore Collection <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Remaining 4 Curated Collections Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {secondaryCollections.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0.94, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.4, delay: idx * 0.04 }}
            >
              <Link
                href={`/collections/${cat.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden bg-[#101010] border border-[#E8DFD2] hover:border-[#C8A96B] transition-colors"
              >
                <Image
                  src={cat.imageUrl || "/images/ambre-souverain.jpg"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101010]/95 via-[#101010]/55 via-45% to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 drop-shadow-sm">
                  <p className="text-[9px] uppercase tracking-[0.25em] text-[#C8A96B] font-semibold">
                    {cat.subtitle}
                  </p>
                  <h3 className="font-luxury text-lg text-white mt-1">
                    {cat.name}
                  </h3>
                  <span className="mt-2 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#E8DFD2] group-hover:text-[#C8A96B] transition-colors">
                    Explore <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. SIGNATURE PRODUCT EXPERIENCE */}
      <section
        id="signature-fragrances"
        className="scroll-mt-28 py-20 lg:py-28 bg-[#FFFFFF] border-y border-[#E8DFD2]"
      >
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
            <div>
              <span className="text-[11px] uppercase tracking-[0.3em] text-[#A68648] font-semibold">
                Artisanal Bottlings
              </span>
              <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl text-[#101010] mt-2">
                Signature Fragrances
              </h2>
            </div>

            {/* Interactive Tab Switcher */}
            <div className="flex flex-wrap gap-2 sm:gap-6 border-b border-[#E8DFD2]">
              {PRODUCT_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative pb-3 text-xs uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "text-[#101010] border-b-2 border-[#C8A96B]"
                        : "text-[#101010]/55 hover:text-[#101010]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {filteredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-3 px-10 py-4 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.24em] font-semibold transition-all duration-300"
            >
              Shop Complete Collection <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. PREMIUM BRAND STORY EDITORIAL */}
      <section
        id="brand-story"
        className="py-20 lg:py-32 px-6 lg:px-12 max-w-[1440px] mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0.94, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative aspect-[3/4] max-w-xl mx-auto bg-[#E8DFD2] p-3 sm:p-4 border border-[#C8A96B]/40">
              <div className="relative w-full h-full overflow-hidden">
                <Image
                  src={settings.storyImageUrl || "/images/brand-story-atelier.jpg"}
                  alt="ZEXORA Parfumerie Atelier"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              {/* Floating Atelier Plaque */}
              <div className="absolute -bottom-5 right-4 sm:right-8 bg-[#101010] text-[#F8F5EF] px-6 py-4 border border-[#C8A96B]/50 shadow-xl">
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#C8A96B]">
                  {settings.atelierLocation}
                </p>
                <p className="font-luxury text-lg text-white mt-0.5">
                  Small-Batch Maceration
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0.94, x: 12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-3">
              <span className="w-8 h-[1px] bg-[#C8A96B]" />
              <span className="text-[11px] uppercase tracking-[0.3em] text-[#A68648] font-semibold">
                {settings.storySubheadline}
              </span>
            </div>

            <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl text-[#101010] leading-[1.12]">
              {settings.storyHeadline}
            </h2>

            <div className="space-y-4 text-[#101010]/80 text-base leading-relaxed whitespace-pre-line">
              {settings.storyBody}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="p-5 bg-[#FFFFFF] border border-[#E8DFD2]">
                <Sparkles className="w-5 h-5 text-[#C8A96B] mb-2.5" />
                <h3 className="font-luxury text-lg text-[#101010]">
                  Uncompromising Sourcing
                </h3>
                <p className="text-xs text-[#101010]/65 mt-1 leading-relaxed">
                  First-harvest Centifolia rose, rare Mysore sandalwood, and wild Laotian agarwood.
                </p>
              </div>
              <div className="p-5 bg-[#FFFFFF] border border-[#E8DFD2]">
                <Award className="w-5 h-5 text-[#C8A96B] mb-2.5" />
                <h3 className="font-luxury text-lg text-[#101010]">
                  Architectural Crystal
                </h3>
                <p className="text-xs text-[#101010]/65 mt-1 leading-relaxed">
                  Thick-walled French flacons crowned with weighted brushed champagne-gold caps.
                </p>
              </div>
            </div>

            <div className="pt-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-3 px-8 py-4 border border-[#101010] text-[#101010] hover:bg-[#101010] hover:text-[#F8F5EF] text-xs uppercase tracking-[0.22em] font-semibold transition-all duration-300"
              >
                Explore Our Heritage <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. BESPOKE GIFT COFFRET SPOTLIGHT (OBSIDIAN FEATURE) */}
      <section className="bg-[#101010] text-[#F8F5EF] border-y border-[#C8A96B]/25">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 order-2 lg:order-1">
            <span className="inline-block text-[11px] uppercase tracking-[0.3em] text-[#C8A96B] font-semibold">
              {promoBanner?.badge || "LIMITED ATELIER PACKAGING"}
            </span>
            <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl text-white leading-tight">
              {promoBanner?.title || "PRIVATE RESERVE GIFT COFFRETS"}
            </h2>
            <p className="text-[#E8DFD2]/85 text-base leading-relaxed max-w-xl">
              {promoBanner?.subtitle ||
                "Presented in signature obsidian rigid boxes lined with champagne satin and complimentary hand-calligraphed gift cards."}
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href={promoBanner?.ctaLink || "/collections/gift-collection"}
                className="px-8 py-4 bg-[#C8A96B] hover:bg-[#dec48e] text-[#101010] text-xs uppercase tracking-[0.24em] font-semibold inline-flex items-center gap-3 transition-colors"
              >
                {promoBanner?.ctaText || "EXPLORE GIFT SETS"}{" "}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/track-order"
                className="px-8 py-4 border border-white/25 hover:border-[#C8A96B] text-[#F8F5EF] text-xs uppercase tracking-[0.22em] transition-colors"
              >
                Track Your Parcel
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative aspect-[4/3] overflow-hidden border border-[#C8A96B]/30">
              <Image
                src={promoBanner?.imageUrl || "/images/collection-gift.jpg"}
                alt="ZEXORA Gift Coffret Collection"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. LUXURY MAISON PROMISES */}
      <section className="py-16 px-6 lg:px-12 max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Truck,
              title: "White-Glove Delivery",
              desc: `Complimentary express courier across Pakistan on orders over ${settings.currencySymbol}${settings.freeShippingThreshold.toLocaleString("en-US")}.`,
            },
            {
              icon: Gift,
              title: "Signature Packaging",
              desc: "Every flacon arrives in a gold-embossed obsidian keepsake presentation box.",
            },
            {
              icon: Sparkles,
              title: "Complimentary Vial",
              desc: "Experience a matching 2 ml discovery sample before breaking the seal.",
            },
            {
              icon: ShieldCheck,
              title: "Direct Atelier Authenticity",
              desc: "Hand-numbered small-batch extraits shipped directly from our vault.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-6 bg-[#FFFFFF] border border-[#E8DFD2] flex flex-col gap-3"
            >
              <item.icon className="w-6 h-6 text-[#C8A96B]" strokeWidth={1.5} />
              <h3 className="font-luxury text-lg text-[#101010]">{item.title}</h3>
              <p className="text-xs text-[#101010]/65 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
