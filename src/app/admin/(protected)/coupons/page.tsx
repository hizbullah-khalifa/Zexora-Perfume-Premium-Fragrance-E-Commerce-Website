import React from "react";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState } from "@/lib/kv-store";
import { AdminCouponsClient } from "@/components/admin/AdminCouponsClient";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = hasPostgresDatabase()
    ? await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } })
    : (await getKvState()).coupons;
  return <AdminCouponsClient initialCoupons={coupons} />;
}
