import React from "react";
import { getSiteSettings } from "@/lib/store-queries";
import { isCloudinaryConfigured } from "@/lib/storage";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return (
    <AdminSettingsClient
      initialSettings={settings}
      cloudinaryActive={isCloudinaryConfigured()}
    />
  );
}
