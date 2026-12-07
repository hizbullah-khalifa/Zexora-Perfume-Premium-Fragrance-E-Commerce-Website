import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { getCollections } from "@/lib/store-queries";
import { slugify } from "@/lib/format";
import { revalidateStorefront } from "@/lib/revalidate";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get("includeUnpublished") === "1";
    const session = includeAll ? await getAdminSession() : null;
    const categories = await getCollections(Boolean(includeAll && session));
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json({ error: "Failed to fetch categories." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }
    const slug = slugify(body.slug || name);

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const category = {
        id: `cat-${Date.now()}`,
        name,
        slug,
        subtitle: body.subtitle || null,
        description: body.description || null,
        imageUrl: body.imageUrl || "/images/collection-men.jpg",
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : true,
        displayOrder: Number(body.displayOrder) || 0,
        published: body.published !== undefined ? Boolean(body.published) : true,
      };
      state.categories.push(category);
      await saveKvState(state);
      revalidateStorefront();
      return NextResponse.json({ category }, { status: 201 });
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        subtitle: body.subtitle || null,
        description: body.description || null,
        imageUrl: body.imageUrl || "/images/collection-men.jpg",
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : true,
        displayOrder: Number(body.displayOrder) || 0,
        published: body.published !== undefined ? Boolean(body.published) : true,
      },
    });
    revalidateStorefront();
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories error:", error);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}
