import React from "react";
import { prisma } from "@/lib/prisma";
import { AdminCouponsClient } from "@/components/admin/AdminCouponsClient";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
  });
  return <AdminCouponsClient initialCoupons={coupons} />;
}
