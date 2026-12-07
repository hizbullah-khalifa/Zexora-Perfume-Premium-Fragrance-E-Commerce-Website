"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
  Settings,
  ShoppingCart,
  Tag,
  Users,
  X,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/auth";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Perfumes", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/categories", label: "Collections", icon: FolderTree },
  { href: "/admin/customers", label: "Clients & Reviews", icon: Users },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/content", label: "Banners & Story", icon: Palette },
  { href: "/admin/settings", label: "Store & SEO", icon: Settings },
];

export function AdminShell({
  user,
  children,
}: {
  user: AdminSessionPayload;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#101010] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-68 bg-[#101010] text-[#F8F5EF] flex-col justify-between border-r border-[#C8A96B]/20 shrink-0 sticky top-0 h-screen">
        <div>
          <div className="p-6 border-b border-[#C8A96B]/20">
            <Link href="/admin" className="block">
              <p className="font-luxury text-xl tracking-[0.22em] text-white">
                ZEXORA
              </p>
              <p className="text-[9px] uppercase tracking-[0.34em] text-[#C8A96B] mt-1">
                Maison Admin Studio
              </p>
            </Link>
          </div>

          <nav className="p-4 space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-xs uppercase tracking-[0.16em] transition-colors ${
                    active
                      ? "bg-[#C8A96B] text-[#101010] font-bold"
                      : "text-[#E8DFD2]/80 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#C8A96B]/20 space-y-2">
          <div className="px-3 py-2 text-xs">
            <p className="text-white font-semibold truncate">{user.name}</p>
            <p className="text-[11px] text-[#C8A96B] truncate">{user.email}</p>
          </div>
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2.5 text-xs text-[#E8DFD2] hover:text-[#C8A96B] rounded-lg hover:bg-white/5 transition-colors"
          >
            <span>View Public Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-red-300 hover:bg-red-950/40 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/65"
          />
          <aside className="relative z-10 w-72 bg-[#101010] text-[#F8F5EF] flex flex-col justify-between p-5 h-full overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#C8A96B]/20">
                <div>
                  <p className="font-luxury text-lg tracking-[0.2em] text-white">
                    ZEXORA ADMIN
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 text-[#E8DFD2]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {ADMIN_NAV.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-xs uppercase tracking-[0.16em] ${
                        active
                          ? "bg-[#C8A96B] text-[#101010] font-bold"
                          : "text-[#E8DFD2]/80 hover:bg-white/5"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
            <div className="pt-4 border-t border-[#C8A96B]/20 space-y-2">
              <Link
                href="/"
                className="flex items-center justify-between px-3 py-2 text-xs text-[#C8A96B]"
              >
                <span>View Public Store</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-300"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden bg-[#101010] text-white px-4 h-16 flex items-center justify-between border-b border-[#C8A96B]/20 no-print">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
            className="p-2 text-[#F8F5EF]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-luxury tracking-[0.22em] text-sm">
            ZEXORA ADMIN
          </span>
          <Link href="/" className="text-xs text-[#C8A96B]">
            Store →
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
