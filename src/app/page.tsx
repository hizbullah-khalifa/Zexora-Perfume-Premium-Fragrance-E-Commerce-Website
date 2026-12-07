import React from "react";
import {
  getActiveBanners,
  getCollections,
  getProducts,
  getSiteSettings,
} from "@/lib/store-queries";
import { StoreShell } from "@/components/store/StoreShell";
import { HomeExperience } from "@/components/store/HomeExperience";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, categories, products, banners] = await Promise.all([
    getSiteSettings(),
    getCollections(),
    getProducts({ sort: "featured" }),
    getActiveBanners(),
  ]);

  return (
    <StoreShell darkHero>
      <HomeExperience
        settings={settings}
        categories={categories}
        products={products}
        banners={banners}
      />
    </StoreShell>
  );
}
