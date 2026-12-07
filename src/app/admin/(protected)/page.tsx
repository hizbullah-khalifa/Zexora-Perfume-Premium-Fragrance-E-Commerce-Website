import React from "react";
import Link from "next/link";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, hasUpstashKv } from "@/lib/kv-store";
import { formatDateShort, formatPrice } from "@/lib/format";
import { isCloudinaryConfigured } from "@/lib/storage";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  let orders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    totalAmount: number;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: Date | string;
  }> = [];
  let totalProducts = 0;
  let publishedProducts = 0;
  let lowStockCount = 0;
  let unreadMessages = 0;

  if (!hasPostgresDatabase()) {
    const state = await getKvState();
    orders = state.orders;
    totalProducts = state.products.length;
    publishedProducts = state.products.filter((p) => p.published).length;
    lowStockCount = state.products.filter((p) => p.stock <= 10).length;
    unreadMessages = state.messages.filter((m) => m.status === "NEW").length;
  } else {
    const [dbOrders, tp, pp, ls, um] = await Promise.all([
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.product.count(),
      prisma.product.count({ where: { published: true } }),
      prisma.product.count({ where: { stock: { lte: 10 } } }),
      prisma.contactMessage.count({ where: { status: "NEW" } }),
    ]);
    orders = dbOrders;
    totalProducts = tp;
    publishedProducts = pp;
    lowStockCount = ls;
    unreadMessages = um;
  }

  const nonCancelled = orders.filter((o) => o.status !== "CANCELLED");
  const totalRevenue = Number(
    nonCancelled.reduce((s, o) => s + o.totalAmount, 0).toFixed(2)
  );
  const pendingOrders = orders.filter((o) =>
    ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED"].includes(o.status)
  ).length;
  const completedOrders = orders.filter((o) => o.status === "DELIVERED").length;

  const dailyMap = new Map<string, { label: string; revenue: number; count: number }>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, {
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      revenue: 0,
      count: 0,
    });
  }
  for (const o of nonCancelled) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10);
    const entry = dailyMap.get(key);
    if (entry) {
      entry.revenue = Number((entry.revenue + o.totalAmount).toFixed(2));
      entry.count += 1;
    }
  }
  const series = Array.from(dailyMap.values());
  const maxRevenue = Math.max(100, ...series.map((s) => s.revenue));

  const recentTransactions = orders.slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.26em] text-[#A68648] font-semibold">
            Maison Executive Suite
          </span>
          <h1 className="font-luxury text-3xl sm:text-4xl text-[#101010] mt-1">
            Atelier Overview
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/products?add=1"
            className="px-5 py-3 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add New Perfume
          </Link>
          <Link
            href="/admin/orders"
            className="px-5 py-3 bg-[#FFFFFF] border border-[#E8DFD2] hover:border-[#C8A96B] text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 transition-colors"
          >
            Manage Orders <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">
        <div className="bg-[#101010] text-[#F8F5EF] p-6 border border-[#C8A96B]/30">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#C8A96B]">
              Total Revenue
            </span>
            <DollarSign className="w-4 h-4 text-[#C8A96B]" />
          </div>
          <p className="font-luxury text-3xl text-white">
            {formatPrice(totalRevenue)}
          </p>
          <p className="text-[11px] text-[#E8DFD2]/65 mt-1">
            Net non-cancelled orders
          </p>
        </div>

        <div className="bg-[#FFFFFF] p-6 border border-[#E8DFD2]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold">
              Total Orders
            </span>
            <ShoppingBag className="w-4 h-4 text-[#C8A96B]" />
          </div>
          <p className="font-luxury text-3xl text-[#101010]">{orders.length}</p>
          <p className="text-[11px] text-[#101010]/60 mt-1">
            All client acquisitions
          </p>
        </div>

        <div className="bg-[#FFFFFF] p-6 border border-[#E8DFD2]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold">
              Pending & Active
            </span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-luxury text-3xl text-[#101010]">{pendingOrders}</p>
          <p className="text-[11px] text-[#101010]/60 mt-1">
            Awaiting fulfillment
          </p>
        </div>

        <div className="bg-[#FFFFFF] p-6 border border-[#E8DFD2]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold">
              Completed
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-luxury text-3xl text-[#101010]">{completedOrders}</p>
          <p className="text-[11px] text-[#101010]/60 mt-1">
            Delivered parcels
          </p>
        </div>

        <div className="bg-[#FFFFFF] p-6 border border-[#E8DFD2]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold">
              Total Perfumes
            </span>
            <Package className="w-4 h-4 text-[#C8A96B]" />
          </div>
          <p className="font-luxury text-3xl text-[#101010]">{totalProducts}</p>
          <p className="text-[11px] text-[#101010]/60 mt-1">
            {publishedProducts} live · {lowStockCount} low stock
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-7">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold">
                14-Day Performance
              </span>
              <h2 className="font-luxury text-2xl text-[#101010]">
                Sales Analytics
              </h2>
            </div>
            <TrendingUp className="w-5 h-5 text-[#C8A96B]" />
          </div>

          <div className="h-56 flex items-end gap-2 sm:gap-3 pt-4 border-b border-[#E8DFD2]">
            {series.map((bar) => {
              const heightPct = Math.max(4, Math.round((bar.revenue / maxRevenue) * 100));
              return (
                <div
                  key={bar.label}
                  className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                >
                  <div className="w-full flex flex-col items-center justify-end h-full relative">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-semibold bg-[#101010] text-white px-2 py-0.5 mb-1 whitespace-nowrap">
                      {formatPrice(bar.revenue)}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-8 transition-colors ${
                        bar.revenue > 0
                          ? "bg-[#C8A96B] group-hover:bg-[#101010]"
                          : "bg-[#E8DFD2]/60"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] text-[#101010]/55 mt-2 overflow-hidden">
            <span>{series[0]?.label}</span>
            <span>{series[Math.floor(series.length / 2)]?.label}</span>
            <span>{series[series.length - 1]?.label}</span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold">
              System Readiness
            </span>
            <h2 className="font-luxury text-2xl text-[#101010] mt-1">
              Maison Pulse
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between p-3 bg-[#F8F5EF] border border-[#E8DFD2]">
              <span className="text-[#101010]/75">Database Engine</span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A68648]">
                {hasPostgresDatabase()
                  ? "PostgreSQL"
                  : hasUpstashKv()
                  ? "Upstash Cloud KV"
                  : "Seed Mode"}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#F8F5EF] border border-[#E8DFD2]">
              <span className="text-[#101010]/75">Media Storage</span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A68648]">
                {isCloudinaryConfigured()
                  ? "Cloudinary Cloud"
                  : hasUpstashKv() && !hasPostgresDatabase()
                  ? "Upstash KV Media"
                  : "Local Persistent"}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#F8F5EF] border border-[#E8DFD2]">
              <span className="text-[#101010]/75">Unread Concierge Notes</span>
              <Link
                href="/admin/customers"
                className="text-xs font-semibold text-[#101010] underline"
              >
                {unreadMessages} New
              </Link>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#F8F5EF] border border-[#E8DFD2]">
              <span className="text-[#101010]/75">Low Stock Perfumes</span>
              <Link
                href="/admin/products"
                className="text-xs font-semibold text-[#101010] underline"
              >
                {lowStockCount} Alert(s)
              </Link>
            </div>
          </div>

          <Link
            href="/admin/settings"
            className="w-full py-3 text-center border border-[#101010] hover:bg-[#101010] hover:text-white text-xs uppercase tracking-[0.2em] font-semibold transition-colors"
          >
            Configure Gateways & SEO
          </Link>
        </div>
      </div>

      <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-7">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold">
              Live Ledger
            </span>
            <h2 className="font-luxury text-2xl text-[#101010]">
              Recent Transactions
            </h2>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs uppercase tracking-[0.18em] text-[#A68648] hover:text-[#101010]"
          >
            All Orders →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8DFD2] text-[10px] uppercase tracking-[0.2em] text-[#101010]/60">
                <th className="py-3 pr-4">Order</th>
                <th className="py-3 pr-4">Client</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Payment</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD2]/70">
              {recentTransactions.map((o) => (
                <tr key={o.id} className="hover:bg-[#F8F5EF]/60">
                  <td className="py-3.5 pr-4 font-semibold">
                    <Link
                      href={`/admin/orders?selected=${o.id}`}
                      className="hover:text-[#A68648]"
                    >
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="font-medium">{o.customerName}</p>
                    <p className="text-xs text-[#101010]/55">{o.customerEmail}</p>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-[#101010]/70">
                    {formatDateShort(o.createdAt)}
                  </td>
                  <td className="py-3.5 pr-4 text-xs">
                    {o.paymentMethod.replaceAll("_", " ")} ·{" "}
                    <span className="font-semibold">{o.paymentStatus}</span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] font-semibold bg-[#F8F5EF] border border-[#E8DFD2]">
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right font-semibold">
                    {formatPrice(o.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
