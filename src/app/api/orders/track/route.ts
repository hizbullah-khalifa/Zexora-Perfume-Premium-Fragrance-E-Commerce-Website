import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState } from "@/lib/kv-store";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code")?.trim();
    const email = searchParams.get("email")?.trim().toLowerCase();

    if (!code) {
      return NextResponse.json(
        { error: "Please provide an Order Number or Tracking Code." },
        { status: 400 }
      );
    }

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const order = state.orders.find(
        (o) =>
          (o.orderNumber.toLowerCase() === code.toLowerCase() ||
            o.trackingCode.toLowerCase() === code.toLowerCase()) &&
          (!email || o.customerEmail.toLowerCase() === email)
      );
      if (!order) {
        return NextResponse.json(
          { error: "No matching order found. Please verify your Order Number or Tracking Code." },
          { status: 404 }
        );
      }
      return NextResponse.json({ order });
    }

    const order = await prisma.order.findFirst({
      where: {
        OR: [
          { orderNumber: { equals: code, mode: "insensitive" } },
          { trackingCode: { equals: code, mode: "insensitive" } },
        ],
        ...(email ? { customerEmail: { equals: email, mode: "insensitive" } } : {}),
      },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: "No matching order found. Please verify your Order Number or Tracking Code." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      order: {
        orderNumber: order.orderNumber,
        trackingCode: order.trackingCode,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        customerName: order.customerName,
        shippingCity: order.shippingCity,
        shippingCountry: order.shippingCountry,
        subtotal: order.subtotal,
        discountAmount: order.discountAmount,
        shippingCost: order.shippingCost,
        totalAmount: order.totalAmount,
        trackingHistory: order.trackingHistory,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        items: order.items,
      },
    });
  } catch (error) {
    console.error("GET /api/orders/track error:", error);
    return NextResponse.json({ error: "Failed to track order." }, { status: 500 });
  }
}
