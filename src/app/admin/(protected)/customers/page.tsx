import React from "react";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState } from "@/lib/kv-store";
import { AdminCustomersClient } from "@/components/admin/AdminCustomersClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  if (!hasPostgresDatabase()) {
    const state = await getKvState();
    const reviews = state.products.flatMap((p) =>
      (p.reviews || []).map((r) => ({
        ...r,
        product: { name: p.name, slug: p.slug },
      }))
    );
    return (
      <AdminCustomersClient
        initialCustomers={state.customers}
        initialReviews={reviews}
        initialMessages={state.messages}
      />
    );
  }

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
