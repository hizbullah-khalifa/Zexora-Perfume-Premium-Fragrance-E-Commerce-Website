import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, PackageSearch, Sparkles } from "lucide-react";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState } from "@/lib/kv-store";
import { getSiteSettings } from "@/lib/store-queries";
import { formatDateShort, formatPrice } from "@/lib/format";
import { StoreShell } from "@/components/store/StoreShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmed",
  description: "Thank you for your acquisition from ZEXORA PERFUME.",
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const decodedOrderNumber = decodeURIComponent(orderNumber);

  const settings = await getSiteSettings();
  const order = hasPostgresDatabase()
    ? await prisma.order.findUnique({
        where: { orderNumber: decodedOrderNumber },
        include: { items: true },
      })
    : (await getKvState()).orders.find((o) => o.orderNumber === decodedOrderNumber) ?? null;

  if (!order) {
    return (
      <StoreShell>
        <div className="max-w-2xl mx-auto px-6 py-24 text-center space-y-4">
          <h1 className="font-luxury text-3xl">Order Reference Not Found</h1>
          <p className="text-sm text-[#101010]/65">
            Please verify your order number or track your parcel directly.
          </p>
          <Link
            href="/track-order"
            className="inline-block px-7 py-3 bg-[#101010] text-[#F8F5EF] text-xs uppercase tracking-[0.2em]"
          >
            Track Order
          </Link>
        </div>
      </StoreShell>
    );
  }

  return (
    <StoreShell>
      <div className="max-w-4xl mx-auto px-6 py-14 lg:py-20 space-y-8">
        <div className="bg-[#101010] text-[#F8F5EF] p-8 sm:p-12 border border-[#C8A96B]/40 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-[#C8A96B] mx-auto" />
          <span className="inline-block text-[11px] uppercase tracking-[0.3em] text-[#C8A96B]">
            Acquisition Confirmed
          </span>
          <h1 className="font-luxury text-3xl sm:text-5xl text-white">
            Thank You, {order.customerName}
          </h1>
          <p className="text-sm text-[#E8DFD2]/80 max-w-lg mx-auto">
            Your fragrance selection is now in the care of the ZEXORA Atelier. Each creation is prepared in signature obsidian packaging with a complimentary discovery sample.
          </p>

          <div className="pt-4 flex flex-wrap justify-center gap-4 text-xs">
            <div className="px-5 py-3 bg-white/5 border border-[#C8A96B]/40">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#C8A96B]">
                Order Number
              </span>
              <span className="font-semibold text-base text-white">
                {order.orderNumber}
              </span>
            </div>
            <div className="px-5 py-3 bg-white/5 border border-[#C8A96B]/40">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#C8A96B]">
                Tracking Code
              </span>
              <span className="font-semibold text-base text-white">
                {order.trackingCode}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-10 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-[#E8DFD2] text-sm">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold mb-1">
                Placed On
              </p>
              <p>{formatDateShort(order.createdAt)}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold mb-1">
                Delivery Destination
              </p>
              <p>{order.shippingAddress}</p>
              <p>
                {order.shippingCity}, {order.shippingState} {order.shippingPostalCode}
              </p>
              <p>{order.shippingCountry}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold mb-1">
                Payment
              </p>
              <p>{order.paymentMethod.replaceAll("_", " ")}</p>
              <p className="text-xs text-[#101010]/60">
                Status: {order.paymentStatus}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-luxury text-xl text-[#101010]">
              Selected Fragrances
            </h2>
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 py-3 border-b border-[#E8DFD2]/70"
              >
                <div className="flex items-center gap-4">
                  <div className="relative w-14 h-18 bg-[#101010] shrink-0 overflow-hidden">
                    <Image
                      src={item.productImage || "/images/noir-oud-imperial.jpg"}
                      alt={item.productName}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-luxury text-lg">{item.productName}</p>
                    <p className="text-xs text-[#101010]/60">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold">
                  {formatPrice(item.totalPrice, settings.currencySymbol)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm max-w-xs ml-auto">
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

          <div className="pt-6 border-t border-[#E8DFD2] flex flex-wrap justify-between gap-4">
            <Link
              href={`/track-order?code=${encodeURIComponent(order.orderNumber)}`}
              className="px-7 py-3.5 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <PackageSearch className="w-4 h-4" /> Track Order Status
            </Link>
            <Link
              href="/shop"
              className="px-7 py-3.5 border border-[#101010] text-[#101010] hover:bg-[#101010] hover:text-[#F8F5EF] text-xs uppercase tracking-[0.22em] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4" /> Continue Exploring
            </Link>
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
