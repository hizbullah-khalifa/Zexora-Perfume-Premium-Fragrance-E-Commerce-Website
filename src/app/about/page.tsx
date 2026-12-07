import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Droplets, Flame, Sparkles } from "lucide-react";
import { getSiteSettings } from "@/lib/store-queries";
import { StoreShell } from "@/components/store/StoreShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Maison Story",
  description:
    "Discover the heritage, raw botanical craftsmanship, and architectural aesthetic behind ZEXORA PERFUME.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <StoreShell>
      {/* Hero */}
      <section className="bg-[#101010] text-[#F8F5EF] py-20 lg:py-28 px-6 border-b border-[#C8A96B]/25">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <span className="text-[11px] uppercase tracking-[0.34em] text-[#C8A96B] font-semibold">
            {settings.storySubheadline}
          </span>
          <h1 className="font-luxury text-4xl sm:text-5xl lg:text-6xl text-white leading-tight">
            {settings.storyHeadline}
          </h1>
          <p className="text-base sm:text-lg text-[#E8DFD2]/85 max-w-2xl mx-auto leading-relaxed">
            {settings.tagline} Crafted in limited numbered batches for collectors who demand quiet authority, emotional resonance, and remarkable longevity.
          </p>
        </div>
      </section>

      {/* Main Story Spread */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-6">
          <div className="relative aspect-[3/4] max-w-xl mx-auto border border-[#C8A96B]/40 p-4 bg-[#E8DFD2]/40">
            <div className="relative w-full h-full overflow-hidden">
              <Image
                src={settings.storyImageUrl || "/images/brand-story-atelier.jpg"}
                alt="ZEXORA Parfumerie Atelier"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <span className="text-[11px] uppercase tracking-[0.28em] text-[#A68648] font-semibold">
            {settings.atelierLocation}
          </span>
          <h2 className="font-luxury text-3xl sm:text-4xl text-[#101010]">
            Architecture in Olfactory Form
          </h2>
          <div className="space-y-4 text-base text-[#101010]/80 leading-relaxed whitespace-pre-line">
            {settings.storyBody}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            {[
              {
                icon: Droplets,
                title: "Extrait Concentration",
                text: "24% to 35% pure aromatic oils for 12–16 hours of seamless skin projection.",
              },
              {
                icon: Flame,
                title: "Patient Maceration",
                text: "Aged up to 180 days before hand-filtering so every facet rounds into silk.",
              },
              {
                icon: Sparkles,
                title: "Botanical Purity",
                text: "Sustainably harvested Laotian agarwood, Grasse rose, and Calabrian citrus.",
              },
              {
                icon: Award,
                title: "Obsidian & Champagne Craft",
                text: "Heavy cut-crystal flacons topped with weighted brushed gold caps.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-5 bg-[#FFFFFF] border border-[#E8DFD2]"
              >
                <item.icon className="w-5 h-5 text-[#C8A96B] mb-2" />
                <h3 className="font-luxury text-lg text-[#101010]">{item.title}</h3>
                <p className="text-xs text-[#101010]/65 mt-1 leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="px-8 py-4 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold inline-flex items-center gap-3 transition-colors"
            >
              Explore the Collection <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="px-8 py-4 border border-[#101010] text-[#101010] hover:bg-[#101010] hover:text-[#F8F5EF] text-xs uppercase tracking-[0.22em] font-semibold transition-colors"
            >
              Consult Our Concierge
            </Link>
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
