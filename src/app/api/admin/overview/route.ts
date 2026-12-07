import { NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, hasUpstashKv } from "@/lib/kv-store";
import { requireAdmin } from "@/lib/auth";
import { isCloudinaryConfigured } from "@/lib/storage";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const nonCancelled = state.orders.filter((o) => o.status !== "CANCELLED");
      const totalRevenue = Number(
        nonCancelled.reduce((sum, o) => sum + o.totalAmount, 0).toFixed(2)
      );
      const pendingOrders = state.orders.filter((o) =>
        ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED"].includes(o.status)
      ).length;
      const completedOrders = state.orders.filter((o) => o.status === "DELIVERED").length;
      const cancelledOrders = state.orders.filter((o) => o.status === "CANCELLED").length;

      return NextResponse.json({
        stats: {
          totalRevenue,
          totalOrders: state.orders.length,
          pendingOrders,
          completedOrders,
          cancelledOrders,
          totalProducts: state.products.length,
          publishedProducts: state.products.filter((p) => p.published).length,
          lowStockProducts: state.products.filter((p) => p.stock <= 10).length,
          customersCount: state.customers.length,
          unreadMessages: state.messages.filter((m) => m.status === "NEW").length,
          storageMode: isCloudinaryConfigured()
            ? "CLOUDINARY"
            : hasUpstashKv()
            ? "UPSTASH_KV"
            : "LOCAL",
        },
        salesSeries: [],
        recentTransactions: state.orders.slice(0, 8),
      });
    }

    const [orders, totalProducts, publishedProducts, lowStockProducts, customersCount, messagesCount] =
      await Promise.all([
        prisma.order.findMany({
          orderBy: { createdAt: "desc" },
          include: { items: true, payment: true },
        }),
        prisma.product.count(),
        prisma.product.count({ where: { published: true } }),
        prisma.product.count({ where: { stock: { lte: 10 } } }),
        prisma.customer.count(),
        prisma.contactMessage.count({ where: { status: "NEW" } }),
      ]);

    const nonCancelled = orders.filter((o) => o.status !== "CANCELLED");
    const totalRevenue = Number(
      nonCancelled.reduce((sum, o) => sum + o.totalAmount, 0).toFixed(2)
    );
    const pendingOrders = orders.filter((o) =>
      ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED"].includes(o.status)
    ).length;
    const completedOrders = orders.filter((o) => o.status === "DELIVERED").length;
    const cancelledOrders = orders.filter((o) => o.status === "CANCELLED").length;

    const dailyMap = new Map<string, { date: string; revenue: number; orders: number }>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      dailyMap.set(key, { date: label, revenue: 0, orders: 0 });
    }
    for (const o of nonCancelled) {
      const key = o.createdAt.toISOString().slice(0, 10);
      const bucket = dailyMap.get(key);
      if (bucket) {
        bucket.revenue = Number((bucket.revenue + o.totalAmount).toFixed(2));
        bucket.orders += 1;
      }
    }

    const recentTransactions = orders.slice(0, 8).map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      trackingCode: o.trackingCode,
      customerName: o.customerName,
      customerEmail: o.customerEmail,
      totalAmount: o.totalAmount,
      status: o.status,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      itemCount: o.items.reduce((s, item) => s + item.quantity, 0),
      createdAt: o.createdAt.toISOString(),
    }));

    return NextResponse.json({
      stats: {
        totalRevenue,
        totalOrders: orders.length,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        totalProducts,
        publishedProducts,
        lowStockProducts,
        customersCount,
        unreadMessages: messagesCount,
        storageMode: isCloudinaryConfigured() ? "CLOUDINARY" : "LOCAL",
      },
      salesSeries: Array.from(dailyMap.values()),
      recentTransactions,
    });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return NextResponse.json({ error: "Failed to load admin overview." }, { status: 500 });
  }
}
