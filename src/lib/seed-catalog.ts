import type {
  BannerDTO,
  CategorySummaryDTO,
  ProductDTO,
  SiteSettingsDTO,
  TrackingMilestone,
} from "./types";

export const DEFAULT_SITE_SETTINGS: SiteSettingsDTO = {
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
    "Born from a reverence for rare botanical absolutes and architectural minimalism, ZEXORA PERFUME composes extraits of remarkable depth and endurance. Each flacon is macerated in small numbered batches using wild-harvested Laotian oud, hand-pressed Calabrian bergamot, Grasse May rose, and aged Mysore sandalwood.\n\nWe believe true luxury whispers before it commands. Every ZEXORA creation is sculpted to evolve seamlessly on skin—revealing crisp luminous top notes, an evocative textured heart, and an unforgettable obsidian-warm sillage that lingers long after you have left the room.",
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
    "ZEXORA PERFUME, luxury perfume Pakistan, oud perfume PKR, signature scent, extrait de parfum Lahore Karachi Islamabad",
  ogImageUrl: "/images/hero-obsidian-gold.jpg",
};

export const INITIAL_CATEGORIES: CategorySummaryDTO[] = [
  {
    id: "cat-men",
    name: "The Men's Collection",
    slug: "men",
    subtitle: "Commanding Woods & Smoked Resins",
    description:
      "Architectural compositions built around aged agarwood, black pepper, Atlas cedar, and vetiver.",
    imageUrl: "/images/collection-men.jpg",
    isFeatured: true,
    displayOrder: 1,
    published: true,
  },
  {
    id: "cat-women",
    name: "The Women's Collection",
    slug: "women",
    subtitle: "Luminous Florals & Silk Musks",
    description:
      "Radiant bouquets of Damask rose, orange blossom absolute, white iris, and champagne amber.",
    imageUrl: "/images/collection-women.jpg",
    isFeatured: true,
    displayOrder: 2,
    published: true,
  },
  {
    id: "cat-exclusive",
    name: "Exclusive Luxury",
    slug: "exclusive-luxury",
    subtitle: "Private Reserve Extraits",
    description:
      "Our highest concentration extraits de parfum macerated for six months in dark obsidian glass.",
    imageUrl: "/images/ambre-souverain.jpg",
    isFeatured: true,
    displayOrder: 3,
    published: true,
  },
  {
    id: "cat-signature",
    name: "Signature Fragrances",
    slug: "signature-fragrances",
    subtitle: "Icons of the Maison",
    description:
      "Timeless olfactory pillars that define the unmistakable ZEXORA aesthetic.",
    imageUrl: "/images/velvet-santal.jpg",
    isFeatured: true,
    displayOrder: 4,
    published: true,
  },
  {
    id: "cat-best",
    name: "Best Sellers",
    slug: "best-sellers",
    subtitle: "Most Coveted Creations",
    description:
      "Beloved across Pakistan for magnetic projection and 14-hour longevity.",
    imageUrl: "/images/noir-oud-imperial.jpg",
    isFeatured: true,
    displayOrder: 5,
    published: true,
  },
  {
    id: "cat-new",
    name: "New Arrivals",
    slug: "new-arrivals",
    subtitle: "2026 Atelier Editions",
    description:
      "The newest compositions unveiled straight from our fragrance laboratory.",
    imageUrl: "/images/fleur-dor.jpg",
    isFeatured: true,
    displayOrder: 6,
    published: true,
  },
  {
    id: "cat-gift",
    name: "Gift Collection",
    slug: "gift-collection",
    subtitle: "Bespoke Presentation Coffrets",
    description:
      "Hand-wrapped obsidian and champagne-gold gift boxes crafted for unforgettable milestones.",
    imageUrl: "/images/collection-gift.jpg",
    isFeatured: true,
    displayOrder: 7,
    published: true,
  },
];

export const INITIAL_BANNERS: BannerDTO[] = [
  {
    id: "banner-hero",
    title: "THE ART OF AN UNFORGETTABLE SCENT.",
    subtitle:
      "Discover exceptional fragrances that define your personality, elevate your presence, and leave a lasting impression.",
    badge: "HAUTE PARFUMERIE • LAHORE & GRASSE",
    ctaText: "EXPLORE COLLECTION",
    ctaLink: "/shop",
    secondaryCtaText: "DISCOVER ZEXORA",
    secondaryCtaLink: "/about",
    imageUrl: "/images/hero-obsidian-gold.jpg",
    placement: "HERO",
    active: true,
    sortOrder: 1,
  },
  {
    id: "banner-promo",
    title: "PRIVATE RESERVE GIFT COFFRETS",
    subtitle:
      "Presented in signature obsidian rigid boxes lined with champagne satin and complimentary hand-calligraphed gift cards.",
    badge: "LIMITED ATELIER PACKAGING",
    ctaText: "EXPLORE GIFT SETS",
    ctaLink: "/collections/gift-collection",
    secondaryCtaText: null,
    secondaryCtaLink: null,
    imageUrl: "/images/collection-gift.jpg",
    placement: "PROMO",
    active: true,
    sortOrder: 2,
  },
];

const nowIso = new Date().toISOString();

export const INITIAL_PRODUCTS: ProductDTO[] = [
  {
    id: "prod-noir-oud",
    name: "Noir Oud Impérial",
    slug: "noir-oud-imperial",
    subtitle: "Smoked Agarwood, Saffron & Obsidian Leather",
    description:
      "An opulent study in shadow and radiance. Wild-harvested Laotian oud meets warm saffron threads and dark suede, leaving an unforgettable nocturnal trail.",
    editorialStory:
      "Composed for evening presence, Noir Oud Impérial opens with crystalline bergamot and crushed black cardamom before plunging into a heart of smoked Turkish rose and dark resinous oud. Aged for 180 days in French oak vats, it wears like bespoke velvet evening attire.",
    fragranceFamily: "Woody Oud Oriental",
    concentration: "Extrait de Parfum (32%)",
    genderLine: "MEN",
    topNotes: ["Black Cardamom", "Calabrian Bergamot", "Red Saffron"],
    heartNotes: ["Laotian Oud", "Smoked Turkish Rose", "Incense Tears"],
    baseNotes: ["Obsidian Leather", "Ambergris", "Aged Patchouli"],
    price: 28500,
    originalPrice: 32000,
    discountPercent: 11,
    stock: 42,
    sku: "ZEX-NOI-100",
    rating: 5.0,
    reviewCount: 2,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isExclusive: true,
    published: true,
    seoTitle: "Noir Oud Impérial Extrait de Parfum | ZEXORA PERFUME",
    seoDescription:
      "Shop Noir Oud Impérial in Pakistan by ZEXORA — an opulent woody oud extrait de parfum with saffron, smoked rose, and obsidian leather.",
    images: [
      { id: "img-noi-1", url: "/images/noir-oud-imperial.jpg", alt: "Noir Oud Impérial luxury bottle on black marble", sortOrder: 0, isPrimary: true },
      { id: "img-noi-2", url: "/images/brand-story-atelier.jpg", alt: "Noir Oud Impérial atelier craft", sortOrder: 1, isPrimary: false },
    ],
    variants: [
      { id: "var-noi-50", sizeLabel: "50 ml", volumeMl: 50, price: 21500, originalPrice: 24000, stock: 16, sku: "ZEX-NOI-050" },
      { id: "var-noi-100", sizeLabel: "100 ml", volumeMl: 100, price: 28500, originalPrice: 32000, stock: 18, sku: "ZEX-NOI-100" },
      { id: "var-noi-200", sizeLabel: "200 ml", volumeMl: 200, price: 43000, originalPrice: 48000, stock: 8, sku: "ZEX-NOI-200" },
    ],
    categories: [
      { id: "cat-men", name: "The Men's Collection", slug: "men" },
      { id: "cat-exclusive", name: "Exclusive Luxury", slug: "exclusive-luxury" },
      { id: "cat-best", name: "Best Sellers", slug: "best-sellers" },
      { id: "cat-signature", name: "Signature Fragrances", slug: "signature-fragrances" },
    ],
    reviews: [
      {
        id: "rev-noi-1",
        productId: "prod-noir-oud",
        authorName: "Hamza Tariq",
        rating: 5,
        title: "Unrivaled longevity and refinement",
        comment: "Two sprays last easily through a formal evening in Lahore and still linger on my coat the next day. The oud is silky, never harsh.",
        verified: true,
        approved: true,
        createdAt: nowIso,
      },
      {
        id: "rev-noi-2",
        productId: "prod-noir-oud",
        authorName: "Saad Al-Mansoor",
        rating: 5,
        title: "Pure mastery in smoked saffron",
        comment: "The transition from spiced cardamom into dark amber leather feels effortlessly expensive. My new signature evening scent.",
        verified: true,
        approved: true,
        createdAt: nowIso,
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: "prod-velvet-santal",
    name: "Velvet Santal",
    slug: "velvet-santal",
    subtitle: "Creamy Mysore Sandalwood, Iris & Warm Amber",
    description:
      "Sun-warmed travertine and silk in liquid form. Rare aged sandalwood wraps around powdery Florentine iris and golden benzoin.",
    editorialStory:
      "Velvet Santal captures the serene warmth of sunlit Roman limestone. Its milky wood accord fuses seamlessly with skin chemistry to create an intimate, luminous aura.",
    fragranceFamily: "Woody Musk",
    concentration: "Extrait de Parfum (28%)",
    genderLine: "WOMEN",
    topNotes: ["White Violet", "Guatemalan Cardamom", "Pink Pepper"],
    heartNotes: ["Florentine Iris", "Papyrus Wood", "Cashmere Accord"],
    baseNotes: ["Mysore Sandalwood", "Golden Benzoin", "White Musk"],
    price: 24000,
    originalPrice: null,
    discountPercent: 0,
    stock: 54,
    sku: "ZEX-VLS-100",
    rating: 5.0,
    reviewCount: 2,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isExclusive: false,
    published: true,
    seoTitle: "Velvet Santal Women's Extrait | ZEXORA PERFUME",
    seoDescription: "Discover Velvet Santal by ZEXORA — creamy Mysore sandalwood, iris butter, and warm amber musk.",
    images: [
      { id: "img-vls-1", url: "/images/velvet-santal.jpg", alt: "Velvet Santal crystal flacon on travertine plinth", sortOrder: 0, isPrimary: true },
      { id: "img-vls-2", url: "/images/collection-women.jpg", alt: "Velvet Santal warm studio aesthetic", sortOrder: 1, isPrimary: false },
    ],
    variants: [
      { id: "var-vls-50", sizeLabel: "50 ml", volumeMl: 50, price: 18500, originalPrice: null, stock: 22, sku: "ZEX-VLS-050" },
      { id: "var-vls-100", sizeLabel: "100 ml", volumeMl: 100, price: 24000, originalPrice: null, stock: 24, sku: "ZEX-VLS-100" },
      { id: "var-vls-200", sizeLabel: "200 ml", volumeMl: 200, price: 36500, originalPrice: null, stock: 8, sku: "ZEX-VLS-200" },
    ],
    categories: [
      { id: "cat-women", name: "The Women's Collection", slug: "women" },
      { id: "cat-signature", name: "Signature Fragrances", slug: "signature-fragrances" },
      { id: "cat-best", name: "Best Sellers", slug: "best-sellers" },
    ],
    reviews: [
      {
        id: "rev-vls-1",
        productId: "prod-velvet-santal",
        authorName: "Ayesha Qureshi",
        rating: 5,
        title: "Effortless elegance",
        comment: "Never cloying or sharp. It radiates like warm sunlit skin and draws compliments everywhere in Islamabad.",
        verified: true,
        approved: true,
        createdAt: nowIso,
      },
      {
        id: "rev-vls-2",
        productId: "prod-velvet-santal",
        authorName: "Zainab Malik",
        rating: 5,
        title: "My daily signature",
        comment: "Sandalwood and iris balanced to perfection. The heavy crystal bottle feels extraordinary on the dresser.",
        verified: true,
        approved: true,
        createdAt: nowIso,
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: "prod-rose-lumiere",
    name: "Rose de Lumière",
    slug: "rose-de-lumiere",
    subtitle: "Centifolia Rose, Champagne Pear & Silk Musk",
    description:
      "A radiant halo of dewy Grasse May rose suspended over white peony, crushed pink peppercorn, and spun cashmere musk.",
    editorialStory:
      "Harvested at dawn in the hills of Grasse before the sun warms the petals, Rose de Lumière reimagines floral perfumery with crisp architectural poise—luminous, airy, and endlessly seductive.",
    fragranceFamily: "Luminous Floral Musk",
    concentration: "Eau de Parfum Intense (24%)",
    genderLine: "WOMEN",
    topNotes: ["Champagne Pear", "Sicilian Mandarin", "Pink Pepper"],
    heartNotes: ["Grasse Centifolia Rose", "White Peony", "Magnolia"],
    baseNotes: ["Silk White Musk", "Cedarwood", "Golden Ambroxan"],
    price: 25500,
    originalPrice: 28500,
    discountPercent: 11,
    stock: 38,
    sku: "ZEX-RDL-100",
    rating: 5.0,
    reviewCount: 1,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isExclusive: false,
    published: true,
    seoTitle: "Rose de Lumière Eau de Parfum | ZEXORA PERFUME",
    seoDescription: "Shop Rose de Lumière by ZEXORA — luminous Grasse May rose, champagne pear, and silk white musk.",
    images: [
      { id: "img-rdl-1", url: "/images/rose-de-lumiere.jpg", alt: "Rose de Lumière faceted champagne crystal bottle", sortOrder: 0, isPrimary: true },
      { id: "img-rdl-2", url: "/images/collection-women.jpg", alt: "Rose de Lumière floral silk editorial", sortOrder: 1, isPrimary: false },
    ],
    variants: [
      { id: "var-rdl-30", sizeLabel: "30 ml", volumeMl: 30, price: 14500, originalPrice: 16500, stock: 12, sku: "ZEX-RDL-030" },
      { id: "var-rdl-50", sizeLabel: "50 ml", volumeMl: 50, price: 19500, originalPrice: 22000, stock: 14, sku: "ZEX-RDL-050" },
      { id: "var-rdl-100", sizeLabel: "100 ml", volumeMl: 100, price: 25500, originalPrice: 28500, stock: 12, sku: "ZEX-RDL-100" },
    ],
    categories: [
      { id: "cat-women", name: "The Women's Collection", slug: "women" },
      { id: "cat-signature", name: "Signature Fragrances", slug: "signature-fragrances" },
      { id: "cat-best", name: "Best Sellers", slug: "best-sellers" },
    ],
    reviews: [
      {
        id: "rev-rdl-1",
        productId: "prod-rose-lumiere",
        authorName: "Mahira Khanum",
        rating: 5,
        title: "Modern, glowing rose perfection",
        comment: "Most roses feel dated; this feels like sunlight glistening on crystal. Absolutely intoxicating.",
        verified: true,
        approved: true,
        createdAt: nowIso,
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: "prod-ambre-souverain",
    name: "Ambre Souverain",
    slug: "ambre-souverain",
    subtitle: "Royal Ambergris, Spanish Labdanum & Aged Bourbon Vanilla",
    description:
      "Our Private Reserve masterpiece. Molten golden amber infused with dark roasted tonka bean, smoky myrrh, and velvety Madagascar vanilla.",
    editorialStory:
      "Bottled in cognac-toned crystal with an octagonal brushed champagne-gold crown, Ambre Souverain pays homage to ancient royal resin perfumery—rich, hypnotic, and radiating quiet sovereign power.",
    fragranceFamily: "Resinous Amber Oriental",
    concentration: "Extrait de Parfum (35%)",
    genderLine: "MEN",
    topNotes: ["Bitter Orange Zest", "Cinnamon Bark", "Nutmeg"],
    heartNotes: ["Spanish Labdanum", "Somali Myrrh", "Opoponax"],
    baseNotes: ["Royal Ambergris", "Madagascar Vanilla", "Roasted Tonka"],
    price: 34000,
    originalPrice: null,
    discountPercent: 0,
    stock: 21,
    sku: "ZEX-AMS-100",
    rating: 5.0,
    reviewCount: 1,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: false,
    isExclusive: true,
    published: true,
    seoTitle: "Ambre Souverain Private Reserve Extrait | ZEXORA PERFUME",
    seoDescription: "Ambre Souverain by ZEXORA — 35% Extrait de Parfum blending royal ambergris, labdanum, and Madagascar vanilla.",
    images: [
      { id: "img-ams-1", url: "/images/ambre-souverain.jpg", alt: "Ambre Souverain cognac crystal bottle", sortOrder: 0, isPrimary: true },
      { id: "img-ams-2", url: "/images/brand-story-atelier.jpg", alt: "Ambre Souverain raw resin ingredients in atelier", sortOrder: 1, isPrimary: false },
    ],
    variants: [
      { id: "var-ams-50", sizeLabel: "50 ml", volumeMl: 50, price: 25500, originalPrice: null, stock: 10, sku: "ZEX-AMS-050" },
      { id: "var-ams-100", sizeLabel: "100 ml", volumeMl: 100, price: 34000, originalPrice: null, stock: 11, sku: "ZEX-AMS-100" },
    ],
    categories: [
      { id: "cat-men", name: "The Men's Collection", slug: "men" },
      { id: "cat-exclusive", name: "Exclusive Luxury", slug: "exclusive-luxury" },
      { id: "cat-signature", name: "Signature Fragrances", slug: "signature-fragrances" },
    ],
    reviews: [
      {
        id: "rev-ams-1",
        productId: "prod-ambre-souverain",
        authorName: "Bilal Siddiqui",
        rating: 5,
        title: "Liquid gold",
        comment: "Warm, resinous, and impossibly smooth. The dry-down with dark vanilla and labdanum is transcendent.",
        verified: true,
        approved: true,
        createdAt: nowIso,
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: "prod-cedre-absolu",
    name: "Cèdre Absolu",
    slug: "cedre-absolu",
    subtitle: "Atlas Cedarwood, Crushed Juniper & Haitian Vetiver",
    description:
      "Crisp tailoring distilled into glass. Dry smoked cedarwood sharpened with cold juniper berry, grapefruit rind, and mineral oakmoss.",
    editorialStory:
      "Inspired by twilight across the High Atlas cedar forests, Cèdre Absolu is sharp, clean, and quietly magnetic—designed for the modern gentleman who favors precision over excess.",
    fragranceFamily: "Woody Aromatic",
    concentration: "Eau de Parfum Intense (25%)",
    genderLine: "MEN",
    topNotes: ["Crushed Juniper", "White Grapefruit", "Black Pepper"],
    heartNotes: ["Atlas Cedarwood", "Clary Sage", "Violet Leaf"],
    baseNotes: ["Haitian Vetiver", "Mineral Oakmoss", "Iso E Super"],
    price: 21500,
    originalPrice: null,
    discountPercent: 0,
    stock: 46,
    sku: "ZEX-CDA-100",
    rating: 5.0,
    reviewCount: 1,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    isExclusive: false,
    published: true,
    seoTitle: "Cèdre Absolu Men's Eau de Parfum | ZEXORA PERFUME",
    seoDescription: "Cèdre Absolu by ZEXORA — crisp Atlas cedarwood, crushed juniper berry, and Haitian vetiver.",
    images: [
      { id: "img-cda-1", url: "/images/cedre-absolu.jpg", alt: "Cèdre Absolu smoked glass bottle on dark slate", sortOrder: 0, isPrimary: true },
      { id: "img-cda-2", url: "/images/collection-men.jpg", alt: "Cèdre Absolu dark wood and bergamot editorial", sortOrder: 1, isPrimary: false },
    ],
    variants: [
      { id: "var-cda-50", sizeLabel: "50 ml", volumeMl: 50, price: 16500, originalPrice: null, stock: 20, sku: "ZEX-CDA-050" },
      { id: "var-cda-100", sizeLabel: "100 ml", volumeMl: 100, price: 21500, originalPrice: null, stock: 26, sku: "ZEX-CDA-100" },
    ],
    categories: [
      { id: "cat-men", name: "The Men's Collection", slug: "men" },
      { id: "cat-new", name: "New Arrivals", slug: "new-arrivals" },
      { id: "cat-signature", name: "Signature Fragrances", slug: "signature-fragrances" },
    ],
    reviews: [
      {
        id: "rev-cda-1",
        productId: "prod-cedre-absolu",
        authorName: "Usman Raza",
        rating: 5,
        title: "Crisp boardroom to midnight perfection",
        comment: "Clean, woody, and remarkably distinctive compared to typical store scents.",
        verified: true,
        approved: true,
        createdAt: nowIso,
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: "prod-fleur-dor",
    name: "Fleur d'Or",
    slug: "fleur-dor",
    subtitle: "Tunisian Orange Blossom, Jasmine Sambac & Warm Honey",
    description:
      "Golden sunbeams captured in crystal. Radiant neroli petals drenched in wildflower honey, tuberose, and creamy almond milk.",
    editorialStory:
      "Fleur d'Or celebrates luminous femininity—a warm golden nectar where sunlit white petals meet velvet sandalwood and whipped vanilla orchid.",
    fragranceFamily: "Solar White Floral",
    concentration: "Eau de Parfum Intense (26%)",
    genderLine: "WOMEN",
    topNotes: ["Bitter Neroli", "White Peach", "Italian Bergamot"],
    heartNotes: ["Orange Blossom", "Jasmine Sambac", "Ylang-Ylang"],
    baseNotes: ["Wildflower Honey", "Australian Sandalwood", "Vanilla Orchid"],
    price: 23000,
    originalPrice: null,
    discountPercent: 0,
    stock: 34,
    sku: "ZEX-FLO-100",
    rating: 5.0,
    reviewCount: 1,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    isExclusive: false,
    published: true,
    seoTitle: "Fleur d'Or Solar Floral Parfum | ZEXORA PERFUME",
    seoDescription: "Shop Fleur d'Or by ZEXORA — Tunisian orange blossom, jasmine sambac, and warm honeyed sandalwood.",
    images: [
      { id: "img-flo-1", url: "/images/fleur-dor.jpg", alt: "Fleur d'Or rounded crystal flacon on cream travertine", sortOrder: 0, isPrimary: true },
      { id: "img-flo-2", url: "/images/collection-women.jpg", alt: "Fleur d'Or white botanical composition", sortOrder: 1, isPrimary: false },
    ],
    variants: [
      { id: "var-flo-50", sizeLabel: "50 ml", volumeMl: 50, price: 17500, originalPrice: null, stock: 16, sku: "ZEX-FLO-050" },
      { id: "var-flo-100", sizeLabel: "100 ml", volumeMl: 100, price: 23000, originalPrice: null, stock: 18, sku: "ZEX-FLO-100" },
    ],
    categories: [
      { id: "cat-women", name: "The Women's Collection", slug: "women" },
      { id: "cat-new", name: "New Arrivals", slug: "new-arrivals" },
    ],
    reviews: [
      {
        id: "rev-flo-1",
        productId: "prod-fleur-dor",
        authorName: "Hira Farooq",
        rating: 5,
        title: "Pure golden sunlight in a bottle",
        comment: "The orange blossom and honey note is rich yet airy. I receive compliments everywhere I go.",
        verified: true,
        approved: true,
        createdAt: nowIso,
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: "prod-eclat-nuit",
    name: "Éclat d'Oud Nuit",
    slug: "eclat-doud-nuit",
    subtitle: "Midnight Incense, Black Pepper & Smoked Birch",
    description:
      "An assertive evening elixir pairing cracked Madagascar black pepper and smoky birch tar with deep resinous oud and dark cacao.",
    editorialStory:
      "Created for moments when silence speaks loudest, Éclat d'Oud Nuit wraps bitter dark cacao and Omani frankincense around an uncompromising core of aged oud.",
    fragranceFamily: "Smoky Spicy Oud",
    concentration: "Extrait de Parfum (30%)",
    genderLine: "MEN",
    topNotes: ["Madagascar Pepper", "Bergamot Peel", "Elemi Resin"],
    heartNotes: ["Omani Frankincense", "Dark Cacao", "Geranium"],
    baseNotes: ["Smoked Birch", "Aged Agarwood", "Guaiac Wood"],
    price: 31000,
    originalPrice: 35000,
    discountPercent: 11,
    stock: 19,
    sku: "ZEX-EON-100",
    rating: 5.0,
    reviewCount: 1,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    isExclusive: true,
    published: true,
    seoTitle: "Éclat d'Oud Nuit Extrait | ZEXORA PERFUME",
    seoDescription: "Discover Éclat d'Oud Nuit by ZEXORA — smoky frankincense, black pepper, and aged agarwood.",
    images: [
      { id: "img-eon-1", url: "/images/collection-men.jpg", alt: "Éclat d'Oud Nuit flacon with raw oud and peppercorn", sortOrder: 0, isPrimary: true },
      { id: "img-eon-2", url: "/images/noir-oud-imperial.jpg", alt: "Éclat d'Oud Nuit bottle silhouette", sortOrder: 1, isPrimary: false },
    ],
    variants: [
      { id: "var-eon-50", sizeLabel: "50 ml", volumeMl: 50, price: 23500, originalPrice: 26500, stock: 9, sku: "ZEX-EON-050" },
      { id: "var-eon-100", sizeLabel: "100 ml", volumeMl: 100, price: 31000, originalPrice: 35000, stock: 10, sku: "ZEX-EON-100" },
    ],
    categories: [
      { id: "cat-men", name: "The Men's Collection", slug: "men" },
      { id: "cat-exclusive", name: "Exclusive Luxury", slug: "exclusive-luxury" },
      { id: "cat-new", name: "New Arrivals", slug: "new-arrivals" },
    ],
    reviews: [
      {
        id: "rev-eon-1",
        productId: "prod-eclat-nuit",
        authorName: "Omer Jehangir",
        rating: 5,
        title: "Architectural and darkly compelling",
        comment: "Smoky incense with dark cacao gives it a signature nobody else in the room is wearing.",
        verified: true,
        approved: true,
        createdAt: nowIso,
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    id: "prod-coffret-royal",
    name: "Le Coffret Royal",
    slug: "le-coffret-royal",
    subtitle: "Collector's Private Reserve Duo Gift Box",
    description:
      "Two full-sized signature extraits presented inside our hand-finished obsidian lacquer keepsake chest lined in champagne satin.",
    editorialStory:
      "Designed for gifting at the highest level of ceremony. Pair Velvet Santal and Ambre Souverain—or customize your duo inside a rigid gold-embossed coffret complete with silk ribbon and wax-sealed atelier note.",
    fragranceFamily: "Curated Collector Coffret",
    concentration: "Extrait de Parfum Duo",
    genderLine: "GIFT",
    topNotes: ["Saffron", "Champagne Pear", "Cardamom"],
    heartNotes: ["Centifolia Rose", "Florentine Iris", "Labdanum"],
    baseNotes: ["Mysore Sandalwood", "Laotian Oud", "Royal Ambergris"],
    price: 39000,
    originalPrice: 44000,
    discountPercent: 11,
    stock: 15,
    sku: "ZEX-COF-DUO",
    rating: 5.0,
    reviewCount: 1,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isExclusive: true,
    published: true,
    seoTitle: "Le Coffret Royal Luxury Gift Set | ZEXORA PERFUME",
    seoDescription: "Gift Le Coffret Royal by ZEXORA — two collector extraits nestled in a satin-lined obsidian presentation chest.",
    images: [
      { id: "img-cof-1", url: "/images/collection-gift.jpg", alt: "Le Coffret Royal luxury presentation gift box", sortOrder: 0, isPrimary: true },
      { id: "img-cof-2", url: "/images/brand-story-atelier.jpg", alt: "ZEXORA Atelier Fragrance Craft", sortOrder: 1, isPrimary: false },
    ],
    variants: [
      { id: "var-cof-100", sizeLabel: "2 × 50 ml Duo", volumeMl: 100, price: 39000, originalPrice: 44000, stock: 10, sku: "ZEX-COF-100" },
      { id: "var-cof-200", sizeLabel: "2 × 100 ml Grand", volumeMl: 200, price: 54000, originalPrice: 61000, stock: 5, sku: "ZEX-COF-200" },
    ],
    categories: [
      { id: "cat-gift", name: "Gift Collection", slug: "gift-collection" },
      { id: "cat-exclusive", name: "Exclusive Luxury", slug: "exclusive-luxury" },
      { id: "cat-best", name: "Best Sellers", slug: "best-sellers" },
    ],
    reviews: [
      {
        id: "rev-cof-1",
        productId: "prod-coffret-royal",
        authorName: "Mehwish Hayat",
        rating: 5,
        title: "The most unforgettable gift presentation",
        comment: "The rigid black box and champagne ribbon made our wedding gifting feel truly royal.",
        verified: true,
        approved: true,
        createdAt: nowIso,
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  },
];

export interface SeedCoupon {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
  createdAt: string;
}

export const INITIAL_COUPONS: SeedCoupon[] = [
  {
    id: "coup-zexora15",
    code: "ZEXORA15",
    description: "15% privilege on orders above PKR 15,000",
    discountType: "PERCENTAGE",
    discountValue: 15,
    minOrderAmount: 15000,
    maxUses: 500,
    usedCount: 18,
    expiresAt: null,
    active: true,
    createdAt: nowIso,
  },
  {
    id: "coup-sig5000",
    code: "SIGNATURE5000",
    description: "PKR 5,000 courtesy credit on orders above PKR 25,000",
    discountType: "FIXED",
    discountValue: 5000,
    minOrderAmount: 25000,
    maxUses: 200,
    usedCount: 7,
    expiresAt: null,
    active: true,
    createdAt: nowIso,
  },
  {
    id: "coup-welcome10",
    code: "WELCOME10",
    description: "10% welcome invitation on your first scent",
    discountType: "PERCENTAGE",
    discountValue: 10,
    minOrderAmount: 0,
    maxUses: null,
    usedCount: 34,
    expiresAt: null,
    active: true,
    createdAt: nowIso,
  },
];

export interface SeedOrderRecord {
  id: string;
  orderNumber: string;
  trackingCode: string;
  customerId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string | null;
  shippingPostalCode: string;
  shippingCountry: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  totalAmount: number;
  couponCode: string | null;
  status: "PENDING" | "CONFIRMED" | "PREPARING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  paymentMethod: "CASH_ON_DELIVERY" | "CARD_ONLINE" | "BANK_TRANSFER";
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  notes: string | null;
  trackingHistory: TrackingMilestone[];
  createdAt: string;
  items: Array<{
    id: string;
    productId: string | null;
    productName: string;
    productImage: string | null;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}

export const INITIAL_ORDERS: SeedOrderRecord[] = [
  {
    id: "ord-1044",
    orderNumber: "ZX-2026-1044",
    trackingCode: "ZEX-TRK-90144",
    customerId: "cust-mehwish",
    customerName: "Mehwish Hayat",
    customerEmail: "mehwish@example.pk",
    customerPhone: "+92 333 2219402",
    shippingAddress: "42 Khayaban-e-Ittehad, DHA Phase 6",
    shippingCity: "Karachi",
    shippingState: "Sindh",
    shippingPostalCode: "75500",
    shippingCountry: "Pakistan",
    subtotal: 39000,
    discountAmount: 5000,
    shippingCost: 0,
    taxAmount: 0,
    totalAmount: 34000,
    couponCode: "SIGNATURE5000",
    status: "SHIPPED",
    paymentMethod: "CARD_ONLINE",
    paymentStatus: "PAID",
    notes: null,
    trackingHistory: [
      { status: "PENDING", label: "Order Received", note: "Your order has been registered with the ZEXORA Pakistan Atelier.", timestamp: new Date(Date.now() - 3 * 86400_000).toISOString() },
      { status: "CONFIRMED", label: "Atelier Confirmed", note: "Hand-inspected and scheduled for bespoke wrapping.", timestamp: new Date(Date.now() - 2.8 * 86400_000).toISOString() },
      { status: "SHIPPED", label: "Dispatched via Priority Courier", note: "Temperature-controlled priority parcel in transit.", timestamp: new Date(Date.now() - 1 * 86400_000).toISOString() },
    ],
    createdAt: new Date(Date.now() - 3 * 86400_000).toISOString(),
    items: [
      {
        id: "oi-1044",
        productId: "prod-coffret-royal",
        productName: "Le Coffret Royal",
        productImage: "/images/collection-gift.jpg",
        variantLabel: "2 × 50 ml Duo",
        quantity: 1,
        unitPrice: 39000,
        totalPrice: 39000,
      },
    ],
  },
  {
    id: "ord-1043",
    orderNumber: "ZX-2026-1043",
    trackingCode: "ZEX-TRK-90143",
    customerId: "cust-ayesha",
    customerName: "Ayesha Qureshi",
    customerEmail: "ayesha@example.pk",
    customerPhone: "+92 321 5550912",
    shippingAddress: "Street 14, Sector F-7/2",
    shippingCity: "Islamabad",
    shippingState: "ICT",
    shippingPostalCode: "44000",
    shippingCountry: "Pakistan",
    subtotal: 49500,
    discountAmount: 0,
    shippingCost: 0,
    taxAmount: 0,
    totalAmount: 49500,
    couponCode: null,
    status: "DELIVERED",
    paymentMethod: "CASH_ON_DELIVERY",
    paymentStatus: "PAID",
    notes: null,
    trackingHistory: [
      { status: "PENDING", label: "Order Received", note: "Your order has been registered with the ZEXORA Pakistan Atelier.", timestamp: new Date(Date.now() - 8 * 86400_000).toISOString() },
      { status: "DELIVERED", label: "Delivered", note: "Signed and delivered to recipient address.", timestamp: new Date(Date.now() - 5 * 86400_000).toISOString() },
    ],
    createdAt: new Date(Date.now() - 8 * 86400_000).toISOString(),
    items: [
      {
        id: "oi-1043-1",
        productId: "prod-velvet-santal",
        productName: "Velvet Santal",
        productImage: "/images/velvet-santal.jpg",
        variantLabel: "100 ml",
        quantity: 1,
        unitPrice: 24000,
        totalPrice: 24000,
      },
      {
        id: "oi-1043-2",
        productId: "prod-rose-lumiere",
        productName: "Rose de Lumière",
        productImage: "/images/rose-de-lumiere.jpg",
        variantLabel: "100 ml",
        quantity: 1,
        unitPrice: 25500,
        totalPrice: 25500,
      },
    ],
  },
];
