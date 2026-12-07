import React from "react";
import { prisma } from "@/lib/prisma";
import { AdminCustomersClient } from "@/components/admin/AdminCustomersClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const [customers, reviews, messages] = await Promise.all([
    prisma.customer.findMany({ orderBy: { totalSpent: "desc" } }),
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      include: { product: { select: { name: true, slug: true } } },
    }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <AdminCustomersClient
      initialCustomers={customers.map((c) => ({
        ...c,
        createdAt: c.createdAt.toISOString(),
      }))}
      initialReviews={reviews.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      }))}
      initialMessages={messages.map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      }))}
    />
  );
}
