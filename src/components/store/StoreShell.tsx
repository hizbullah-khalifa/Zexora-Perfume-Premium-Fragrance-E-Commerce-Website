"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { WishlistDrawer } from "./WishlistDrawer";
import { SearchModal } from "./SearchModal";
import { QuickViewModal } from "./QuickViewModal";
import { useStore } from "@/components/providers/StoreProvider";

export function StoreShell({
  children,
  darkHero = false,
}: {
  children: React.ReactNode;
  darkHero?: boolean;
}) {
  const { toastMessage } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EF] text-[#101010]">
      <Navbar darkHero={darkHero} />

      <main className={`flex-1 ${darkHero ? "" : "pt-20 lg:pt-24"}`}>
        {children}
      </main>

      <Footer />

      <CartDrawer />
      <WishlistDrawer />
      <SearchModal />
      <QuickViewModal />

      {/* Subtle Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-[#101010] text-[#F8F5EF] border border-[#C8A96B]/60 px-5 py-3 shadow-2xl text-xs tracking-wide"
          >
            <span className="w-5 h-5 rounded-full bg-[#C8A96B] text-[#101010] flex items-center justify-center shrink-0">
              <Check className="w-3 h-3" strokeWidth={3} />
            </span>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
