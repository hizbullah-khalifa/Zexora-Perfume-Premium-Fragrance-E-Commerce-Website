import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { revalidateStorefront } from "@/lib/revalidate";
import { BannerPlacement } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get("all") === "1";
    const session = all ? await getAdminSession() : null;

    const banners = await prisma.banner.findMany({
      where: all && session ? undefined : { active: true },
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ banners });
  } catch (error) {
    console.error("GET /api/banners error:", error);
    return NextResponse.json({ error: "Failed to load banners." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const imageUrl = String(body.imageUrl || "").trim();
    if (!title || !imageUrl) {
      return NextResponse.json({ error: "Title and image URL are required." }, { status: 400 });
    }

    const placement =
      body.placement && ["HERO", "COLLECTION", "PROMO"].includes(String(body.placement))
        ? (String(body.placement) as BannerPlacement)
        : BannerPlacement.HERO;

    const banner = await prisma.banner.create({
      data: {
        title,
        subtitle: body.subtitle || null,
        badge: body.badge || null,
        ctaText: body.ctaText || null,
        ctaLink: body.ctaLink || "/shop",
        secondaryCtaText: body.secondaryCtaText || null,
        secondaryCtaLink: body.secondaryCtaLink || null,
        imageUrl,
        placement,
        active: body.active !== undefined ? Boolean(body.active) : true,
        sortOrder: Number(body.sortOrder) || 0,
      },
    });
    revalidateStorefront();
    return NextResponse.json({ banner }, { status: 201 });
  } catch (error) {
    console.error("POST /api/banners error:", error);
    return NextResponse.json({ error: "Failed to create banner." }, { status: 500 });
  }
}
