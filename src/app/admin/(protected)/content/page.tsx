import React from "react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/store-queries";
import { AdminContentClient } from "@/components/admin/AdminContentClient";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const [settings, banners] = await Promise.all([
    getSiteSettings(),
    prisma.banner.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <AdminContentClient initialSettings={settings} initialBanners={banners} />
  );
}
