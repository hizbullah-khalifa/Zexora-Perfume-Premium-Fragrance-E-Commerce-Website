import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
import { requireAdmin } from "@/lib/auth";
import { DiscountType } from "@prisma/client";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      return NextResponse.json({ coupons: state.coupons });
    }
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ coupons });
  } catch (error) {
    console.error("GET /api/coupons error:", error);
    return NextResponse.json({ error: "Failed to load coupons." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const discountValue = Number(body.discountValue);

    if (!code || Number.isNaN(discountValue) || discountValue <= 0) {
      return NextResponse.json(
        { error: "Coupon code and positive discount value are required." },
        { status: 400 }
      );
    }

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const coupon = {
        id: `coup-${Date.now()}`,
        code,
        description: body.description || null,
        discountType: body.discountType === "FIXED" ? ("FIXED" as const) : ("PERCENTAGE" as const),
        discountValue,
        minOrderAmount: Number(body.minOrderAmount) || 0,
        maxUses: body.maxUses ? Number(body.maxUses) : null,
        usedCount: 0,
        expiresAt: body.expiresAt ? new Date(body.expiresAt).toISOString() : null,
        active: body.active !== undefined ? Boolean(body.active) : true,
        createdAt: new Date().toISOString(),
      };
      state.coupons.unshift(coupon);
      await saveKvState(state);
      return NextResponse.json({ coupon }, { status: 201 });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code,
        description: body.description || null,
        discountType:
          body.discountType === "FIXED" ? DiscountType.FIXED : DiscountType.PERCENTAGE,
        discountValue,
        minOrderAmount: Number(body.minOrderAmount) || 0,
        maxUses: body.maxUses ? Number(body.maxUses) : null,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        active: body.active !== undefined ? Boolean(body.active) : true,
      },
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (error) {
    console.error("POST /api/coupons error:", error);
    return NextResponse.json({ error: "Failed to create coupon." }, { status: 500 });
  }
}
