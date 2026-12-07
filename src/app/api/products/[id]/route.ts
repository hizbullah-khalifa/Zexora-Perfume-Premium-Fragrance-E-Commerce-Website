import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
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
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const body = await req.json();

    const price = body.price !== undefined ? Number(body.price) : existing.price;
    const originalPrice =
      body.originalPrice === null || body.originalPrice === ""
        ? null
        : body.originalPrice !== undefined
        ? Number(body.originalPrice)
        : existing.originalPrice;

    const discountPercent = computeDiscountPercent(price, originalPrice);

    const parseNotes = (val: unknown): string[] | undefined => {
      if (val === undefined) return undefined;
      if (Array.isArray(val)) return val.map((x) => String(x).trim()).filter(Boolean);
      if (typeof val === "string") return val.split(",").map((x) => x.trim()).filter(Boolean);
      return undefined;
    };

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
