import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { StoreShell } from "@/components/store/StoreShell";
import {
  OrderTrackerClient,
  type TrackedOrder,
} from "@/components/store/OrderTrackerClient";
import type { TrackingMilestone } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check live dispatch and delivery milestones for your ZEXORA PERFUME order.",
  alternates: { canonical: "/track-order" },
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  const code = params.code?.trim() || "";

  let initialOrder: TrackedOrder | null = null;
  let initialError: string | null = null;

  if (code) {
    const found = await prisma.order.findFirst({
      where: {
        OR: [
          { orderNumber: { equals: code, mode: "insensitive" } },
          { trackingCode: { equals: code, mode: "insensitive" } },
        ],
      },
      include: { items: true },
    });

    if (!found) {
      initialError =
        "No matching order found. Please verify your Order Number or Tracking Code.";
    } else {
      initialOrder = {
        orderNumber: found.orderNumber,
        trackingCode: found.trackingCode,
        status: found.status,
        paymentMethod: found.paymentMethod,
        paymentStatus: found.paymentStatus,
        customerName: found.customerName,
        shippingCity: found.shippingCity,
        shippingCountry: found.shippingCountry,
        totalAmount: found.totalAmount,
        trackingHistory: Array.isArray(found.trackingHistory)
          ? (found.trackingHistory as unknown as TrackingMilestone[])
          : [],
        createdAt: found.createdAt.toISOString(),
        items: found.items,
      };
    }
  }

  return (
    <StoreShell>
      <OrderTrackerClient
        initialCode={code}
        initialOrder={initialOrder}
        initialError={initialError}
      />
    </StoreShell>
  );
}
