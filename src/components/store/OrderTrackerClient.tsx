"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, Clock, Package, Search, Sparkles, Truck } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatDateShort, formatPrice } from "@/lib/format";
import type { TrackingMilestone } from "@/lib/types";

export interface TrackedOrder {
  orderNumber: string;
  trackingCode: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  customerName: string;
  shippingCity: string;
  shippingCountry: string;
  totalAmount: number;
  trackingHistory: TrackingMilestone[];
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    productImage: string | null;
    variantLabel: string;
    quantity: number;
    totalPrice: number;
  }>;
}

const STAGES = [
  { key: "PENDING", label: "Received", icon: Clock },
  { key: "CONFIRMED", label: "Confirmed", icon: Check },
  { key: "PREPARING", label: "Atelier Wrapping", icon: Sparkles },
  { key: "SHIPPED", label: "In Transit", icon: Truck },
  { key: "DELIVERED", label: "Delivered", icon: Package },
];

export function OrderTrackerClient({
  initialCode = "",
  initialOrder = null,
  initialError = null,
}: {
  initialCode?: string;
  initialOrder?: TrackedOrder | null;
  initialError?: string | null;
}) {
  const { settings } = useStore();
  const [code, setCode] = useState(initialCode);
  const [order, setOrder] = useState<TrackedOrder | null>(initialOrder);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const performLookup = async (lookupCode: string) => {
    if (!lookupCode.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders/track?code=${encodeURIComponent(lookupCode.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Unable to retrieve tracking details.");
    } finally {
      setLoading(false);
    }
  };

  const currentStageIndex = order
    ? STAGES.findIndex((s) => s.key === order.status)
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-6 py-14 lg:py-20 space-y-10">
      <div className="text-center space-y-3">
        <span className="text-[11px] uppercase tracking-[0.3em] text-[#A68648] font-semibold">
          White-Glove Dispatch
        </span>
        <h1 className="font-luxury text-4xl sm:text-5xl text-[#101010]">
          Track Your Order
        </h1>
        <p className="text-sm text-[#101010]/70 max-w-lg mx-auto">
          Enter your ZEXORA Order Number (e.g., <code className="text-[#A68648]">ZX-2026-1044</code>) or Tracking Code (<code className="text-[#A68648]">ZEX-TRK-90144</code>) for live dispatch milestones.
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          performLookup(code);
        }}
        className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#A68648] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter Order Number or Tracking Code..."
            className="w-full pl-11 pr-4 py-4 bg-[#FFFFFF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm uppercase tracking-wider"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-8 py-4 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold transition-colors disabled:opacity-50"
        >
          {loading ? "Locating..." : "Track Parcel"}
        </button>
      </form>

      {error && (
        <div className="max-w-2xl mx-auto p-4 bg-red-50 border border-red-200 text-red-900 text-sm text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E8DFD2]">
            <div>
              <span className="text-[10px] uppercase tracking-[0.24em] text-[#A68648] font-semibold">
                {order.trackingCode}
              </span>
              <h2 className="font-luxury text-2xl sm:text-3xl text-[#101010]">
                Order {order.orderNumber}
              </h2>
              <p className="text-xs text-[#101010]/65 mt-1">
                Destination: {order.shippingCity}, {order.shippingCountry} • Placed{" "}
                {formatDateShort(order.createdAt)}
              </p>
            </div>

            <span
              className={`px-4 py-2 text-xs uppercase tracking-[0.2em] font-semibold border ${
                order.status === "CANCELLED"
                  ? "bg-red-50 text-red-800 border-red-200"
                  : order.status === "DELIVERED"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-[#101010] text-[#C8A96B] border-[#C8A96B]/40"
              }`}
            >
              {order.status}
            </span>
          </div>

          {order.status !== "CANCELLED" && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {STAGES.map((stage, idx) => {
                const Icon = stage.icon;
                const completed = currentStageIndex >= idx;
                return (
                  <div
                    key={stage.key}
                    className={`p-4 border text-center space-y-2 ${
                      completed
                        ? "bg-[#101010] text-[#F8F5EF] border-[#C8A96B]"
                        : "bg-[#F8F5EF] text-[#101010]/45 border-[#E8DFD2]"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 mx-auto ${
                        completed ? "text-[#C8A96B]" : "text-[#101010]/35"
                      }`}
                    />
                    <p className="text-[11px] uppercase tracking-[0.16em] font-semibold">
                      {stage.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.24em] text-[#A68648] font-semibold">
              Dispatch Milestones
            </h3>
            <div className="space-y-4 border-l-2 border-[#C8A96B]/40 pl-5">
              {(order.trackingHistory || []).map((step, i) => (
                <div key={i} className="relative">
                  <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-[#C8A96B] border-2 border-white" />
                  <p className="text-sm font-semibold text-[#101010]">
                    {step.label}
                  </p>
                  <p className="text-xs text-[#101010]/70 mt-0.5">{step.note}</p>
                  <p className="text-[11px] text-[#101010]/45 mt-1">
                    {new Date(step.timestamp).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-[#E8DFD2] space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-[11px] uppercase tracking-[0.24em] text-[#A68648] font-semibold">
                Parcel Contents
              </h3>
              <span className="text-sm font-semibold">
                Total: {formatPrice(order.totalAmount, settings.currencySymbol)}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 bg-[#F8F5EF] border border-[#E8DFD2]"
                >
                  <div className="relative w-12 h-14 bg-[#101010] shrink-0 overflow-hidden">
                    <Image
                      src={item.productImage || "/images/noir-oud-imperial.jpg"}
                      alt={item.productName}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-luxury text-base truncate">
                      {item.productName}
                    </p>
                    <p className="text-xs text-[#101010]/60">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
