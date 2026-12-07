import React from "react";
import { getCollections, getProducts } from "@/lib/store-queries";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ add?: string }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts({ includeUnpublished: true, sort: "newest" }),
    getCollections(true),
  ]);

  return (
    <AdminProductsClient
      initialProducts={products}
      categories={categories}
      openAddInitially={params.add === "1"}
    />
  );
}
