import { prisma } from "./prisma";
import type {
  BannerDTO,
  CategorySummaryDTO,
  ProductDTO,
  SiteSettingsDTO,
} from "./types";
import { GenderLine, Prisma } from "@prisma/client";

const DEFAULT_SETTINGS: SiteSettingsDTO = {
  id: "default",
  brandName: "ZEXORA PERFUME",
  tagline: "Discover Your Signature Scent.",
  creativeCredit: "Website crafted by Hizbullah Khalifa.",
  heroHeadline: "THE ART OF AN UNFORGETTABLE SCENT.",
  heroSubheadline:
    "Discover exceptional fragrances that define your personality, elevate your presence, and leave a lasting impression.",
  heroImageUrl: "/images/hero-obsidian-gold.jpg",
  storyHeadline: "MORE THAN A FRAGRANCE. IT'S YOUR IDENTITY.",
  storySubheadline: "THE MAISON ZEXORA",
  storyBody:
    "Born from a reverence for rare botanical absolutes and architectural minimalism, ZEXORA PERFUME composes extraits of remarkable depth and endurance.",
  storyImageUrl: "/images/brand-story-atelier.jpg",
  atelierLocation: "Grasse & Lahore Atelier",
  contactEmail: "concierge@zexora.pk",
  contactPhone: "+92 300 5550194",
  contactAddress: "MM Alam Road, Gulberg III, Lahore, Pakistan",
  boutiqueHours: "Mon – Sat: 11:00 AM – 10:00 PM | Sun: 2:00 PM – 9:00 PM",
  instagramUrl: "https://instagram.com/zexoraperfume",
  whatsappNumber: "+923005550194",
  currencySymbol: "PKR ",
  currencyCode: "PKR",
  freeShippingThreshold: 15000,
  standardShippingRate: 500,
  taxRatePercent: 0,
  codEnabled: true,
  onlineCardEnabled: true,
  bankTransferEnabled: true,
  bankInstructions:
    "ZEXORA Maison Pakistan — Meezan Bank IBAN PK00MEZN0002810104559812. Reference your Order Number.",
  storageProvider: "LOCAL",
  seoTitle: "ZEXORA PERFUME Pakistan | Discover Your Signature Scent",
  seoDescription:
    "Haute parfumerie crafted with rare oud, aged sandalwood, and French absolutes. Explore ZEXORA luxury fragrances for Men and Women across Pakistan.",
  seoKeywords:
    "ZEXORA PERFUME, luxury fragrance, niche parfum, oud perfume, signature scent",
  ogImageUrl: "/images/hero-obsidian-gold.jpg",
};

export async function getSiteSettings(): Promise<SiteSettingsDTO> {
  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });
    if (!settings) return DEFAULT_SETTINGS;
    return settings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getCollections(includeUnpublished = false): Promise<CategorySummaryDTO[]> {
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
}

export async function getActiveBanners(): Promise<BannerDTO[]> {
  return prisma.banner.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });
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

export async function getProducts(
  options: ProductQueryOptions = {}
): Promise<ProductDTO[]> {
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
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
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
}

export async function getRelatedProducts(
  product: ProductDTO,
  limit = 4
): Promise<ProductDTO[]> {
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
}
