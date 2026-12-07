import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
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

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      for (const p of state.products) {
        const rev = p.reviews?.find((r) => r.id === id);
        if (rev) {
          if (body.approved !== undefined) rev.approved = Boolean(body.approved);
          if (body.verified !== undefined) rev.verified = Boolean(body.verified);
          const approved = (p.reviews || []).filter((r) => r.approved);
          p.reviewCount = approved.length;
          p.rating = approved.length
            ? Number((approved.reduce((s, r) => s + r.rating, 0) / approved.length).toFixed(1))
            : 5.0;
          await saveKvState(state);
          revalidateStorefront(p.slug);
          return NextResponse.json({ review: rev });
        }
      }
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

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
    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      for (const p of state.products) {
        const before = p.reviews?.length || 0;
        p.reviews = (p.reviews || []).filter((r) => r.id !== id);
        if (p.reviews.length !== before) {
          const approved = p.reviews.filter((r) => r.approved);
          p.reviewCount = approved.length;
          p.rating = approved.length
            ? Number((approved.reduce((s, r) => s + r.rating, 0) / approved.length).toFixed(1))
            : 5.0;
          await saveKvState(state);
          revalidateStorefront(p.slug);
          return NextResponse.json({ success: true });
        }
      }
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const deleted = await prisma.review.delete({ where: { id } });
    await recomputeProductRating(deleted.productId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/reviews/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete review." }, { status: 500 });
  }
}
