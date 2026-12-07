import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidateStorefront } from "@/lib/revalidate";
import { BannerPlacement } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const banner = await prisma.banner.update({
      where: { id },
      data: {
        title: body.title !== undefined ? String(body.title).trim() : undefined,
        subtitle: body.subtitle !== undefined ? body.subtitle : undefined,
        badge: body.badge !== undefined ? body.badge : undefined,
        ctaText: body.ctaText !== undefined ? body.ctaText : undefined,
        ctaLink: body.ctaLink !== undefined ? body.ctaLink : undefined,
        secondaryCtaText: body.secondaryCtaText !== undefined ? body.secondaryCtaText : undefined,
        secondaryCtaLink: body.secondaryCtaLink !== undefined ? body.secondaryCtaLink : undefined,
        imageUrl: body.imageUrl !== undefined ? body.imageUrl : undefined,
        placement:
          body.placement && ["HERO", "COLLECTION", "PROMO"].includes(body.placement)
            ? (body.placement as BannerPlacement)
            : undefined,
        active: body.active !== undefined ? Boolean(body.active) : undefined,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
      },
    });
    revalidateStorefront();
    return NextResponse.json({ banner });
  } catch (error) {
    console.error("PATCH /api/banners/[id] error:", error);
    return NextResponse.json({ error: "Failed to update banner." }, { status: 500 });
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
    await prisma.banner.delete({ where: { id } });
    revalidateStorefront();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/banners/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete banner." }, { status: 500 });
  }
}
