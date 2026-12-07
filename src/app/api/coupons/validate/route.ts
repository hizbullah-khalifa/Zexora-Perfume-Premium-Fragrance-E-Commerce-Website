import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState } from "@/lib/kv-store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal) || 0;

    if (!code) {
      return NextResponse.json({ error: "Enter a privilege code." }, { status: 400 });
    }

    const coupon = hasPostgresDatabase()
      ? await prisma.coupon.findUnique({ where: { code } })
      : (await getKvState()).coupons.find((c) => c.code === code) ?? null;

    if (!coupon || !coupon.active) {
      return NextResponse.json({ error: "This privilege code is invalid or inactive." }, { status: 404 });
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return NextResponse.json({ error: "This privilege code has expired." }, { status: 400 });
    }
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ error: "This privilege code has reached its limit." }, { status: 400 });
    }
    if (subtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        { error: `Minimum order of PKR ${coupon.minOrderAmount.toLocaleString("en-US")} required for ${coupon.code}.` },
        { status: 400 }
      );
    }

    const discountAmount =
      coupon.discountType === "PERCENTAGE"
        ? Number(((subtotal * coupon.discountValue) / 100).toFixed(2))
        : Math.min(subtotal, coupon.discountValue);

    return NextResponse.json({
      valid: true,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discountAmount,
    });
  } catch (error) {
    console.error("POST /api/coupons/validate error:", error);
    return NextResponse.json({ error: "Failed to validate coupon." }, { status: 500 });
  }
}
