import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { revalidateStorefront } from "@/lib/revalidate";
import { BannerPlacement } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get("all") === "1";
    const session = all ? await getAdminSession() : null;

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const banners = state.banners
        .filter((b) => (all && session ? true : b.active))
        .sort((a, b) => a.sortOrder - b.sortOrder);
      return NextResponse.json({ banners });
    }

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
        ? (String(body.placement) as "HERO" | "COLLECTION" | "PROMO")
        : "HERO";

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const banner = {
        id: `ban-${Date.now()}`,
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
      };
      state.banners.push(banner);
      await saveKvState(state);
      revalidateStorefront();
      return NextResponse.json({ banner }, { status: 201 });
    }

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
        placement: placement as BannerPlacement,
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
