import { NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState } from "@/lib/kv-store";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      return NextResponse.json({ customers: state.customers });
    }

    const customers = await prisma.customer.findMany({
      orderBy: { totalSpent: "desc" },
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
          take: 3,
          select: { id: true, orderNumber: true, totalAmount: true, status: true, createdAt: true },
        },
      },
    });
    return NextResponse.json({ customers });
  } catch (error) {
    console.error("GET /api/customers error:", error);
    return NextResponse.json({ error: "Failed to load customers." }, { status: 500 });
  }
}
