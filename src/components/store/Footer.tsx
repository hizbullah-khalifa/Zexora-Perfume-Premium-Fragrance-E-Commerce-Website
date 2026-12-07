"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/components/providers/StoreProvider";
import { Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  const { settings } = useStore();

  return (
    <footer className="bg-[#101010] text-[#F8F5EF] border-t border-[#C8A96B]/25 mt-auto">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand Signature */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full border border-[#C8A96B] flex items-center justify-center">
                <span className="font-luxury text-base text-[#C8A96B]">Z</span>
              </span>
              <div>
                <p className="font-luxury text-xl tracking-[0.24em] text-white">
                  {settings.brandName}
                </p>
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#C8A96B]">
                  {settings.tagline}
                </p>
              </div>
            </div>

            <p className="text-sm text-[#E8DFD2]/75 leading-relaxed max-w-sm">
              Haute parfumerie rooted in rare raw botanicals, aged agarwood, and architectural glass craftsmanship. Composed to define your unmistakable presence.
            </p>

            <div className="flex items-center gap-4 pt-2">
              <a
                href={settings.instagramUrl || "https://instagram.com"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ZEXORA Instagram"
                className="w-9 h-9 rounded-full border border-[#C8A96B]/40 flex items-center justify-center text-[#C8A96B] hover:bg-[#C8A96B] hover:text-[#101010] transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={`mailto:${settings.contactEmail}`}
                aria-label="Email Concierge"
                className="w-9 h-9 rounded-full border border-[#C8A96B]/40 flex items-center justify-center text-[#C8A96B] hover:bg-[#C8A96B] hover:text-[#101010] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Collections */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.26em] text-[#C8A96B] font-semibold">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E8DFD2]/80">
              <li>
                <Link href="/collections/men" className="hover:text-[#C8A96B] transition-colors">
                  The Men&apos;s Collection
                </Link>
              </li>
              <li>
                <Link href="/collections/women" className="hover:text-[#C8A96B] transition-colors">
                  The Women&apos;s Collection
                </Link>
              </li>
              <li>
                <Link href="/collections/signature-fragrances" className="hover:text-[#C8A96B] transition-colors">
                  Signature Fragrances
                </Link>
              </li>
              <li>
                <Link href="/collections/exclusive-luxury" className="hover:text-[#C8A96B] transition-colors">
                  Exclusive Luxury
                </Link>
              </li>
              <li>
                <Link href="/collections/gift-collection" className="hover:text-[#C8A96B] transition-colors">
                  Gift Collection
                </Link>
              </li>
            </ul>
          </div>

          {/* Maison & Client Services */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.26em] text-[#C8A96B] font-semibold">
              The Maison
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E8DFD2]/80">
              <li>
                <Link href="/shop" className="hover:text-[#C8A96B] transition-colors">
                  Shop All Scents
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#C8A96B] transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#C8A96B] transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#C8A96B] transition-colors">
                  Private Concierge
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#C8A96B] transition-colors">
                  Atelier Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.26em] text-[#C8A96B] font-semibold">
              Flagship Boutique
            </h3>
            <ul className="space-y-3 text-sm text-[#E8DFD2]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C8A96B] shrink-0 mt-1" />
                <span>{settings.contactAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C8A96B] shrink-0" />
                <span>{settings.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C8A96B] shrink-0" />
                <span>{settings.contactEmail}</span>
              </li>
            </ul>
            <p className="text-xs text-[#E8DFD2]/55 pt-1">{settings.boutiqueHours}</p>
          </div>
        </div>

        {/* Bottom Copyright + Creative Credit */}
        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E8DFD2]/60">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
          </p>
          <p className="text-[#C8A96B] tracking-[0.12em]">
            {settings.creativeCredit}
          </p>
        </div>
      </div>
    </footer>
  );
}
