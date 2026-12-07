import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState } from "@/lib/kv-store";
import { getSiteSettings } from "@/lib/store-queries";
import { formatDateShort, formatPrice } from "@/lib/format";
import { PrintButton } from "@/components/admin/PrintButton";

export const dynamic = "force-dynamic";

export default async function OrderInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const settings = await getSiteSettings();
  const order = hasPostgresDatabase()
    ? await prisma.order.findUnique({
        where: { id },
        include: { items: true, payment: true },
      })
    : (await getKvState()).orders.find((o) => o.id === id) ?? null;

  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <Link
          href="/admin/orders"
          className="text-xs uppercase tracking-[0.2em] text-[#A68648] hover:text-[#101010]"
        >
          ← Back to Orders
        </Link>
        <PrintButton />
      </div>

      <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-8 sm:p-12 max-w-3xl mx-auto shadow-sm space-y-8">
        <div className="flex flex-wrap justify-between gap-6 pb-8 border-b border-[#E8DFD2]">
          <div>
            <p className="font-luxury text-2xl tracking-[0.2em] text-[#101010]">
              {settings.brandName}
            </p>
            <p className="text-xs text-[#A68648] uppercase tracking-[0.2em] mt-1">
              {settings.tagline}
            </p>
            <p className="text-xs text-[#101010]/70 mt-3 max-w-xs">
              {settings.contactAddress}
              <br />
              {settings.contactEmail} • {settings.contactPhone}
            </p>
          </div>

          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#A68648] font-semibold">
              Official Maison Invoice
            </p>
            <p className="font-luxury text-2xl text-[#101010] mt-1">
              {order.orderNumber}
            </p>
            <p className="text-xs text-[#101010]/65 mt-1">
              Date: {formatDateShort(order.createdAt)}
            </p>
            <p className="text-xs text-[#101010]/65">
              Tracking: {order.trackingCode}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#A68648] font-semibold mb-1">
              Billed & Shipped To
            </p>
            <p className="font-semibold">{order.customerName}</p>
            <p>{order.shippingAddress}</p>
            <p>
              {order.shippingCity}, {order.shippingState}{" "}
              {order.shippingPostalCode}
            </p>
            <p>{order.shippingCountry}</p>
            <p className="text-xs text-[#101010]/60 mt-1">
              {order.customerEmail} • {order.customerPhone}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#A68648] font-semibold mb-1">
              Payment Details
            </p>
            <p>{order.paymentMethod.replaceAll("_", " ")}</p>
            <p className="font-semibold text-[#101010]">
              Payment Status: {order.paymentStatus}
            </p>
            <p className="text-xs text-[#101010]/60 mt-1">
              Fulfillment: {order.status}
            </p>
          </div>
        </div>

        <table className="w-full text-left text-sm border-t border-b border-[#E8DFD2]">
          <thead>
            <tr className="border-b border-[#E8DFD2] text-[10px] uppercase tracking-[0.2em] text-[#101010]/60">
              <th className="py-3">Creation</th>
              <th className="py-3">Volume</th>
              <th className="py-3 text-center">Qty</th>
              <th className="py-3 text-right">Unit Price</th>
              <th className="py-3 text-right">Line Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DFD2]/60">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-3.5 font-medium">{item.productName}</td>
                <td className="py-3.5 text-xs">{item.variantLabel}</td>
                <td className="py-3.5 text-center">{item.quantity}</td>
                <td className="py-3.5 text-right">
                  {formatPrice(item.unitPrice, settings.currencySymbol)}
                </td>
                <td className="py-3.5 text-right font-semibold">
                  {formatPrice(item.totalPrice, settings.currencySymbol)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="max-w-xs ml-auto space-y-2 text-sm">
          <div className="flex justify-between text-[#101010]/70">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal, settings.currencySymbol)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-800">
              <span>Discount ({order.couponCode})</span>
              <span>
                -{formatPrice(order.discountAmount, settings.currencySymbol)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[#101010]/70">
            <span>Courier</span>
            <span>
              {order.shippingCost === 0
                ? "Complimentary"
                : formatPrice(order.shippingCost, settings.currencySymbol)}
            </span>
          </div>
          <div className="pt-2 border-t border-[#E8DFD2] flex justify-between font-luxury text-xl">
            <span>Total</span>
            <span>{formatPrice(order.totalAmount, settings.currencySymbol)}</span>
          </div>
        </div>

        <p className="text-center text-xs text-[#101010]/55 pt-6 border-t border-[#E8DFD2]">
          Thank you for choosing {settings.brandName}. {settings.creativeCredit}
        </p>
      </div>
    </div>
  );
}
