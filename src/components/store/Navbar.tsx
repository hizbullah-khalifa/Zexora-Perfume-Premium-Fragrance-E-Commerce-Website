"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  X,
  Sparkles,
  PackageSearch,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop All", href: "/shop" },
  { label: "Men", href: "/collections/men" },
  { label: "Women", href: "/collections/women" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar({ darkHero = false }: { darkHero?: boolean }) {
  const pathname = usePathname();
  const {
    settings,
    cartCount,
    wishlist,
    setCartOpen,
    setWishlistOpen,
    setSearchOpen,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const mobileOpen = mobileMenuPath === pathname;

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setScrolled(y > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const useSolidDark = !darkHero || scrolled;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          useSolidDark
            ? "bg-[#101010]/96 backdrop-blur-lg border-b border-[#C8A96B]/25 shadow-[0_10px_40px_rgba(0,0,0,0.28)]"
            : "bg-[#101010]/55 backdrop-blur-md border-b border-white/10"
        }`}
      >
        {/* Top subtle atelier announcement bar on non-scrolled view */}
        {!scrolled && (
          <div className="hidden md:flex items-center justify-center gap-6 py-1.5 px-6 border-b border-[#C8A96B]/15 text-[10px] tracking-[0.26em] uppercase text-[#E8DFD2]/90">
            <span>Complimentary Express Shipping Over {settings.currencySymbol}{settings.freeShippingThreshold}</span>
            <span className="text-[#C8A96B]">•</span>
            <span>Privilege Code: <strong className="text-[#C8A96B] font-semibold">ZEXORA15</strong></span>
            <span className="text-[#C8A96B]">•</span>
            <Link href="/track-order" className="hover:text-[#C8A96B] transition-colors">
              Track Order
            </Link>
          </div>
        )}

        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 h-[68px] sm:h-[72px] lg:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuPath(pathname)}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-1 text-[#F8F5EF] hover:text-[#C8A96B] transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Logo (logo.png from /public) */}
          <Link
            href="/"
            aria-label="Zexora Perfume - Home"
            className="flex items-center gap-2 sm:gap-3 group shrink-0 min-w-0"
          >
            <Image
              src="/logo.png"
              alt="Zexora Perfume logo"
              width={96}
              height={96}
              priority
              className="h-9 w-9 sm:h-10 sm:w-10 lg:h-12 lg:w-12 rounded-full object-contain border border-[#C8A96B]/50 bg-[#101010] group-hover:border-[#C8A96B] transition-colors"
            />
            <div className="flex flex-col leading-none">
              <span className="font-luxury text-sm sm:text-base lg:text-lg tracking-[0.18em] sm:tracking-[0.22em] text-[#FFFFFF] group-hover:text-[#C8A96B] transition-colors">
                ZEXORA
              </span>
              <span className="text-[8px] sm:text-[9px] tracking-[0.32em] sm:tracking-[0.38em] text-[#C8A96B] uppercase mt-1">
                PERFUME
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-2 text-[11px] xl:text-xs uppercase tracking-[0.18em] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "text-[#C8A96B]"
                      : "text-[#F8F5EF]/85 hover:text-[#FFFFFF]"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-gold-underline"
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C8A96B]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Utility Icons: Search, Wishlist, Shopping Bag */}
          <div className="flex items-center gap-0.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search fragrances"
              className="flex items-center gap-1.5 px-2 sm:px-2.5 py-2 text-[#F8F5EF] hover:text-[#C8A96B] transition-colors"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
              <span className="hidden xl:inline text-[11px] uppercase tracking-[0.18em]">
                Search
              </span>
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label="Open wishlist"
              className="relative flex items-center gap-1.5 px-2 sm:px-2.5 py-2 text-[#F8F5EF] hover:text-[#C8A96B] transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#C8A96B] text-[#101010] text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative flex items-center gap-1.5 sm:gap-2 pl-2 sm:pl-2.5 pr-2 sm:pr-3 py-2 rounded-full border border-[#C8A96B]/40 bg-[#C8A96B]/10 hover:bg-[#C8A96B] hover:text-[#101010] text-[#F8F5EF] transition-all duration-300"
            >
              <ShoppingBag className="w-[17px] h-[17px]" strokeWidth={1.7} />
              <span className="hidden sm:inline text-[11px] uppercase tracking-[0.16em] font-medium">
                Bag
              </span>
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#C8A96B] text-[#101010] text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuPath(null)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-[84vw] max-w-sm bg-[#101010] text-[#F8F5EF] border-r border-[#C8A96B]/25 flex flex-col justify-between p-6 overflow-y-auto lg:hidden"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#C8A96B]/20">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuPath(null)}
                    className="flex items-center gap-3"
                  >
                    <Image
                      src="/logo.png"
                      alt="Zexora Perfume logo"
                      width={96}
                      height={96}
                      className="h-11 w-11 rounded-full object-contain border border-[#C8A96B]/50 bg-[#101010]"
                    />
                    <div>
                      <p className="font-luxury text-xl tracking-[0.22em] text-white leading-none">
                        ZEXORA
                      </p>
                      <p className="text-[9px] tracking-[0.35em] text-[#C8A96B] uppercase mt-1.5">
                        Discover Your Signature Scent
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileMenuPath(null)}
                    aria-label="Close navigation menu"
                    className="p-2 text-[#E8DFD2] hover:text-[#C8A96B]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-1">
                  {NAV_LINKS.map((link) => {
                    const active =
                      link.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`py-3 px-3 rounded-lg text-sm uppercase tracking-[0.18em] flex items-center justify-between transition-colors ${
                          active
                            ? "bg-[#C8A96B]/15 text-[#C8A96B] font-semibold"
                            : "text-[#F8F5EF]/85 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span>{link.label}</span>
                        <span className="text-[#C8A96B]/60 text-xs">→</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-6 border-t border-[#C8A96B]/20 space-y-3">
                <Link
                  href="/track-order"
                  className="flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-[#E8DFD2] hover:text-[#C8A96B] py-2"
                >
                  <PackageSearch className="w-4 h-4 text-[#C8A96B]" />
                  Track Your Order
                </Link>
                <Link
                  href="/admin"
                  className="flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-[#C8A96B] hover:underline py-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Maison Admin Portal
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
