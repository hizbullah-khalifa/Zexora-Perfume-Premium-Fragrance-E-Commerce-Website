import React from "react";
import { getCollections } from "@/lib/store-queries";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getCollections(true);
  return <AdminCategoriesClient initialCategories={categories} />;
}
