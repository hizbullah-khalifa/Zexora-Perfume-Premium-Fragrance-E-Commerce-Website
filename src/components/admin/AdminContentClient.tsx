"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, Plus, Trash2, Upload } from "lucide-react";
import type { BannerDTO, SiteSettingsDTO } from "@/lib/types";

export function AdminContentClient({
  initialSettings,
  initialBanners,
}: {
  initialSettings: SiteSettingsDTO;
  initialBanners: BannerDTO[];
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [banners, setBanners] = useState(initialBanners);
  const [savingStory, setSavingStory] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // New banner form
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerSubtitle, setBannerSubtitle] = useState("");
  const [bannerPlacement, setBannerPlacement] = useState<"HERO" | "COLLECTION" | "PROMO">("PROMO");
  const [bannerCtaText, setBannerCtaText] = useState("EXPLORE COLLECTION");
  const [bannerCtaLink, setBannerCtaLink] = useState("/shop");
  const [bannerImage, setBannerImage] = useState("/images/collection-gift.jpg");
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "story" | "hero" | "banner"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        if (target === "story") {
          setSettings((s) => ({ ...s, storyImageUrl: data.url }));
        } else if (target === "hero") {
          setSettings((s) => ({ ...s, heroImageUrl: data.url }));
        } else {
          setBannerImage(data.url);
        }
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStory(true);
    setSavedNotice(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroHeadline: settings.heroHeadline,
          heroSubheadline: settings.heroSubheadline,
          heroImageUrl: settings.heroImageUrl,
          storyHeadline: settings.storyHeadline,
          storySubheadline: settings.storySubheadline,
          storyBody: settings.storyBody,
          storyImageUrl: settings.storyImageUrl,
          atelierLocation: settings.atelierLocation,
          tagline: settings.tagline,
        }),
      });
      if (res.ok) {
        setSavedNotice("Brand story & website editorial content saved live.");
      }
    } finally {
      setSavingStory(false);
    }
  };

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitle.trim()) return;
    const res = await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: bannerTitle,
        subtitle: bannerSubtitle,
        placement: bannerPlacement,
        ctaText: bannerCtaText,
        ctaLink: bannerCtaLink,
        imageUrl: bannerImage,
        active: true,
      }),
    });
    const data = await res.json();
    if (res.ok && data.banner) {
      setBanners((prev) => [...prev, data.banner]);
      setBannerTitle("");
      setBannerSubtitle("");
      setSavedNotice("New banner published.");
    }
  };

  const toggleBanner = async (b: BannerDTO) => {
    const next = !b.active;
    setBanners((prev) =>
      prev.map((x) => (x.id === b.id ? { ...x, active: next } : x))
    );
    await fetch(`/api/banners/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: next }),
    });
  };

  const deleteBanner = async (id: string) => {
    if (!confirm("Delete this banner?")) return;
    const res = await fetch(`/api/banners/${id}`, { method: "DELETE" });
    if (res.ok) setBanners((prev) => prev.filter((x) => x.id !== id));
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-[11px] uppercase tracking-[0.26em] text-[#A68648] font-semibold">
          Editorial Studio
        </span>
        <h1 className="font-luxury text-3xl sm:text-4xl text-[#101010] mt-1">
          Banners, Brand Story & Content
        </h1>
      </div>

      {savedNotice && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <Check className="w-4 h-4" /> {savedNotice}
        </div>
      )}

      {/* Brand Story & Hero Content Editor */}
      <form
        onSubmit={handleSaveContent}
        className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-8 space-y-6"
      >
        <h2 className="font-luxury text-2xl border-b border-[#E8DFD2] pb-3">
          Hero & Brand Story Editorial
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Hero Headline
            </label>
            <input
              type="text"
              value={settings.heroHeadline}
              onChange={(e) =>
                setSettings({ ...settings, heroHeadline: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Brand Tagline
            </label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) =>
                setSettings({ ...settings, tagline: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
            Hero Supporting Text
          </label>
          <textarea
            rows={2}
            value={settings.heroSubheadline}
            onChange={(e) =>
              setSettings({ ...settings, heroSubheadline: e.target.value })
            }
            className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Hero Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.heroImageUrl}
                onChange={(e) =>
                  setSettings({ ...settings, heroImageUrl: e.target.value })
                }
                className="flex-1 px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
              />
              <label className="px-4 py-2 bg-[#101010] text-white text-xs uppercase cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? "..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUpload(e, "hero")}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Story Atelier Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.storyImageUrl}
                onChange={(e) =>
                  setSettings({ ...settings, storyImageUrl: e.target.value })
                }
                className="flex-1 px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
              />
              <label className="px-4 py-2 bg-[#101010] text-white text-xs uppercase cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? "..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUpload(e, "story")}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Brand Story Headline
            </label>
            <input
              type="text"
              value={settings.storyHeadline}
              onChange={(e) =>
                setSettings({ ...settings, storyHeadline: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
              Atelier Location Badge
            </label>
            <input
              type="text"
              value={settings.atelierLocation}
              onChange={(e) =>
                setSettings({ ...settings, atelierLocation: e.target.value })
              }
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1.5">
            Brand Story Editorial Copy
          </label>
          <textarea
            rows={5}
            value={settings.storyBody}
            onChange={(e) =>
              setSettings({ ...settings, storyBody: e.target.value })
            }
            className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={savingStory}
          className="px-8 py-3.5 bg-[#101010] hover:bg-[#C8A96B] text-white hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold transition-colors"
        >
          {savingStory ? "Saving..." : "Save Editorial Content"}
        </button>
      </form>

      {/* Homepage Banners */}
      <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-8 space-y-6">
        <h2 className="font-luxury text-2xl border-b border-[#E8DFD2] pb-3">
          Homepage Banners
        </h2>

        <form
          onSubmit={handleAddBanner}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#F8F5EF] p-4 border border-[#E8DFD2]"
        >
          <input
            type="text"
            required
            value={bannerTitle}
            onChange={(e) => setBannerTitle(e.target.value)}
            placeholder="Banner Title *"
            className="px-3 py-2 bg-white border border-[#E8DFD2] text-xs"
          />
          <input
            type="text"
            value={bannerSubtitle}
            onChange={(e) => setBannerSubtitle(e.target.value)}
            placeholder="Subtitle"
            className="px-3 py-2 bg-white border border-[#E8DFD2] text-xs"
          />
          <select
            value={bannerPlacement}
            onChange={(e) =>
              setBannerPlacement(
                e.target.value as "HERO" | "COLLECTION" | "PROMO"
              )
            }
            className="px-3 py-2 bg-white border border-[#E8DFD2] text-xs"
          >
            <option value="HERO">Hero Placement</option>
            <option value="PROMO">Promo Spotlight</option>
            <option value="COLLECTION">Collection Feature</option>
          </select>
          <div className="flex gap-2">
            <input
              type="text"
              value={bannerCtaText}
              onChange={(e) => setBannerCtaText(e.target.value)}
              placeholder="CTA Text"
              className="flex-1 px-3 py-2 bg-white border border-[#E8DFD2] text-xs"
            />
            <input
              type="text"
              value={bannerCtaLink}
              onChange={(e) => setBannerCtaLink(e.target.value)}
              placeholder="/shop"
              className="w-24 px-3 py-2 bg-white border border-[#E8DFD2] text-xs"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex gap-2">
            <input
              type="text"
              value={bannerImage}
              onChange={(e) => setBannerImage(e.target.value)}
              placeholder="Banner Image URL"
              className="flex-1 px-3 py-2 bg-white border border-[#E8DFD2] text-xs"
            />
            <label className="px-4 py-2 bg-[#101010] text-white text-xs uppercase cursor-pointer inline-flex items-center gap-1">
              <Upload className="w-3.5 h-3.5" /> Upload
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleUpload(e, "banner")}
                className="hidden"
              />
            </label>
          </div>

          <button
            type="submit"
            className="px-4 py-2 bg-[#C8A96B] text-[#101010] text-xs uppercase tracking-wider font-bold inline-flex items-center justify-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Banner
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {banners.map((b) => (
            <div
              key={b.id}
              className="border border-[#E8DFD2] overflow-hidden flex flex-col justify-between"
            >
              <div className="relative h-44 bg-[#101010]">
                <Image
                  src={b.imageUrl}
                  alt={b.title}
                  fill
                  sizes="500px"
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#101010]/85 text-[#C8A96B] text-[10px] uppercase tracking-wider">
                  {b.placement}
                </span>
              </div>
              <div className="p-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-luxury text-lg">{b.title}</h3>
                  <p className="text-xs text-[#101010]/65 line-clamp-1">
                    {b.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleBanner(b)}
                    className={`px-3 py-1 text-[10px] uppercase font-semibold border ${
                      b.active
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-stone-100 text-stone-600 border-stone-300"
                    }`}
                  >
                    {b.active ? "Active" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBanner(b.id)}
                    className="p-1.5 text-red-700 border border-[#E8DFD2]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
