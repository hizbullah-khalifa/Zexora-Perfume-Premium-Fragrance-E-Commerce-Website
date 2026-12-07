import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
import { requireAdmin } from "@/lib/auth";
import { computeDiscountPercent, slugify } from "@/lib/format";
import { revalidateStorefront } from "@/lib/revalidate";
import { GenderLine } from "@prisma/client";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const product = state.products.find((p) => p.id === id || p.slug === id);
      if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
      return NextResponse.json({ product });
    }

    const product = await prisma.product.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { volumeMl: "asc" } },
        categories: true,
        reviews: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product });
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to load product." }, { status: 500 });
  }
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

    const parseNotes = (val: unknown): string[] | undefined => {
      if (val === undefined) return undefined;
      if (Array.isArray(val)) return val.map((x) => String(x).trim()).filter(Boolean);
      if (typeof val === "string") return val.split(",").map((x) => x.trim()).filter(Boolean);
      return undefined;
    };

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const idx = state.products.findIndex((p) => p.id === id);
      if (idx === -1) return NextResponse.json({ error: "Product not found." }, { status: 404 });

      const existing = state.products[idx];
      const price = body.price !== undefined ? Number(body.price) : existing.price;
      const originalPrice =
        body.originalPrice === null || body.originalPrice === ""
          ? null
          : body.originalPrice !== undefined
          ? Number(body.originalPrice)
          : existing.originalPrice;

      const updated = {
        ...existing,
        name: body.name !== undefined ? String(body.name).trim() : existing.name,
        slug: body.slug ? slugify(body.slug) : existing.slug,
        subtitle: body.subtitle !== undefined ? body.subtitle : existing.subtitle,
        description: body.description !== undefined ? body.description : existing.description,
        editorialStory: body.editorialStory !== undefined ? body.editorialStory : existing.editorialStory,
        fragranceFamily: body.fragranceFamily !== undefined ? body.fragranceFamily : existing.fragranceFamily,
        concentration: body.concentration !== undefined ? body.concentration : existing.concentration,
        genderLine:
          body.genderLine && ["MEN", "WOMEN", "GIFT"].includes(String(body.genderLine).toUpperCase())
            ? (String(body.genderLine).toUpperCase() as "MEN" | "WOMEN" | "GIFT")
            : existing.genderLine,
        topNotes: parseNotes(body.topNotes) ?? existing.topNotes,
        heartNotes: parseNotes(body.heartNotes) ?? existing.heartNotes,
        baseNotes: parseNotes(body.baseNotes) ?? existing.baseNotes,
        price,
        originalPrice,
        discountPercent: computeDiscountPercent(price, originalPrice),
        stock: body.stock !== undefined ? Math.max(0, Number(body.stock) || 0) : existing.stock,
        sku: body.sku !== undefined ? String(body.sku).trim() : existing.sku,
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
        isBestSeller: body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : existing.isBestSeller,
        isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : existing.isNewArrival,
        isExclusive: body.isExclusive !== undefined ? Boolean(body.isExclusive) : existing.isExclusive,
        published: body.published !== undefined ? Boolean(body.published) : existing.published,
        seoTitle: body.seoTitle !== undefined ? body.seoTitle : existing.seoTitle,
        seoDescription: body.seoDescription !== undefined ? body.seoDescription : existing.seoDescription,
        images: Array.isArray(body.images)
          ? body.images.map((img: { url: string; alt?: string; isPrimary?: boolean }, i: number) => ({
              id: `img-${Date.now()}-${i}`,
              url: img.url,
              alt: img.alt || body.name || existing.name,
              sortOrder: i,
              isPrimary: i === 0 || Boolean(img.isPrimary),
            }))
          : existing.images,
        variants: Array.isArray(body.variants)
          ? body.variants.map(
              (
                v: { sizeLabel: string; volumeMl?: number; price: number; originalPrice?: number | null; stock?: number; sku?: string },
                i: number
              ) => ({
                id: `var-${Date.now()}-${i}`,
                sizeLabel: v.sizeLabel,
                volumeMl: Number(v.volumeMl) || 100,
                price: Number(v.price) || price,
                originalPrice: v.originalPrice ? Number(v.originalPrice) : null,
                stock: v.stock !== undefined ? Number(v.stock) : existing.stock,
                sku: v.sku || `${existing.sku}-${i + 1}`,
              })
            )
          : existing.variants,
        categories: Array.isArray(body.categoryIds)
          ? state.categories
              .filter((c) => body.categoryIds.includes(c.id))
              .map((c) => ({ id: c.id, name: c.name, slug: c.slug }))
          : existing.categories,
        updatedAt: new Date().toISOString(),
      };

      state.products[idx] = updated;
      await saveKvState(state);
      revalidateStorefront(updated.slug);
      return NextResponse.json({ product: updated });
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const price = body.price !== undefined ? Number(body.price) : existing.price;
    const originalPrice =
      body.originalPrice === null || body.originalPrice === ""
        ? null
        : body.originalPrice !== undefined
        ? Number(body.originalPrice)
        : existing.originalPrice;

    const discountPercent = computeDiscountPercent(price, originalPrice);
    const nextSlug =
      body.slug && typeof body.slug === "string"
        ? slugify(body.slug)
        : existing.slug;

    const updated = await prisma.$transaction(async (tx) => {
      if (Array.isArray(body.images)) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        if (body.images.length > 0) {
          await tx.productImage.createMany({
            data: body.images.map(
              (img: { url: string; alt?: string; isPrimary?: boolean }, idx: number) => ({
                productId: id,
                url: img.url,
                alt: img.alt || body.name || existing.name,
                sortOrder: idx,
                isPrimary: idx === 0 || Boolean(img.isPrimary),
              })
            ),
          });
        }
      }

      if (Array.isArray(body.variants)) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
        if (body.variants.length > 0) {
          await tx.productVariant.createMany({
            data: body.variants.map(
              (
                v: {
                  sizeLabel: string;
                  volumeMl?: number;
                  price: number;
                  originalPrice?: number | null;
                  stock?: number;
                  sku?: string;
                },
                idx: number
              ) => ({
                productId: id,
                sizeLabel: v.sizeLabel,
                volumeMl: Number(v.volumeMl) || 100,
                price: Number(v.price) || price,
                originalPrice: v.originalPrice ? Number(v.originalPrice) : null,
                stock: v.stock !== undefined ? Number(v.stock) : existing.stock,
                sku: v.sku || `${existing.sku}-${idx + 1}`,
              })
            ),
          });
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          name: body.name !== undefined ? String(body.name).trim() : undefined,
          slug: nextSlug,
          subtitle: body.subtitle !== undefined ? body.subtitle : undefined,
          description: body.description !== undefined ? body.description : undefined,
          editorialStory: body.editorialStory !== undefined ? body.editorialStory : undefined,
          fragranceFamily: body.fragranceFamily !== undefined ? body.fragranceFamily : undefined,
          concentration: body.concentration !== undefined ? body.concentration : undefined,
          genderLine:
            body.genderLine && ["MEN", "WOMEN", "GIFT"].includes(String(body.genderLine).toUpperCase())
              ? (String(body.genderLine).toUpperCase() as GenderLine)
              : undefined,
          topNotes: parseNotes(body.topNotes),
          heartNotes: parseNotes(body.heartNotes),
          baseNotes: parseNotes(body.baseNotes),
          price,
          originalPrice,
          discountPercent,
          stock: body.stock !== undefined ? Math.max(0, Number(body.stock) || 0) : undefined,
          sku: body.sku !== undefined ? String(body.sku).trim() : undefined,
          isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
          isBestSeller: body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : undefined,
          isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : undefined,
          isExclusive: body.isExclusive !== undefined ? Boolean(body.isExclusive) : undefined,
          published: body.published !== undefined ? Boolean(body.published) : undefined,
          seoTitle: body.seoTitle !== undefined ? body.seoTitle : undefined,
          seoDescription: body.seoDescription !== undefined ? body.seoDescription : undefined,
          categories: Array.isArray(body.categoryIds)
            ? { set: body.categoryIds.map((cid: string) => ({ id: cid })) }
            : undefined,
        },
        include: {
          images: { orderBy: { sortOrder: "asc" } },
          variants: { orderBy: { volumeMl: "asc" } },
          categories: true,
        },
      });
    });

    revalidateStorefront(updated.slug);
    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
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
      const target = state.products.find((p) => p.id === id);
      if (!target) return NextResponse.json({ error: "Product not found." }, { status: 404 });
      state.products = state.products.filter((p) => p.id !== id);
      await saveKvState(state);
      revalidateStorefront(target.slug);
      return NextResponse.json({ success: true });
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    await prisma.product.delete({ where: { id } });
    revalidateStorefront(existing.slug);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}
