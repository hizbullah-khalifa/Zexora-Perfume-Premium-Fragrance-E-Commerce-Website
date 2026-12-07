"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  Printer,
  Search,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { formatDateShort, formatPrice } from "@/lib/format";

interface OrderRecord {
  id: string;
  orderNumber: string;
  trackingCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string | null;
  shippingPostalCode: string;
  shippingCountry: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  totalAmount: number;
  couponCode: string | null;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  notes: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}

const STATUS_TABS = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function AdminOrdersClient({
  initialOrders,
  initialSelectedId,
}: {
  initialOrders: OrderRecord[];
  initialSelectedId?: string;
}) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(
    initialOrders.find((o) => o.id === initialSelectedId) || null
  );
  const [updating, setUpdating] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (q) {
        const hay = `${o.orderNumber} ${o.trackingCode} ${o.customerName} ${o.customerEmail}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const updateOrder = async (
    orderId: string,
    payload: { status?: string; paymentStatus?: string }
  ) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed.");
      const updated: OrderRecord = {
        ...data.order,
        createdAt: data.order.createdAt,
      };
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setSelectedOrder(updated);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not update order.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] uppercase tracking-[0.26em] text-[#A68648] font-semibold">
          Fulfillment & Dispatch
        </span>
        <h1 className="font-luxury text-3xl sm:text-4xl text-[#101010] mt-1">
          Order Management
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-2 text-[10px] uppercase tracking-[0.18em] font-semibold border transition-colors ${
                statusFilter === tab
                  ? "bg-[#101010] text-[#C8A96B] border-[#101010]"
                  : "bg-[#FFFFFF] text-[#101010]/70 border-[#E8DFD2] hover:border-[#C8A96B]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#A68648] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, tracking, client..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#FFFFFF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-xs"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-[#FFFFFF] border border-[#E8DFD2] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E8DFD2] bg-[#F8F5EF]/60 text-[10px] uppercase tracking-[0.2em] text-[#101010]/60">
              <th className="py-3.5 px-4">Order / Tracking</th>
              <th className="py-3.5 px-4">Client</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Payment</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Total</th>
              <th className="py-3.5 px-4 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DFD2]/70">
            {filtered.map((o) => (
              <tr key={o.id} className="hover:bg-[#F8F5EF]/40">
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-[#101010]">{o.orderNumber}</p>
                  <p className="text-[11px] text-[#A68648]">{o.trackingCode}</p>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-medium">{o.customerName}</p>
                  <p className="text-xs text-[#101010]/55">{o.customerEmail}</p>
                </td>
                <td className="py-3.5 px-4 text-xs text-[#101010]/70">
                  {formatDateShort(o.createdAt)}
                </td>
                <td className="py-3.5 px-4 text-xs">
                  <span className="block">
                    {o.paymentMethod.replaceAll("_", " ")}
                  </span>
                  <span
                    className={`text-[10px] uppercase font-semibold ${
                      o.paymentStatus === "PAID"
                        ? "text-emerald-700"
                        : "text-amber-700"
                    }`}
                  >
                    {o.paymentStatus}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] font-semibold border ${
                      o.status === "CANCELLED"
                        ? "bg-red-50 text-red-800 border-red-200"
                        : o.status === "DELIVERED"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-[#F8F5EF] text-[#101010] border-[#E8DFD2]"
                    }`}
                  >
                    {o.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 font-semibold">
                  {formatPrice(o.totalAmount)}
                </td>
                <td className="py-3.5 px-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      className="px-3 py-1.5 bg-[#101010] text-white hover:bg-[#C8A96B] hover:text-[#101010] text-[10px] uppercase tracking-wider font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3 h-3" /> Inspect
                    </button>
                    <Link
                      href={`/admin/orders/${o.id}/invoice`}
                      target="_blank"
                      className="p-1.5 border border-[#E8DFD2] hover:border-[#C8A96B]"
                      title="Print Invoice"
                    >
                      <Printer className="w-4 h-4" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Inspector Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-[#F8F5EF] text-[#101010] border border-[#C8A96B]/40 w-full max-w-3xl my-8 shadow-2xl">
            <div className="bg-[#101010] text-white px-6 py-5 flex items-center justify-between border-b border-[#C8A96B]/30">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#C8A96B]">
                  {selectedOrder.trackingCode}
                </p>
                <h2 className="font-luxury text-2xl">
                  Order {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-[#E8DFD2] hover:text-[#C8A96B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Quick Workflow Actions */}
              <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-5 space-y-3">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#A68648] font-semibold">
                  Update Delivery & Payment Status
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { status: "CONFIRMED", label: "Confirm Order", icon: CheckCircle2 },
                    { status: "PREPARING", label: "Preparing", icon: CheckCircle2 },
                    { status: "SHIPPED", label: "Mark Shipped", icon: Truck },
                    { status: "DELIVERED", label: "Mark Delivered", icon: CheckCircle2 },
                  ].map((btn) => (
                    <button
                      key={btn.status}
                      type="button"
                      disabled={updating || selectedOrder.status === btn.status}
                      onClick={() =>
                        updateOrder(selectedOrder.id, { status: btn.status })
                      }
                      className={`px-3.5 py-2 text-xs uppercase tracking-wider font-semibold border transition-colors ${
                        selectedOrder.status === btn.status
                          ? "bg-[#101010] text-[#C8A96B] border-[#101010]"
                          : "bg-[#F8F5EF] hover:bg-[#C8A96B] border-[#E8DFD2]"
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}

                  {selectedOrder.paymentStatus !== "PAID" && (
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() =>
                        updateOrder(selectedOrder.id, { paymentStatus: "PAID" })
                      }
                      className="px-3.5 py-2 text-xs uppercase tracking-wider font-semibold bg-emerald-700 text-white hover:bg-emerald-800"
                    >
                      Mark Paid
                    </button>
                  )}

                  {selectedOrder.status !== "CANCELLED" && (
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() =>
                        updateOrder(selectedOrder.id, { status: "CANCELLED" })
                      }
                      className="px-3.5 py-2 text-xs uppercase tracking-wider font-semibold bg-red-50 text-red-800 border border-red-200 hover:bg-red-100 inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel Order
                    </button>
                  )}
                </div>
              </div>

              {/* Customer & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-5 space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#A68648] font-semibold">
                    Client Information
                  </p>
                  <p className="font-semibold text-base">
                    {selectedOrder.customerName}
                  </p>
                  <p className="text-[#101010]/70">{selectedOrder.customerEmail}</p>
                  <p className="text-[#101010]/70">{selectedOrder.customerPhone}</p>
                </div>

                <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-5 space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#A68648] font-semibold">
                    Shipping Address
                  </p>
                  <p>{selectedOrder.shippingAddress}</p>
                  <p>
                    {selectedOrder.shippingCity}, {selectedOrder.shippingState}{" "}
                    {selectedOrder.shippingPostalCode}
                  </p>
                  <p>{selectedOrder.shippingCountry}</p>
                </div>
              </div>

              {/* Line Items */}
              <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-5 space-y-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#A68648] font-semibold">
                  Order Items
                </p>
                <div className="divide-y divide-[#E8DFD2]">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="py-2.5 flex justify-between text-sm"
                    >
                      <div>
                        <p className="font-semibold">{item.productName}</p>
                        <p className="text-xs text-[#101010]/60">
                          {item.variantLabel} × {item.quantity} (
                          {formatPrice(item.unitPrice)} each)
                        </p>
                      </div>
                      <span className="font-semibold">
                        {formatPrice(item.totalPrice)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-[#E8DFD2] flex justify-between font-luxury text-xl">
                  <span>Grand Total</span>
                  <span>{formatPrice(selectedOrder.totalAmount)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <Link
                  href={`/admin/orders/${selectedOrder.id}/invoice`}
                  target="_blank"
                  className="px-6 py-3 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Printer className="w-4 h-4" /> Print Official Invoice
                </Link>

                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-6 py-3 border border-[#101010]/30 text-xs uppercase tracking-[0.2em]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
