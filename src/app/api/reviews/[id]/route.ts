import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidateStorefront } from "@/lib/revalidate";

async function recomputeProductRating(productId: string) {
  const approved = await prisma.review.findMany({
    where: { productId, approved: true },
    select: { rating: true },
  });
  const count = approved.length;
  const avg =
    count > 0
      ? Number((approved.reduce((acc, r) => acc + r.rating, 0) / count).toFixed(1))
      : 5.0;
  const product = await prisma.product.update({
    where: { id: productId },
    data: { rating: avg, reviewCount: count },
  });
  revalidateStorefront(product.slug);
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
    const updated = await prisma.review.update({
      where: { id },
      data: {
        approved: body.approved !== undefined ? Boolean(body.approved) : undefined,
        verified: body.verified !== undefined ? Boolean(body.verified) : undefined,
      },
    });
    await recomputeProductRating(updated.productId);
    return NextResponse.json({ review: updated });
  } catch (error) {
    console.error("PATCH /api/reviews/[id] error:", error);
    return NextResponse.json({ error: "Failed to update review." }, { status: 500 });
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
    const deleted = await prisma.review.delete({ where: { id } });
    await recomputeProductRating(deleted.productId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/reviews/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete review." }, { status: 500 });
  }
}
