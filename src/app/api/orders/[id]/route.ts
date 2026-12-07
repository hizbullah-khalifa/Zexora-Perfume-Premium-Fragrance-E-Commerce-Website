import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import type { TrackingMilestone } from "@/lib/types";

const STATUS_LABELS: Record<OrderStatus, { label: string; note: string }> = {
  PENDING: {
    label: "Order Received",
    note: "Awaiting atelier confirmation.",
  },
  CONFIRMED: {
    label: "Atelier Confirmed",
    note: "Order verified and allocated from vault inventory.",
  },
  PREPARING: {
    label: "Bespoke Wrapping",
    note: "Hand-inspected, ribboned, and sealed in obsidian coffret packaging.",
  },
  SHIPPED: {
    label: "Dispatched via Priority Courier",
    note: "In temperature-controlled transit toward your destination.",
  },
  DELIVERED: {
    label: "Delivered",
    note: "Successfully delivered to recipient.",
  },
  CANCELLED: {
    label: "Cancelled",
    note: "Order cancelled and inventory released.",
  },
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true, payment: true, customer: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (error) {
    console.error("GET /api/orders/[id] error:", error);
    return NextResponse.json({ error: "Failed to load order." }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true, payment: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const nextStatus =
      body.status &&
      ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"].includes(body.status)
        ? (body.status as OrderStatus)
        : existing.status;

    const nextPaymentStatus =
      body.paymentStatus &&
      ["PENDING", "PAID", "FAILED", "REFUNDED"].includes(body.paymentStatus)
        ? (body.paymentStatus as PaymentStatus)
        : nextStatus === OrderStatus.DELIVERED && existing.paymentStatus === PaymentStatus.PENDING
        ? PaymentStatus.PAID
        : existing.paymentStatus;

    const existingHistory = Array.isArray(existing.trackingHistory)
      ? (existing.trackingHistory as unknown as TrackingMilestone[])
      : [];

    const updatedHistory = [...existingHistory];
    if (nextStatus !== existing.status) {
      const meta = STATUS_LABELS[nextStatus];
      updatedHistory.push({
        status: nextStatus,
        label: meta.label,
        note: body.statusNote ? String(body.statusNote) : meta.note,
        timestamp: new Date().toISOString(),
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Restore stock if transitioning into CANCELLED from a non-cancelled state
      if (nextStatus === OrderStatus.CANCELLED && existing.status !== OrderStatus.CANCELLED) {
        for (const item of existing.items) {
          if (item.productId) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      }

      if (existing.payment) {
        await tx.payment.update({
          where: { id: existing.payment.id },
          data: { status: nextPaymentStatus },
        });
      }

      return tx.order.update({
        where: { id },
        data: {
          status: nextStatus,
          paymentStatus: nextPaymentStatus,
          notes: body.notes !== undefined ? body.notes : existing.notes,
          trackingHistory: updatedHistory as unknown as object[],
        },
        include: { items: true, payment: true },
      });
    });

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}
