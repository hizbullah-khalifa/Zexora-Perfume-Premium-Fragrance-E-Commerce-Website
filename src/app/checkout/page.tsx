import React from "react";
import type { Metadata } from "next";
import { StoreShell } from "@/components/store/StoreShell";
import { CheckoutClient } from "@/components/store/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description: "Complete your ZEXORA PERFUME fragrance acquisition.",
};

export default function CheckoutPage() {
  return (
    <StoreShell>
      <CheckoutClient />
    </StoreShell>
  );
}
