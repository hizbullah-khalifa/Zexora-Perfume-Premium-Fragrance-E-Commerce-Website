import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { revalidateStorefront } from "@/lib/revalidate";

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
      const idx = state.categories.findIndex((c) => c.id === id);
      if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
      const prev = state.categories[idx];
      const updated = {
        ...prev,
        name: body.name !== undefined ? String(body.name).trim() : prev.name,
        slug: body.slug ? slugify(body.slug) : prev.slug,
        subtitle: body.subtitle !== undefined ? body.subtitle : prev.subtitle,
        description: body.description !== undefined ? body.description : prev.description,
        imageUrl: body.imageUrl !== undefined ? body.imageUrl : prev.imageUrl,
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : prev.isFeatured,
        displayOrder: body.displayOrder !== undefined ? Number(body.displayOrder) : prev.displayOrder,
        published: body.published !== undefined ? Boolean(body.published) : prev.published,
      };
      state.categories[idx] = updated;
      await saveKvState(state);
      revalidateStorefront();
      return NextResponse.json({ category: updated });
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: body.name !== undefined ? String(body.name).trim() : undefined,
        slug: body.slug ? slugify(body.slug) : undefined,
        subtitle: body.subtitle !== undefined ? body.subtitle : undefined,
        description: body.description !== undefined ? body.description : undefined,
        imageUrl: body.imageUrl !== undefined ? body.imageUrl : undefined,
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
        displayOrder: body.displayOrder !== undefined ? Number(body.displayOrder) : undefined,
        published: body.published !== undefined ? Boolean(body.published) : undefined,
      },
    });
    revalidateStorefront();
    return NextResponse.json({ category: updated });
  } catch (error) {
    console.error("PATCH /api/categories/[id] error:", error);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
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
      state.categories = state.categories.filter((c) => c.id !== id);
      await saveKvState(state);
      revalidateStorefront();
      return NextResponse.json({ success: true });
    }

    await prisma.category.delete({ where: { id } });
    revalidateStorefront();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/categories/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}
