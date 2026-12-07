export interface ProductImageDTO {
  id: string;
  url: string;
  alt: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariantDTO {
  id: string;
  sizeLabel: string;
  volumeMl: number;
  price: number;
  originalPrice: number | null;
  stock: number;
  sku: string;
}

export interface CategorySummaryDTO {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  imageUrl: string | null;
  isFeatured: boolean;
  displayOrder: number;
  published: boolean;
  _count?: { products: number };
}

export interface ReviewDTO {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  approved: boolean;
  createdAt: string;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string;
  editorialStory: string | null;
  fragranceFamily: string;
  concentration: string;
  genderLine: "MEN" | "WOMEN" | "GIFT";
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  price: number;
  originalPrice: number | null;
  discountPercent: number;
  stock: number;
  sku: string;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isExclusive: boolean;
  published: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  images: ProductImageDTO[];
  variants: ProductVariantDTO[];
  categories: Pick<CategorySummaryDTO, "id" | "name" | "slug">[];
  reviews?: ReviewDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface BannerDTO {
  id: string;
  title: string;
  subtitle: string | null;
  badge: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  secondaryCtaText: string | null;
  secondaryCtaLink: string | null;
  imageUrl: string;
  placement: "HERO" | "COLLECTION" | "PROMO";
  active: boolean;
  sortOrder: number;
}

export interface SiteSettingsDTO {
  id: string;
  brandName: string;
  tagline: string;
  creativeCredit: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  storyHeadline: string;
  storySubheadline: string;
  storyBody: string;
  storyImageUrl: string;
  atelierLocation: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  boutiqueHours: string;
  instagramUrl: string;
  whatsappNumber: string;
  currencySymbol: string;
  currencyCode: string;
  freeShippingThreshold: number;
  standardShippingRate: number;
  taxRatePercent: number;
  codEnabled: boolean;
  onlineCardEnabled: boolean;
  bankTransferEnabled: boolean;
  bankInstructions: string;
  storageProvider: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  ogImageUrl: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  variantId?: string;
  sizeLabel: string;
  price: number;
  originalPrice?: number | null;
  quantity: number;
  maxStock: number;
}

export interface TrackingMilestone {
  status: string;
  label: string;
  note: string;
  timestamp: string;
}
