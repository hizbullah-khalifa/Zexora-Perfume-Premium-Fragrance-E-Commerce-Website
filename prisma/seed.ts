import { PrismaClient, GenderLine, OrderStatus, PaymentMethod, PaymentStatus, DiscountType, BannerPlacement } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ZEXORA PERFUME Pakistan (PKR) luxury database...");

  // 1. Admin Account
  const adminPasswordHash = await bcrypt.hash("ZexoraAdmin2026!", 12);
  await prisma.user.upsert({
    where: { email: "admin@zexora.com" },
    update: {
      name: "Hizbullah Khalifa",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
    create: {
      email: "admin@zexora.com",
      name: "Hizbullah Khalifa",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  // 2. Site Settings (PKR + Pakistan Localized)
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {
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
      storageProvider: process.env.CLOUDINARY_CLOUD_NAME ? "CLOUDINARY" : "LOCAL",
      seoTitle: "ZEXORA PERFUME Pakistan | Discover Your Signature Scent",
      seoDescription:
        "Haute parfumerie crafted with rare oud, aged sandalwood, and French absolutes. Explore ZEXORA luxury fragrances for Men and Women across Pakistan.",
      seoKeywords:
        "ZEXORA PERFUME, luxury perfume Pakistan, oud perfume PKR, signature scent, extrait de parfum Lahore Karachi Islamabad",
      ogImageUrl: "/images/hero-obsidian-gold.jpg",
    },
    create: {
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
      storageProvider: process.env.CLOUDINARY_CLOUD_NAME ? "CLOUDINARY" : "LOCAL",
      seoTitle: "ZEXORA PERFUME Pakistan | Discover Your Signature Scent",
      seoDescription:
        "Haute parfumerie crafted with rare oud, aged sandalwood, and French absolutes. Explore ZEXORA luxury fragrances for Men and Women across Pakistan.",
      seoKeywords:
        "ZEXORA PERFUME, luxury perfume Pakistan, oud perfume PKR, signature scent, extrait de parfum Lahore Karachi Islamabad",
      ogImageUrl: "/images/hero-obsidian-gold.jpg",
    },
  });

  // 3. Categories / Collections (Zero Unisex)
  await prisma.category.deleteMany({ where: { slug: "unisex" } });

  const categoryDefinitions = [
    {
      name: "The Men's Collection",
      slug: "men",
      subtitle: "Commanding Woods & Smoked Resins",
      description: "Architectural compositions built around aged agarwood, black pepper, Atlas cedar, and vetiver.",
      imageUrl: "/images/collection-men.jpg",
      isFeatured: true,
      displayOrder: 1,
    },
    {
      name: "The Women's Collection",
      slug: "women",
      subtitle: "Luminous Florals & Silk Musks",
      description: "Radiant bouquets of Damask rose, orange blossom absolute, white iris, and champagne amber.",
      imageUrl: "/images/collection-women.jpg",
      isFeatured: true,
      displayOrder: 2,
    },
    {
      name: "Exclusive Luxury",
      slug: "exclusive-luxury",
      subtitle: "Private Reserve Extraits",
      description: "Our highest concentration extraits de parfum macerated for six months in dark obsidian glass.",
      imageUrl: "/images/ambre-souverain.jpg",
      isFeatured: true,
      displayOrder: 3,
    },
    {
      name: "Signature Fragrances",
      slug: "signature-fragrances",
      subtitle: "Icons of the Maison",
      description: "Timeless olfactory pillars that define the unmistakable ZEXORA aesthetic.",
      imageUrl: "/images/velvet-santal.jpg",
      isFeatured: true,
      displayOrder: 4,
    },
    {
      name: "Best Sellers",
      slug: "best-sellers",
      subtitle: "Most Coveted Creations",
      description: "Beloved across Pakistan for magnetic projection and 14-hour longevity.",
      imageUrl: "/images/noir-oud-imperial.jpg",
      isFeatured: true,
      displayOrder: 5,
    },
    {
      name: "New Arrivals",
      slug: "new-arrivals",
      subtitle: "2026 Atelier Editions",
      description: "The newest compositions unveiled straight from our fragrance laboratory.",
      imageUrl: "/images/fleur-dor.jpg",
      isFeatured: true,
      displayOrder: 6,
    },
    {
      name: "Gift Collection",
      slug: "gift-collection",
      subtitle: "Bespoke Presentation Coffrets",
      description: "Hand-wrapped obsidian and champagne-gold gift boxes crafted for unforgettable milestones.",
      imageUrl: "/images/collection-gift.jpg",
      isFeatured: true,
      displayOrder: 7,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoryDefinitions) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }

  // 4. Banners
  await prisma.banner.deleteMany();
  await prisma.banner.createMany({
    data: [
      {
        title: "THE ART OF AN UNFORGETTABLE SCENT.",
        subtitle:
          "Discover exceptional fragrances that define your personality, elevate your presence, and leave a lasting impression.",
        badge: "HAUTE PARFUMERIE • LAHORE & GRASSE",
        ctaText: "EXPLORE COLLECTION",
        ctaLink: "/shop",
        secondaryCtaText: "DISCOVER ZEXORA",
        secondaryCtaLink: "/about",
        imageUrl: "/images/hero-obsidian-gold.jpg",
        placement: BannerPlacement.HERO,
        active: true,
        sortOrder: 1,
      },
      {
        title: "PRIVATE RESERVE GIFT COFFRETS",
        subtitle:
          "Presented in signature obsidian rigid boxes lined with champagne satin and complimentary hand-calligraphed gift cards.",
        badge: "LIMITED ATELIER PACKAGING",
        ctaText: "EXPLORE GIFT SETS",
        ctaLink: "/collections/gift-collection",
        imageUrl: "/images/collection-gift.jpg",
        placement: BannerPlacement.PROMO,
        active: true,
        sortOrder: 2,
      },
    ],
  });

  // 5. Products (PKR Pricing, No Unisex)
  const productsData = [
    {
      name: "Noir Oud Impérial",
      slug: "noir-oud-imperial",
      subtitle: "Smoked Agarwood, Saffron & Obsidian Leather",
      description:
        "An opulent study in shadow and radiance. Wild-harvested Laotian oud meets warm saffron threads and dark suede, leaving an unforgettable nocturnal trail.",
      editorialStory:
        "Composed for evening presence, Noir Oud Impérial opens with crystalline bergamot and crushed black cardamom before plunging into a heart of smoked Turkish rose and dark resinous oud. Aged for 180 days in French oak vats, it wears like bespoke velvet evening attire.",
      fragranceFamily: "Woody Oud Oriental",
      concentration: "Extrait de Parfum (32%)",
      genderLine: GenderLine.MEN,
      topNotes: ["Black Cardamom", "Calabrian Bergamot", "Red Saffron"],
      heartNotes: ["Laotian Oud", "Smoked Turkish Rose", "Incense Tears"],
      baseNotes: ["Obsidian Leather", "Ambergris", "Aged Patchouli"],
      price: 28500,
      originalPrice: 32000,
      discountPercent: 11,
      stock: 42,
      sku: "ZEX-NOI-100",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isExclusive: true,
      seoTitle: "Noir Oud Impérial Extrait de Parfum | ZEXORA PERFUME",
      seoDescription:
        "Shop Noir Oud Impérial in Pakistan by ZEXORA — an opulent woody oud extrait de parfum with saffron, smoked rose, and obsidian leather.",
      categorySlugs: ["men", "exclusive-luxury", "best-sellers", "signature-fragrances"],
      images: [
        { url: "/images/noir-oud-imperial.jpg", alt: "Noir Oud Impérial luxury bottle on black marble", isPrimary: true, sortOrder: 0 },
        { url: "/images/brand-story-atelier.jpg", alt: "Noir Oud Impérial atelier craft", isPrimary: false, sortOrder: 1 },
      ],
      variants: [
        { sizeLabel: "50 ml", volumeMl: 50, price: 21500, originalPrice: 24000, stock: 16, sku: "ZEX-NOI-050" },
        { sizeLabel: "100 ml", volumeMl: 100, price: 28500, originalPrice: 32000, stock: 18, sku: "ZEX-NOI-100" },
        { sizeLabel: "200 ml", volumeMl: 200, price: 43000, originalPrice: 48000, stock: 8, sku: "ZEX-NOI-200" },
      ],
      reviews: [
        {
          authorName: "Hamza Tariq",
          authorEmail: "hamza@example.pk",
          rating: 5,
          title: "Unrivaled longevity and refinement",
          comment: "Two sprays last easily through a formal evening in Lahore and still linger on my sherwani coat the next day. The oud is silky, never harsh.",
        },
        {
          authorName: "Saad Al-Mansoor",
          authorEmail: "saad@example.pk",
          rating: 5,
          title: "Pure mastery in smoked saffron",
          comment: "The transition from spiced cardamom into dark amber leather feels effortlessly expensive. My new signature evening scent.",
        },
      ],
    },
    {
      name: "Velvet Santal",
      slug: "velvet-santal",
      subtitle: "Creamy Mysore Sandalwood, Iris & Warm Amber",
      description:
        "Sun-warmed travertine and silk in liquid form. Rare aged sandalwood wraps around powdery Florentine iris and golden benzoin.",
      editorialStory:
        "Velvet Santal captures the serene warmth of sunlit Roman limestone. Its milky wood accord fuses seamlessly with skin chemistry to create an intimate, luminous aura.",
      fragranceFamily: "Woody Musk",
      concentration: "Extrait de Parfum (28%)",
      genderLine: GenderLine.WOMEN,
      topNotes: ["White Violet", "Guatemalan Cardamom", "Pink Pepper"],
      heartNotes: ["Florentine Iris", "Papyrus Wood", "Cashmere Accord"],
      baseNotes: ["Mysore Sandalwood", "Golden Benzoin", "White Musk"],
      price: 24000,
      originalPrice: null,
      discountPercent: 0,
      stock: 54,
      sku: "ZEX-VLS-100",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isExclusive: false,
      seoTitle: "Velvet Santal Women's Extrait | ZEXORA PERFUME",
      seoDescription: "Discover Velvet Santal by ZEXORA — creamy Mysore sandalwood, iris butter, and warm amber musk.",
      categorySlugs: ["women", "signature-fragrances", "best-sellers"],
      images: [
        { url: "/images/velvet-santal.jpg", alt: "Velvet Santal crystal flacon on travertine plinth", isPrimary: true, sortOrder: 0 },
        { url: "/images/collection-women.jpg", alt: "Velvet Santal warm studio aesthetic", isPrimary: false, sortOrder: 1 },
      ],
      variants: [
        { sizeLabel: "50 ml", volumeMl: 50, price: 18500, originalPrice: null, stock: 22, sku: "ZEX-VLS-050" },
        { sizeLabel: "100 ml", volumeMl: 100, price: 24000, originalPrice: null, stock: 24, sku: "ZEX-VLS-100" },
        { sizeLabel: "200 ml", volumeMl: 200, price: 36500, originalPrice: null, stock: 8, sku: "ZEX-VLS-200" },
      ],
      reviews: [
        {
          authorName: "Ayesha Qureshi",
          authorEmail: "ayesha@example.pk",
          rating: 5,
          title: "Effortless elegance",
          comment: "Never cloying or sharp. It radiates like warm sunlit skin and draws compliments everywhere in Islamabad.",
        },
        {
          authorName: "Zainab Malik",
          authorEmail: "zainab@example.pk",
          rating: 5,
          title: "My daily signature",
          comment: "Sandalwood and iris balanced to perfection. The heavy crystal bottle feels extraordinary on the dresser.",
        },
      ],
    },
    {
      name: "Rose de Lumière",
      slug: "rose-de-lumiere",
      subtitle: "Centifolia Rose, Champagne Pear & Silk Musk",
      description:
        "A radiant halo of dewy Grasse May rose suspended over white peony, crushed pink peppercorn, and spun cashmere musk.",
      editorialStory:
        "Harvested at dawn in the hills of Grasse before the sun warms the petals, Rose de Lumière reimagines floral perfumery with crisp architectural poise—luminous, airy, and endlessly seductive.",
      fragranceFamily: "Luminous Floral Musk",
      concentration: "Eau de Parfum Intense (24%)",
      genderLine: GenderLine.WOMEN,
      topNotes: ["Champagne Pear", "Sicilian Mandarin", "Pink Pepper"],
      heartNotes: ["Grasse Centifolia Rose", "White Peony", "Magnolia"],
      baseNotes: ["Silk White Musk", "Cedarwood", "Golden Ambroxan"],
      price: 25500,
      originalPrice: 28500,
      discountPercent: 11,
      stock: 38,
      sku: "ZEX-RDL-100",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isExclusive: false,
      seoTitle: "Rose de Lumière Eau de Parfum | ZEXORA PERFUME",
      seoDescription: "Shop Rose de Lumière by ZEXORA — luminous Grasse May rose, champagne pear, and silk white musk.",
      categorySlugs: ["women", "signature-fragrances", "best-sellers"],
      images: [
        { url: "/images/rose-de-lumiere.jpg", alt: "Rose de Lumière faceted champagne crystal bottle", isPrimary: true, sortOrder: 0 },
        { url: "/images/collection-women.jpg", alt: "Rose de Lumière floral silk editorial", isPrimary: false, sortOrder: 1 },
      ],
      variants: [
        { sizeLabel: "30 ml", volumeMl: 30, price: 14500, originalPrice: 16500, stock: 12, sku: "ZEX-RDL-030" },
        { sizeLabel: "50 ml", volumeMl: 50, price: 19500, originalPrice: 22000, stock: 14, sku: "ZEX-RDL-050" },
        { sizeLabel: "100 ml", volumeMl: 100, price: 25500, originalPrice: 28500, stock: 12, sku: "ZEX-RDL-100" },
      ],
      reviews: [
        {
          authorName: "Mahira Khanum",
          authorEmail: "mahira@example.pk",
          rating: 5,
          title: "Modern, glowing rose perfection",
          comment: "Most roses feel dated; this feels like sunlight glistening on crystal. Absolutely intoxicating.",
        },
        {
          authorName: "Sana Sheikh",
          authorEmail: "sana@example.pk",
          rating: 5,
          title: "A true jewel on my vanity",
          comment: "Both the faceted flacon and the scent itself are breathtaking. Lasts 10+ hours without overpowering.",
        },
      ],
    },
    {
      name: "Ambre Souverain",
      slug: "ambre-souverain",
      subtitle: "Royal Ambergris, Spanish Labdanum & Aged Bourbon Vanilla",
      description:
        "Our Private Reserve masterpiece. Molten golden amber infused with dark roasted tonka bean, smoky myrrh, and velvety Madagascar vanilla.",
      editorialStory:
        "Bottled in cognac-toned crystal with an octagonal brushed champagne-gold crown, Ambre Souverain pays homage to ancient royal resin perfumery—rich, hypnotic, and radiating quiet sovereign power.",
      fragranceFamily: "Resinous Amber Oriental",
      concentration: "Extrait de Parfum (35%)",
      genderLine: GenderLine.MEN,
      topNotes: ["Bitter Orange Zest", "Cinnamon Bark", "Nutmeg"],
      heartNotes: ["Spanish Labdanum", "Somali Myrrh", "Opoponax"],
      baseNotes: ["Royal Ambergris", "Madagascar Vanilla", "Roasted Tonka"],
      price: 34000,
      originalPrice: null,
      discountPercent: 0,
      stock: 21,
      sku: "ZEX-AMS-100",
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: false,
      isExclusive: true,
      seoTitle: "Ambre Souverain Private Reserve Extrait | ZEXORA PERFUME",
      seoDescription: "Ambre Souverain by ZEXORA — 35% Extrait de Parfum blending royal ambergris, labdanum, and Madagascar vanilla.",
      categorySlugs: ["men", "exclusive-luxury", "signature-fragrances"],
      images: [
        { url: "/images/ambre-souverain.jpg", alt: "Ambre Souverain cognac crystal bottle", isPrimary: true, sortOrder: 0 },
        { url: "/images/brand-story-atelier.jpg", alt: "Ambre Souverain raw resin ingredients in atelier", isPrimary: false, sortOrder: 1 },
      ],
      variants: [
        { sizeLabel: "50 ml", volumeMl: 50, price: 25500, originalPrice: null, stock: 10, sku: "ZEX-AMS-050" },
        { sizeLabel: "100 ml", volumeMl: 100, price: 34000, originalPrice: null, stock: 11, sku: "ZEX-AMS-100" },
      ],
      reviews: [
        {
          authorName: "Bilal Siddiqui",
          authorEmail: "bilal@example.pk",
          rating: 5,
          title: "Liquid gold",
          comment: "Warm, resinous, and impossibly smooth. The dry-down with dark vanilla and labdanum is transcendent.",
        },
      ],
    },
    {
      name: "Cèdre Absolu",
      slug: "cedre-absolu",
      subtitle: "Atlas Cedarwood, Crushed Juniper & Haitian Vetiver",
      description:
        "Crisp tailoring distilled into glass. Dry smoked cedarwood sharpened with cold juniper berry, grapefruit rind, and mineral oakmoss.",
      editorialStory:
        "Inspired by twilight across the High Atlas cedar forests, Cèdre Absolu is sharp, clean, and quietly magnetic—designed for the modern gentleman who favors precision over excess.",
      fragranceFamily: "Woody Aromatic",
      concentration: "Eau de Parfum Intense (25%)",
      genderLine: GenderLine.MEN,
      topNotes: ["Crushed Juniper", "White Grapefruit", "Black Pepper"],
      heartNotes: ["Atlas Cedarwood", "Clary Sage", "Violet Leaf"],
      baseNotes: ["Haitian Vetiver", "Mineral Oakmoss", "Iso E Super"],
      price: 21500,
      originalPrice: null,
      discountPercent: 0,
      stock: 46,
      sku: "ZEX-CDA-100",
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      isExclusive: false,
      seoTitle: "Cèdre Absolu Men's Eau de Parfum | ZEXORA PERFUME",
      seoDescription: "Cèdre Absolu by ZEXORA — crisp Atlas cedarwood, crushed juniper berry, and Haitian vetiver.",
      categorySlugs: ["men", "new-arrivals", "signature-fragrances"],
      images: [
        { url: "/images/cedre-absolu.jpg", alt: "Cèdre Absolu smoked glass bottle on dark slate", isPrimary: true, sortOrder: 0 },
        { url: "/images/collection-men.jpg", alt: "Cèdre Absolu dark wood and bergamot editorial", isPrimary: false, sortOrder: 1 },
      ],
      variants: [
        { sizeLabel: "50 ml", volumeMl: 50, price: 16500, originalPrice: null, stock: 20, sku: "ZEX-CDA-050" },
        { sizeLabel: "100 ml", volumeMl: 100, price: 21500, originalPrice: null, stock: 26, sku: "ZEX-CDA-100" },
      ],
      reviews: [
        {
          authorName: "Usman Raza",
          authorEmail: "usman@example.pk",
          rating: 5,
          title: "Crisp boardroom to midnight perfection",
          comment: "Clean, woody, and remarkably distinctive compared to typical store scents.",
        },
      ],
    },
    {
      name: "Fleur d'Or",
      slug: "fleur-dor",
      subtitle: "Tunisian Orange Blossom, Jasmine Sambac & Warm Honey",
      description:
        "Golden sunbeams captured in crystal. Radiant neroli petals drenched in wildflower honey, tuberose, and creamy almond milk.",
      editorialStory:
        "Fleur d'Or celebrates luminous femininity—a warm golden nectar where sunlit white petals meet velvet sandalwood and whipped vanilla orchid.",
      fragranceFamily: "Solar White Floral",
      concentration: "Eau de Parfum Intense (26%)",
      genderLine: GenderLine.WOMEN,
      topNotes: ["Bitter Neroli", "White Peach", "Italian Bergamot"],
      heartNotes: ["Orange Blossom", "Jasmine Sambac", "Ylang-Ylang"],
      baseNotes: ["Wildflower Honey", "Australian Sandalwood", "Vanilla Orchid"],
      price: 23000,
      originalPrice: null,
      discountPercent: 0,
      stock: 34,
      sku: "ZEX-FLO-100",
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      isExclusive: false,
      seoTitle: "Fleur d'Or Solar Floral Parfum | ZEXORA PERFUME",
      seoDescription: "Shop Fleur d'Or by ZEXORA — Tunisian orange blossom, jasmine sambac, and warm honeyed sandalwood.",
      categorySlugs: ["women", "new-arrivals"],
      images: [
        { url: "/images/fleur-dor.jpg", alt: "Fleur d'Or rounded crystal flacon on cream travertine", isPrimary: true, sortOrder: 0 },
        { url: "/images/collection-women.jpg", alt: "Fleur d'Or white botanical composition", isPrimary: false, sortOrder: 1 },
      ],
      variants: [
        { sizeLabel: "50 ml", volumeMl: 50, price: 17500, originalPrice: null, stock: 16, sku: "ZEX-FLO-050" },
        { sizeLabel: "100 ml", volumeMl: 100, price: 23000, originalPrice: null, stock: 18, sku: "ZEX-FLO-100" },
      ],
      reviews: [
        {
          authorName: "Hira Farooq",
          authorEmail: "hira@example.pk",
          rating: 5,
          title: "Pure golden sunlight in a bottle",
          comment: "The orange blossom and honey note is rich yet airy. I receive compliments everywhere I go.",
        },
      ],
    },
    {
      name: "Éclat d'Oud Nuit",
      slug: "eclat-doud-nuit",
      subtitle: "Midnight Incense, Black Pepper & Smoked Birch",
      description:
        "An assertive evening elixir pairing cracked Madagascar black pepper and smoky birch tar with deep resinous oud and dark cacao.",
      editorialStory:
        "Created for moments when silence speaks loudest, Éclat d'Oud Nuit wraps bitter dark cacao and Omani frankincense around an uncompromising core of aged oud.",
      fragranceFamily: "Smoky Spicy Oud",
      concentration: "Extrait de Parfum (30%)",
      genderLine: GenderLine.MEN,
      topNotes: ["Madagascar Pepper", "Bergamot Peel", "Elemi Resin"],
      heartNotes: ["Omani Frankincense", "Dark Cacao", "Geranium"],
      baseNotes: ["Smoked Birch", "Aged Agarwood", "Guaiac Wood"],
      price: 31000,
      originalPrice: 35000,
      discountPercent: 11,
      stock: 19,
      sku: "ZEX-EON-100",
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isExclusive: true,
      seoTitle: "Éclat d'Oud Nuit Extrait | ZEXORA PERFUME",
      seoDescription: "Discover Éclat d'Oud Nuit by ZEXORA — smoky frankincense, black pepper, and aged agarwood.",
      categorySlugs: ["men", "exclusive-luxury", "new-arrivals"],
      images: [
        { url: "/images/collection-men.jpg", alt: "Éclat d'Oud Nuit flacon with raw oud and peppercorn", isPrimary: true, sortOrder: 0 },
        { url: "/images/noir-oud-imperial.jpg", alt: "Éclat d'Oud Nuit bottle silhouette", isPrimary: false, sortOrder: 1 },
      ],
      variants: [
        { sizeLabel: "50 ml", volumeMl: 50, price: 23500, originalPrice: 26500, stock: 9, sku: "ZEX-EON-050" },
        { sizeLabel: "100 ml", volumeMl: 100, price: 31000, originalPrice: 35000, stock: 10, sku: "ZEX-EON-100" },
      ],
      reviews: [
        {
          authorName: "Omer Jehangir",
          authorEmail: "omer@example.pk",
          rating: 5,
          title: "Architectural and darkly compelling",
          comment: "Smoky incense with dark cacao gives it a signature nobody else in the room is wearing.",
        },
      ],
    },
    {
      name: "Le Coffret Royal",
      slug: "le-coffret-royal",
      subtitle: "Collector's Private Reserve Duo Gift Box",
      description:
        "Two full-sized signature extraits presented inside our hand-finished obsidian lacquer keepsake chest lined in champagne satin.",
      editorialStory:
        "Designed for gifting at the highest level of ceremony. Pair Velvet Santal and Ambre Souverain—or customize your duo inside a rigid gold-embossed coffret complete with silk ribbon and wax-sealed atelier note.",
      fragranceFamily: "Curated Collector Coffret",
      concentration: "Extrait de Parfum Duo",
      genderLine: GenderLine.GIFT,
      topNotes: ["Saffron", "Champagne Pear", "Cardamom"],
      heartNotes: ["Centifolia Rose", "Florentine Iris", "Labdanum"],
      baseNotes: ["Mysore Sandalwood", "Laotian Oud", "Royal Ambergris"],
      price: 39000,
      originalPrice: 44000,
      discountPercent: 11,
      stock: 15,
      sku: "ZEX-COF-DUO",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isExclusive: true,
      seoTitle: "Le Coffret Royal Luxury Gift Set | ZEXORA PERFUME",
      seoDescription: "Gift Le Coffret Royal by ZEXORA — two collector extraits nestled in a satin-lined obsidian presentation chest.",
      categorySlugs: ["gift-collection", "exclusive-luxury", "best-sellers"],
      images: [
        { url: "/images/collection-gift.jpg", alt: "Le Coffret Royal luxury presentation gift box", isPrimary: true, sortOrder: 0 },
        { url: "/images/brand-story-atelier.jpg", alt: "ZEXORA Atelier Fragrance Craft", isPrimary: false, sortOrder: 1 },
      ],
      variants: [
        { sizeLabel: "2 × 50 ml Duo", volumeMl: 100, price: 39000, originalPrice: 44000, stock: 10, sku: "ZEX-COF-100" },
        { sizeLabel: "2 × 100 ml Grand", volumeMl: 200, price: 54000, originalPrice: 61000, stock: 5, sku: "ZEX-COF-200" },
      ],
      reviews: [
        {
          authorName: "Mehwish Hayat",
          authorEmail: "mehwish@example.pk",
          rating: 5,
          title: "The most unforgettable gift presentation",
          comment: "The rigid black box and champagne ribbon made our wedding gifting feel truly royal.",
        },
      ],
    },
  ];

  // Clear existing products/orders/customers to cleanly reseed in PKR
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.review.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();

  const createdProducts = new Map<string, { id: string; name: string; image: string }>();

  for (const p of productsData) {
    const created = await prisma.product.create({
      data: {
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
        rating: 5.0,
        reviewCount: p.reviews.length,
        isFeatured: p.isFeatured,
        isBestSeller: p.isBestSeller,
        isNewArrival: p.isNewArrival,
        isExclusive: p.isExclusive,
        published: true,
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
        categories: {
          connect: p.categorySlugs
            .map((s) => categoryMap.get(s))
            .filter((id): id is string => Boolean(id))
            .map((id) => ({ id })),
        },
        images: { create: p.images },
        variants: { create: p.variants },
        reviews: { create: p.reviews },
      },
      include: { images: true },
    });
    createdProducts.set(p.slug, {
      id: created.id,
      name: created.name,
      image: created.images[0]?.url ?? "/images/noir-oud-imperial.jpg",
    });
  }

  // 6. Coupons (PKR)
  await prisma.coupon.deleteMany();
  await prisma.coupon.createMany({
    data: [
      {
        code: "ZEXORA15",
        description: "15% privilege on orders above PKR 15,000",
        discountType: DiscountType.PERCENTAGE,
        discountValue: 15,
        minOrderAmount: 15000,
        maxUses: 500,
        usedCount: 18,
        active: true,
      },
      {
        code: "SIGNATURE5000",
        description: "PKR 5,000 courtesy credit on orders above PKR 25,000",
        discountType: DiscountType.FIXED,
        discountValue: 5000,
        minOrderAmount: 25000,
        maxUses: 200,
        usedCount: 7,
        active: true,
      },
      {
        code: "WELCOME10",
        description: "10% welcome invitation on your first scent",
        discountType: DiscountType.PERCENTAGE,
        discountValue: 10,
        minOrderAmount: 0,
        maxUses: null,
        usedCount: 34,
        active: true,
      },
    ],
  });

  // 7. Pakistan Customers & Orders (PKR)
  const noir = createdProducts.get("noir-oud-imperial");
  const velvet = createdProducts.get("velvet-santal");
  const rose = createdProducts.get("rose-de-lumiere");
  const ambre = createdProducts.get("ambre-souverain");
  const coffret = createdProducts.get("le-coffret-royal");

  const sampleOrders = [
    {
      orderNumber: "ZX-2026-1042",
      trackingCode: "ZEX-TRK-90142",
      customerName: "Hamza Tariq",
      customerEmail: "hamza@example.pk",
      customerPhone: "+92 300 4128891",
      shippingAddress: "House 24, Block K, Gulberg III",
      shippingCity: "Lahore",
      shippingState: "Punjab",
      shippingPostalCode: "54660",
      shippingCountry: "Pakistan",
      status: OrderStatus.DELIVERED,
      paymentMethod: PaymentMethod.CARD_ONLINE,
      paymentStatus: PaymentStatus.PAID,
      couponCode: "ZEXORA15",
      discountAmount: 4275,
      shippingCost: 0,
      subtotal: 28500,
      totalAmount: 24225,
      daysAgo: 12,
      items: noir
        ? [{ productId: noir.id, productName: noir.name, productImage: noir.image, variantLabel: "100 ml", quantity: 1, unitPrice: 28500, totalPrice: 28500 }]
        : [],
    },
    {
      orderNumber: "ZX-2026-1043",
      trackingCode: "ZEX-TRK-90143",
      customerName: "Ayesha Qureshi",
      customerEmail: "ayesha@example.pk",
      customerPhone: "+92 321 5550912",
      shippingAddress: "Street 14, Sector F-7/2",
      shippingCity: "Islamabad",
      shippingState: "ICT",
      shippingPostalCode: "44000",
      shippingCountry: "Pakistan",
      status: OrderStatus.DELIVERED,
      paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
      paymentStatus: PaymentStatus.PAID,
      couponCode: null,
      discountAmount: 0,
      shippingCost: 0,
      subtotal: 49500,
      totalAmount: 49500,
      daysAgo: 8,
      items: [
        ...(velvet ? [{ productId: velvet.id, productName: velvet.name, productImage: velvet.image, variantLabel: "100 ml", quantity: 1, unitPrice: 24000, totalPrice: 24000 }] : []),
        ...(rose ? [{ productId: rose.id, productName: rose.name, productImage: rose.image, variantLabel: "100 ml", quantity: 1, unitPrice: 25500, totalPrice: 25500 }] : []),
      ],
    },
    {
      orderNumber: "ZX-2026-1044",
      trackingCode: "ZEX-TRK-90144",
      customerName: "Mehwish Hayat",
      customerEmail: "mehwish@example.pk",
      customerPhone: "+92 333 2219402",
      shippingAddress: "42 Khayaban-e-Ittehad, DHA Phase 6",
      shippingCity: "Karachi",
      shippingState: "Sindh",
      shippingPostalCode: "75500",
      shippingCountry: "Pakistan",
      status: OrderStatus.SHIPPED,
      paymentMethod: PaymentMethod.CARD_ONLINE,
      paymentStatus: PaymentStatus.PAID,
      couponCode: "SIGNATURE5000",
      discountAmount: 5000,
      shippingCost: 0,
      subtotal: 39000,
      totalAmount: 34000,
      daysAgo: 3,
      items: coffret
        ? [{ productId: coffret.id, productName: coffret.name, productImage: coffret.image, variantLabel: "2 × 50 ml Duo", quantity: 1, unitPrice: 39000, totalPrice: 39000 }]
        : [],
    },
    {
      orderNumber: "ZX-2026-1045",
      trackingCode: "ZEX-TRK-90145",
      customerName: "Bilal Siddiqui",
      customerEmail: "bilal@example.pk",
      customerPhone: "+92 345 8810342",
      shippingAddress: "18 Canal Bank Road, Shadman",
      shippingCity: "Lahore",
      shippingState: "Punjab",
      shippingPostalCode: "54000",
      shippingCountry: "Pakistan",
      status: OrderStatus.CONFIRMED,
      paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
      paymentStatus: PaymentStatus.PENDING,
      couponCode: null,
      discountAmount: 0,
      shippingCost: 0,
      subtotal: 34000,
      totalAmount: 34000,
      daysAgo: 1,
      items: ambre
        ? [{ productId: ambre.id, productName: ambre.name, productImage: ambre.image, variantLabel: "100 ml", quantity: 1, unitPrice: 34000, totalPrice: 34000 }]
        : [],
    },
    {
      orderNumber: "ZX-2026-1046",
      trackingCode: "ZEX-TRK-90146",
      customerName: "Sana Sheikh",
      customerEmail: "sana@example.pk",
      customerPhone: "+92 301 7742190",
      shippingAddress: "Plot 9, Bath Island, Clifton",
      shippingCity: "Karachi",
      shippingState: "Sindh",
      shippingPostalCode: "75600",
      shippingCountry: "Pakistan",
      status: OrderStatus.PENDING,
      paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
      paymentStatus: PaymentStatus.PENDING,
      couponCode: null,
      discountAmount: 0,
      shippingCost: 0,
      subtotal: 25500,
      totalAmount: 25500,
      daysAgo: 0,
      items: rose
        ? [{ productId: rose.id, productName: rose.name, productImage: rose.image, variantLabel: "100 ml", quantity: 1, unitPrice: 25500, totalPrice: 25500 }]
        : [],
    },
  ];

  for (const o of sampleOrders) {
    const createdAt = new Date(Date.now() - o.daysAgo * 24 * 60 * 60 * 1000);
    const customer = await prisma.customer.upsert({
      where: { email: o.customerEmail },
      update: {
        totalSpent: { increment: o.totalAmount },
        ordersCount: { increment: 1 },
      },
      create: {
        fullName: o.customerName,
        email: o.customerEmail,
        phone: o.customerPhone,
        addressLine1: o.shippingAddress,
        city: o.shippingCity,
        state: o.shippingState,
        postalCode: o.shippingPostalCode,
        country: o.shippingCountry,
        totalSpent: o.totalAmount,
        ordersCount: 1,
      },
    });

    const history = [
      { status: "PENDING", label: "Order Received", note: "Your order has been registered with the ZEXORA Pakistan Atelier.", timestamp: createdAt.toISOString() },
    ];
    if (o.status !== OrderStatus.PENDING) {
      history.push({ status: "CONFIRMED", label: "Atelier Confirmed", note: "Hand-inspected and scheduled for bespoke wrapping.", timestamp: new Date(createdAt.getTime() + 3600_000 * 3).toISOString() });
    }
    if (o.status === OrderStatus.SHIPPED || o.status === OrderStatus.DELIVERED) {
      history.push({ status: "SHIPPED", label: "Dispatched via Priority Courier", note: "Temperature-controlled priority parcel in transit.", timestamp: new Date(createdAt.getTime() + 3600_000 * 24).toISOString() });
    }
    if (o.status === OrderStatus.DELIVERED) {
      history.push({ status: "DELIVERED", label: "Delivered", note: "Signed and delivered to recipient address.", timestamp: new Date(createdAt.getTime() + 3600_000 * 72).toISOString() });
    }

    const order = await prisma.order.create({
      data: {
        orderNumber: o.orderNumber,
        trackingCode: o.trackingCode,
        customerId: customer.id,
        customerName: o.customerName,
        customerEmail: o.customerEmail,
        customerPhone: o.customerPhone,
        shippingAddress: o.shippingAddress,
        shippingCity: o.shippingCity,
        shippingState: o.shippingState,
        shippingPostalCode: o.shippingPostalCode,
        shippingCountry: o.shippingCountry,
        subtotal: o.subtotal,
        discountAmount: o.discountAmount,
        shippingCost: o.shippingCost,
        taxAmount: 0,
        totalAmount: o.totalAmount,
        couponCode: o.couponCode,
        status: o.status,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        trackingHistory: history,
        createdAt,
        items: { create: o.items },
      },
    });

    await prisma.payment.create({
      data: {
        orderId: order.id,
        provider: o.paymentMethod === PaymentMethod.CARD_ONLINE ? "ONLINE_GATEWAY" : "COD",
        transactionRef: `TXN-${o.orderNumber.replace("ZX-", "")}`,
        amount: o.totalAmount,
        currency: "PKR",
        status: o.paymentStatus,
        createdAt,
      },
    });
  }

  console.log("ZEXORA PERFUME Pakistan (PKR) seed completed cleanly.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
