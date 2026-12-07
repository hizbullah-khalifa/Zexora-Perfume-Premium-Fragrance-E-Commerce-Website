import React from "react";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState } from "@/lib/kv-store";
import { getSiteSettings } from "@/lib/store-queries";
import { AdminContentClient } from "@/components/admin/AdminContentClient";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const settings = await getSiteSettings();
  const banners = hasPostgresDatabase()
    ? await prisma.banner.findMany({ orderBy: { sortOrder: "asc" } })
    : (await getKvState()).banners;

  return (
    <AdminContentClient initialSettings={settings} initialBanners={banners} />
  );
}
