import { hasPostgresDatabase, prisma } from "./prisma";
import { getKvState } from "./kv-store";
import { DEFAULT_SITE_SETTINGS } from "./seed-catalog";
import type {
  BannerDTO,
  CategorySummaryDTO,
  ProductDTO,
  SiteSettingsDTO,
} from "./types";
import { GenderLine, Prisma } from "@prisma/client";

export async function getSiteSettings(): Promise<SiteSettingsDTO> {
  if (!hasPostgresDatabase()) {
    const state = await getKvState();
    return state.settings;
  }
  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });
    if (!settings) return DEFAULT_SITE_SETTINGS;
    return settings;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getCollections(includeUnpublished = false): Promise<CategorySummaryDTO[]> {
  if (!hasPostgresDatabase()) {
    const state = await getKvState();
    const list = state.categories
      .filter((c) => includeUnpublished || c.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    return list.map((c) => ({
      ...c,
      _count: {
        products: state.products.filter(
          (p) => p.published && p.categories.some((pc) => pc.slug === c.slug)
        ).length,
      },
    }));
  }

  try {
    const categories = await prisma.category.findMany({
      where: includeUnpublished ? undefined : { published: true },
      orderBy: { displayOrder: "asc" },
      include: {
        _count: {
          select: {
            products: {
              where: { published: true },
            },
          },
        },
      },
    });
    return categories;
  } catch {
    const state = await getKvState();
    return state.categories;
  }
}

export async function getActiveBanners(): Promise<BannerDTO[]> {
  if (!hasPostgresDatabase()) {
    const state = await getKvState();
    return state.banners
      .filter((b) => b.active)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
  try {
    return await prisma.banner.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    const state = await getKvState();
    return state.banners.filter((b) => b.active);
  }
}

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    images: true;
    variants: true;
    categories: { select: { id: true; name: true; slug: true } };
  };
}> & {
  reviews?: Array<{
    id: string;
    productId: string;
    authorName: string;
    rating: number;
    title: string;
    comment: string;
    verified: boolean;
    approved: boolean;
    createdAt: Date;
  }>;
};

function mapProduct(p: ProductWithRelations): ProductDTO {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    subtitle: p.subtitle,
    description: p.description,
    editorialStory: p.editorialStory,
    fragranceFamily: p.fragranceFamily,
    concentration: p.concentration,
    genderLine: p.genderLine,
    topNotes: p.topNotes,
    heartNotes: p.heartNotes,
    baseNotes: p.baseNotes,
    price: p.price,
    originalPrice: p.originalPrice,
    discountPercent: p.discountPercent,
    stock: p.stock,
    sku: p.sku,
    rating: p.rating,
    reviewCount: p.reviewCount,
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    isNewArrival: p.isNewArrival,
    isExclusive: p.isExclusive,
    published: p.published,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    images: [...p.images].sort((a, b) => a.sortOrder - b.sortOrder),
    variants: [...p.variants].sort((a, b) => a.volumeMl - b.volumeMl),
    categories: p.categories,
    reviews: p.reviews
      ? p.reviews.map((r) => ({
          id: r.id,
          productId: r.productId,
          authorName: r.authorName,
          rating: r.rating,
          title: r.title,
          comment: r.comment,
          verified: r.verified,
          approved: r.approved,
          createdAt: r.createdAt.toISOString(),
        }))
      : undefined,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export interface ProductQueryOptions {
  q?: string;
  category?: string;
  gender?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  exclusive?: boolean;
  includeUnpublished?: boolean;
  limit?: number;
}

function filterKvProducts(all: ProductDTO[], options: ProductQueryOptions): ProductDTO[] {
  let list = all.filter((p) => {
    if (!options.includeUnpublished && !p.published) return false;
    if (options.q) {
      const q = options.q.trim().toLowerCase();
      const hay = [
        p.name,
        p.subtitle || "",
        p.fragranceFamily,
        p.description,
        ...p.topNotes,
        ...p.heartNotes,
        ...p.baseNotes,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (options.gender && ["MEN", "WOMEN", "GIFT"].includes(options.gender.toUpperCase())) {
      if (p.genderLine !== options.gender.toUpperCase()) return false;
    }
    if (options.category && options.category !== "all") {
      if (options.category === "best-sellers") {
        if (!p.isBestSeller && !p.categories.some((c) => c.slug === "best-sellers")) return false;
      } else if (options.category === "new-arrivals") {
        if (!p.isNewArrival && !p.categories.some((c) => c.slug === "new-arrivals")) return false;
      } else if (options.category === "exclusive-luxury") {
        if (!p.isExclusive && !p.categories.some((c) => c.slug === "exclusive-luxury")) return false;
      } else if (!p.categories.some((c) => c.slug === options.category)) {
        return false;
      }
    }
    if (options.featured && !p.isFeatured) return false;
    if (options.bestSeller && !p.isBestSeller) return false;
    if (options.newArrival && !p.isNewArrival) return false;
    if (options.exclusive && !p.isExclusive) return false;
    if (options.minPrice !== undefined && !Number.isNaN(options.minPrice) && p.price < options.minPrice) {
      return false;
    }
    if (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice) && p.price > options.maxPrice) {
      return false;
    }
    return true;
  });

  list = [...list];
  switch (options.sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      list.sort((a, b) => b.rating - a.rating);
      break;
    case "newest":
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    default:
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
      break;
  }

  return options.limit ? list.slice(0, options.limit) : list;
}

export async function getProducts(
  options: ProductQueryOptions = {}
): Promise<ProductDTO[]> {
  if (!hasPostgresDatabase()) {
    const state = await getKvState();
    return filterKvProducts(state.products, options);
  }

  const where: Prisma.ProductWhereInput = {};

  if (!options.includeUnpublished) {
    where.published = true;
  }

  const andConditions: Prisma.ProductWhereInput[] = [];

  if (options.q) {
    const query = options.q.trim();
    andConditions.push({
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { subtitle: { contains: query, mode: "insensitive" } },
        { fragranceFamily: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        { topNotes: { hasSome: [query] } },
      ],
    });
  }

  if (options.gender && ["MEN", "WOMEN", "GIFT"].includes(options.gender.toUpperCase())) {
    where.genderLine = options.gender.toUpperCase() as GenderLine;
  }

  if (options.category && options.category !== "all") {
    if (options.category === "best-sellers") {
      andConditions.push({
        OR: [
          { isBestSeller: true },
          { categories: { some: { slug: "best-sellers" } } },
        ],
      });
    } else if (options.category === "new-arrivals") {
      andConditions.push({
        OR: [
          { isNewArrival: true },
          { categories: { some: { slug: "new-arrivals" } } },
        ],
      });
    } else if (options.category === "exclusive-luxury") {
      andConditions.push({
        OR: [
          { isExclusive: true },
          { categories: { some: { slug: "exclusive-luxury" } } },
        ],
      });
    } else {
      where.categories = { some: { slug: options.category } };
    }
  }

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  if (options.featured) where.isFeatured = true;
  if (options.bestSeller) where.isBestSeller = true;
  if (options.newArrival) where.isNewArrival = true;
  if (options.exclusive) where.isExclusive = true;

  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    where.price = {};
    if (options.minPrice !== undefined && !Number.isNaN(options.minPrice)) {
      where.price.gte = options.minPrice;
    }
    if (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice)) {
      where.price.lte = options.maxPrice;
    }
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  switch (options.sort) {
    case "price-asc":
      orderBy = { price: "asc" };
      break;
    case "price-desc":
      orderBy = { price: "desc" };
      break;
    case "rating":
      orderBy = { rating: "desc" };
      break;
    case "newest":
      orderBy = { createdAt: "desc" };
      break;
    case "featured":
    default:
      orderBy = { isFeatured: "desc" };
      break;
  }

  try {
    const products = await prisma.product.findMany({
      where,
      orderBy: [orderBy, { createdAt: "desc" }],
      take: options.limit,
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { volumeMl: "asc" } },
        categories: { select: { id: true, name: true, slug: true } },
      },
    });
    return products.map(mapProduct);
  } catch {
    const state = await getKvState();
    return filterKvProducts(state.products, options);
  }
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  if (!hasPostgresDatabase()) {
    const state = await getKvState();
    return state.products.find((p) => p.slug === slug) || null;
  }

  try {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { volumeMl: "asc" } },
        categories: { select: { id: true, name: true, slug: true } },
        reviews: {
          where: { approved: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (!product) return null;
    return mapProduct(product);
  } catch {
    const state = await getKvState();
    return state.products.find((p) => p.slug === slug) || null;
  }
}

export async function getRelatedProducts(
  product: ProductDTO,
  limit = 4
): Promise<ProductDTO[]> {
  if (!hasPostgresDatabase()) {
    const state = await getKvState();
    const others = state.products.filter((p) => p.published && p.id !== product.id);
    const matching = others.filter(
      (p) =>
        p.genderLine === product.genderLine ||
        p.fragranceFamily === product.fragranceFamily
    );
    const merged = [...matching, ...others.filter((o) => !matching.includes(o))];
    return merged.slice(0, limit);
  }

  try {
    const related = await prisma.product.findMany({
      where: {
        published: true,
        id: { not: product.id },
        OR: [
          { genderLine: product.genderLine },
          { fragranceFamily: product.fragranceFamily },
        ],
      },
      take: limit,
      orderBy: { isFeatured: "desc" },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { volumeMl: "asc" } },
        categories: { select: { id: true, name: true, slug: true } },
      },
    });

    if (related.length < limit) {
      const existingIds = new Set([product.id, ...related.map((r) => r.id)]);
      const more = await prisma.product.findMany({
        where: {
          published: true,
          id: { notIn: Array.from(existingIds) },
        },
        take: limit - related.length,
        orderBy: { isBestSeller: "desc" },
        include: {
          images: { orderBy: { sortOrder: "asc" } },
          variants: { orderBy: { volumeMl: "asc" } },
          categories: { select: { id: true, name: true, slug: true } },
        },
      });
      return [...related, ...more].map(mapProduct);
    }

    return related.map(mapProduct);
  } catch {
    const state = await getKvState();
    return state.products.filter((p) => p.published && p.id !== product.id).slice(0, limit);
  }
}
