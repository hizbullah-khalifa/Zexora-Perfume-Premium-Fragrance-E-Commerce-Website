"use client";

import React, { useState } from "react";
import { Check, Cloud, Globe, Lock, Store } from "lucide-react";
import type { SiteSettingsDTO } from "@/lib/types";

export function AdminSettingsClient({
  initialSettings,
  cloudinaryActive,
}: {
  initialSettings: SiteSettingsDTO;
  cloudinaryActive: boolean;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.26em] text-[#A68648] font-semibold">
            Maison Configuration
          </span>
          <h1 className="font-luxury text-3xl sm:text-4xl text-[#101010] mt-1">
            Contact, Store, Payments & SEO
          </h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3.5 bg-[#101010] hover:bg-[#C8A96B] text-white hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold transition-colors self-start"
        >
          {saving ? "Saving..." : "Save All Settings"}
        </button>
      </div>

      {saved && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <Check className="w-4 h-4" /> Store, Contact, Payment, and SEO settings saved and synced live.
        </div>
      )}

      {/* 1. Contact Details */}
      <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#E8DFD2] pb-3">
          <Store className="w-5 h-5 text-[#C8A96B]" />
          <h2 className="font-luxury text-2xl">Boutique & Contact Details</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Brand Name
            </label>
            <input
              type="text"
              value={settings.brandName}
              onChange={(e) =>
                setSettings({ ...settings, brandName: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Creative Credit
            </label>
            <input
              type="text"
              value={settings.creativeCredit}
              onChange={(e) =>
                setSettings({ ...settings, creativeCredit: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Concierge Email
            </label>
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(e) =>
                setSettings({ ...settings, contactEmail: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Telephone
            </label>
            <input
              type="text"
              value={settings.contactPhone}
              onChange={(e) =>
                setSettings({ ...settings, contactPhone: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Flagship Address
            </label>
            <input
              type="text"
              value={settings.contactAddress}
              onChange={(e) =>
                setSettings({ ...settings, contactAddress: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Boutique Hours
            </label>
            <input
              type="text"
              value={settings.boutiqueHours}
              onChange={(e) =>
                setSettings({ ...settings, boutiqueHours: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
        </div>
      </div>

      {/* 2. Store & Payment Methods */}
      <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2 border-b border-[#E8DFD2] pb-3">
          <Lock className="w-5 h-5 text-[#C8A96B]" />
          <h2 className="font-luxury text-2xl">
            Store Currency, Shipping & Payment Gateways
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Currency Symbol
            </label>
            <input
              type="text"
              value={settings.currencySymbol}
              onChange={(e) =>
                setSettings({ ...settings, currencySymbol: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Free Shipping Above
            </label>
            <input
              type="number"
              value={settings.freeShippingThreshold}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  freeShippingThreshold: Number(e.target.value),
                })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Courier Fee
            </label>
            <input
              type="number"
              value={settings.standardShippingRate}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  standardShippingRate: Number(e.target.value),
                })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Tax Rate (%)
            </label>
            <input
              type="number"
              step="0.1"
              value={settings.taxRatePercent}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  taxRatePercent: Number(e.target.value),
                })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={settings.codEnabled}
              onChange={(e) =>
                setSettings({ ...settings, codEnabled: e.target.checked })
              }
            />
            <span>Cash on Delivery (COD)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={settings.onlineCardEnabled}
              onChange={(e) =>
                setSettings({ ...settings, onlineCardEnabled: e.target.checked })
              }
            />
            <span>Online Credit / Debit Cards</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={settings.bankTransferEnabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  bankTransferEnabled: e.target.checked,
                })
              }
            />
            <span>Atelier Bank Transfer</span>
          </label>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
            Bank Transfer Instructions
          </label>
          <input
            type="text"
            value={settings.bankInstructions}
            onChange={(e) =>
              setSettings({ ...settings, bankInstructions: e.target.value })
            }
            className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
          />
        </div>
      </div>

      {/* 3. Cloud Image Storage & SEO */}
      <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-[#E8DFD2] pb-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#C8A96B]" />
            <h2 className="font-luxury text-2xl">SEO & Cloud Media</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F8F5EF] border border-[#E8DFD2] text-xs font-semibold">
            <Cloud className="w-3.5 h-3.5 text-[#C8A96B]" />
            {cloudinaryActive
              ? "Cloudinary Cloud Connected"
              : "Local Persistent Media Driver (Set CLOUDINARY_* in .env for Cloud)"}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Default SEO Meta Title
            </label>
            <input
              type="text"
              value={settings.seoTitle}
              onChange={(e) =>
                setSettings({ ...settings, seoTitle: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Default SEO Description
            </label>
            <textarea
              rows={2}
              value={settings.seoDescription}
              onChange={(e) =>
                setSettings({ ...settings, seoDescription: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              SEO Keywords (comma-separated)
            </label>
            <input
              type="text"
              value={settings.seoKeywords}
              onChange={(e) =>
                setSettings({ ...settings, seoKeywords: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
