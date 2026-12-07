import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
import { requireAdmin } from "@/lib/auth";
import { DiscountType } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const idx = state.coupons.findIndex((c) => c.id === id);
      if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
      const prev = state.coupons[idx];
      const coupon = {
        ...prev,
        code: body.code ? String(body.code).trim().toUpperCase() : prev.code,
        description: body.description !== undefined ? body.description : prev.description,
        discountType:
          body.discountType === "FIXED"
            ? ("FIXED" as const)
            : body.discountType === "PERCENTAGE"
            ? ("PERCENTAGE" as const)
            : prev.discountType,
        discountValue: body.discountValue !== undefined ? Number(body.discountValue) : prev.discountValue,
        minOrderAmount: body.minOrderAmount !== undefined ? Number(body.minOrderAmount) : prev.minOrderAmount,
        active: body.active !== undefined ? Boolean(body.active) : prev.active,
      };
      state.coupons[idx] = coupon;
      await saveKvState(state);
      return NextResponse.json({ coupon });
    }

    const coupon = await prisma.coupon.update({
      where: { id },
      data: {
        code: body.code ? String(body.code).trim().toUpperCase() : undefined,
        description: body.description !== undefined ? body.description : undefined,
        discountType:
          body.discountType === "FIXED"
            ? DiscountType.FIXED
            : body.discountType === "PERCENTAGE"
            ? DiscountType.PERCENTAGE
            : undefined,
        discountValue:
          body.discountValue !== undefined ? Number(body.discountValue) : undefined,
        minOrderAmount:
          body.minOrderAmount !== undefined ? Number(body.minOrderAmount) : undefined,
        active: body.active !== undefined ? Boolean(body.active) : undefined,
      },
    });
    return NextResponse.json({ coupon });
  } catch (error) {
    console.error("PATCH /api/coupons/[id] error:", error);
    return NextResponse.json({ error: "Failed to update coupon." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      state.coupons = state.coupons.filter((c) => c.id !== id);
      await saveKvState(state);
      return NextResponse.json({ success: true });
    }
    await prisma.coupon.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/coupons/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete coupon." }, { status: 500 });
  }
}
