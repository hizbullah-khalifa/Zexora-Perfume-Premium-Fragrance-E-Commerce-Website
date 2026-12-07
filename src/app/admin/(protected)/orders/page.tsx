import React from "react";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState } from "@/lib/kv-store";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ selected?: string }>;
}) {
  const params = await searchParams;

  const serialized = hasPostgresDatabase()
    ? (
        await prisma.order.findMany({
          orderBy: { createdAt: "desc" },
          include: { items: true },
        })
      ).map((o) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
      }))
    : (await getKvState()).orders;

  return (
    <AdminOrdersClient
      initialOrders={serialized}
      initialSelectedId={params.selected}
    />
  );
}
