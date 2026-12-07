import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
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
  await prisma.product.update({
    where: { id: productId },
    data: { rating: avg, reviewCount: count },
  });
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    const includeAll = searchParams.get("all") === "1";
    const session = includeAll ? await getAdminSession() : null;

    const reviews = await prisma.review.findMany({
      where: {
        ...(productId ? { productId } : {}),
        ...(!session ? { approved: true } : {}),
      },
      include: {
        product: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("GET /api/reviews error:", error);
    return NextResponse.json({ error: "Failed to load reviews." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const productId = String(body.productId || "");
    const authorName = String(body.authorName || "").trim();
    const authorEmail = body.authorEmail ? String(body.authorEmail).trim() : null;
    const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 5)));
    const title = String(body.title || "").trim();
    const comment = String(body.comment || "").trim();

    if (!productId || !authorName || !title || !comment) {
      return NextResponse.json(
        { error: "Name, headline, and review commentary are required." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const review = await prisma.review.create({
      data: {
        productId,
        authorName,
        authorEmail,
        rating,
        title,
        comment,
        verified: true,
        approved: true,
      },
    });

    await recomputeProductRating(productId);
    revalidateStorefront(product.slug);

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
