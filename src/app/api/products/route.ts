import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { getProducts } from "@/lib/store-queries";
import { computeDiscountPercent, slugify } from "@/lib/format";
import { revalidateStorefront } from "@/lib/revalidate";
import { GenderLine } from "@prisma/client";
import type { ProductDTO } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeUnpublishedParam = searchParams.get("includeUnpublished") === "1";
    const session = includeUnpublishedParam ? await getAdminSession() : null;

    const products = await getProducts({
      q: searchParams.get("q") || undefined,
      category: searchParams.get("category") || undefined,
      gender: searchParams.get("gender") || undefined,
      minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
      maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
      sort: searchParams.get("sort") || undefined,
      featured: searchParams.get("featured") === "1",
      bestSeller: searchParams.get("bestSeller") === "1",
      newArrival: searchParams.get("newArrival") === "1",
      exclusive: searchParams.get("exclusive") === "1",
      includeUnpublished: Boolean(includeUnpublishedParam && session),
      limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : undefined,
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Failed to load products." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const price = Number(body.price);

    if (!name || Number.isNaN(price) || price <= 0) {
      return NextResponse.json(
        { error: "Product name and a valid positive price are required." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(body.slug || name) || `parfum-${Date.now()}`;
    const originalPrice =
      body.originalPrice && Number(body.originalPrice) > price
        ? Number(body.originalPrice)
        : null;
    const discountPercent = computeDiscountPercent(price, originalPrice);

    const genderLine: "MEN" | "WOMEN" | "GIFT" =
      body.genderLine && ["MEN", "WOMEN", "GIFT"].includes(String(body.genderLine).toUpperCase())
        ? (String(body.genderLine).toUpperCase() as "MEN" | "WOMEN" | "GIFT")
        : "MEN";

    const parseNotes = (val: unknown): string[] => {
      if (Array.isArray(val)) return val.map((x) => String(x).trim()).filter(Boolean);
      if (typeof val === "string") {
        return val.split(",").map((x) => x.trim()).filter(Boolean);
      }
      return [];
    };

    const rawImages: Array<{ url: string; alt?: string; isPrimary?: boolean }> =
      Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : body.imageUrl
        ? [{ url: String(body.imageUrl), alt: name, isPrimary: true }]
        : [{ url: "/images/noir-oud-imperial.jpg", alt: name, isPrimary: true }];

    const stock = body.stock !== undefined ? Math.max(0, Number(body.stock) || 0) : 25;

    const rawVariants: Array<{
      sizeLabel: string;
      volumeMl?: number;
      price?: number;
      originalPrice?: number | null;
      stock?: number;
      sku?: string;
    }> =
      Array.isArray(body.variants) && body.variants.length > 0
        ? body.variants
        : [
            {
              sizeLabel: "50 ml",
              volumeMl: 50,
              price: Math.round(price * 0.78),
              originalPrice: originalPrice ? Math.round(originalPrice * 0.78) : null,
              stock,
            },
            {
              sizeLabel: "100 ml",
              volumeMl: 100,
              price,
              originalPrice,
              stock,
            },
          ];

    const categoryIds: string[] = Array.isArray(body.categoryIds) ? body.categoryIds : [];

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const existsSlug = state.products.some((p) => p.slug === baseSlug);
      const slug = existsSlug ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}` : baseSlug;
      const skuInput = typeof body.sku === "string" && body.sku.trim() ? body.sku.trim().toUpperCase() : null;
      const sku = skuInput || `ZEX-${slug.slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

      const matchedCats = categoryIds.length
        ? state.categories.filter((c) => categoryIds.includes(c.id))
        : state.categories.filter(
            (c) => c.slug === genderLine.toLowerCase().replace("gift", "gift-collection")
          );

      const now = new Date().toISOString();
      const created: ProductDTO = {
        id: `prod-${Date.now()}`,
        name,
        slug,
        subtitle: body.subtitle || "Extrait de Parfum",
        description:
          body.description ||
          `${name} is an elevated ZEXORA composition crafted with rare absolutes for enduring projection and luxury poise.`,
        editorialStory: body.editorialStory || null,
        fragranceFamily: body.fragranceFamily || "Woody Amber Oriental",
        concentration: body.concentration || "Extrait de Parfum",
        genderLine,
        topNotes: parseNotes(body.topNotes).length ? parseNotes(body.topNotes) : ["Calabrian Bergamot", "Saffron"],
        heartNotes: parseNotes(body.heartNotes).length ? parseNotes(body.heartNotes) : ["Centifolia Rose", "Florentine Iris"],
        baseNotes: parseNotes(body.baseNotes).length ? parseNotes(body.baseNotes) : ["Aged Oud", "Mysore Sandalwood", "Ambergris"],
        price,
        originalPrice,
        discountPercent,
        stock,
        sku,
        rating: 5.0,
        reviewCount: 0,
        isFeatured: Boolean(body.isFeatured),
        isBestSeller: Boolean(body.isBestSeller),
        isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : true,
        isExclusive: Boolean(body.isExclusive),
        published: body.published !== undefined ? Boolean(body.published) : true,
        seoTitle: body.seoTitle || `${name} | ZEXORA PERFUME`,
        seoDescription:
          body.seoDescription ||
          `Discover ${name} by ZEXORA PERFUME. Crafted with rare botanicals for lasting sophistication.`,
        images: rawImages.map((img, idx) => ({
          id: `img-${Date.now()}-${idx}`,
          url: img.url,
          alt: img.alt || `${name} bottle`,
          sortOrder: idx,
          isPrimary: idx === 0 || Boolean(img.isPrimary),
        })),
        variants: rawVariants.map((v, idx) => ({
          id: `var-${Date.now()}-${idx}`,
          sizeLabel: v.sizeLabel,
          volumeMl: Number(v.volumeMl) || (idx === 0 ? 50 : 100),
          price: Number(v.price) || price,
          originalPrice: v.originalPrice ? Number(v.originalPrice) : null,
          stock: v.stock !== undefined ? Number(v.stock) : stock,
          sku: v.sku || `${sku}-${idx + 1}`,
        })),
        categories: matchedCats.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
        reviews: [],
        createdAt: now,
        updatedAt: now,
      };

      state.products.unshift(created);
      await saveKvState(state);
      revalidateStorefront(created.slug);
      return NextResponse.json({ product: created }, { status: 201 });
    }

    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}` : baseSlug;

    const skuInput = typeof body.sku === "string" && body.sku.trim() ? body.sku.trim().toUpperCase() : null;
    const sku = skuInput || `ZEX-${slug.slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    if (categoryIds.length === 0) {
      const genderSlug = genderLine.toLowerCase().replace("gift", "gift-collection");
      const cat = await prisma.category.findUnique({ where: { slug: genderSlug } });
      if (cat) categoryIds.push(cat.id);
    }

    const created = await prisma.product.create({
      data: {
        name,
        slug,
        subtitle: body.subtitle || "Extrait de Parfum",
        description:
          body.description ||
          `${name} is an elevated ZEXORA composition crafted with rare absolutes for enduring projection and luxury poise.`,
        editorialStory: body.editorialStory || null,
        fragranceFamily: body.fragranceFamily || "Woody Amber Oriental",
        concentration: body.concentration || "Extrait de Parfum",
        genderLine: genderLine as GenderLine,
        topNotes: parseNotes(body.topNotes).length ? parseNotes(body.topNotes) : ["Calabrian Bergamot", "Saffron"],
        heartNotes: parseNotes(body.heartNotes).length ? parseNotes(body.heartNotes) : ["Centifolia Rose", "Florentine Iris"],
        baseNotes: parseNotes(body.baseNotes).length ? parseNotes(body.baseNotes) : ["Aged Oud", "Mysore Sandalwood", "Ambergris"],
        price,
        originalPrice,
        discountPercent,
        stock,
        sku,
        isFeatured: Boolean(body.isFeatured),
        isBestSeller: Boolean(body.isBestSeller),
        isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : true,
        isExclusive: Boolean(body.isExclusive),
        published: body.published !== undefined ? Boolean(body.published) : true,
        seoTitle: body.seoTitle || `${name} | ZEXORA PERFUME`,
        seoDescription:
          body.seoDescription ||
          `Discover ${name} by ZEXORA PERFUME. Crafted with rare botanicals for lasting sophistication.`,
        categories: categoryIds.length
          ? { connect: categoryIds.map((id) => ({ id })) }
          : undefined,
        images: {
          create: rawImages.map((img, idx) => ({
            url: img.url,
            alt: img.alt || `${name} bottle`,
            sortOrder: idx,
            isPrimary: idx === 0 || Boolean(img.isPrimary),
          })),
        },
        variants: {
          create: rawVariants.map((v, idx) => ({
            sizeLabel: v.sizeLabel,
            volumeMl: Number(v.volumeMl) || (idx === 0 ? 50 : 100),
            price: Number(v.price) || price,
            originalPrice: v.originalPrice ? Number(v.originalPrice) : null,
            stock: v.stock !== undefined ? Number(v.stock) : stock,
            sku: v.sku || `${sku}-${idx + 1}`,
          })),
        },
      },
      include: {
        images: true,
        variants: true,
        categories: true,
      },
    });

    revalidateStorefront(created.slug);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
