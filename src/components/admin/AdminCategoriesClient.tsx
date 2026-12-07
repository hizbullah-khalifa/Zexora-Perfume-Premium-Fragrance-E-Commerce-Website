"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, Edit3, Plus, Trash2, Upload, X } from "lucide-react";
import type { CategorySummaryDTO } from "@/lib/types";

export function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: CategorySummaryDTO[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [editing, setEditing] = useState<CategorySummaryDTO | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/collection-men.jpg");
  const [displayOrder, setDisplayOrder] = useState("1");
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openNew = () => {
    setEditing(null);
    setName("");
    setSubtitle("");
    setDescription("");
    setImageUrl("/images/collection-men.jpg");
    setDisplayOrder(String(categories.length + 1));
    setPublished(true);
    setModalOpen(true);
  };

  const openEdit = (cat: CategorySummaryDTO) => {
    setEditing(cat);
    setName(cat.name);
    setSubtitle(cat.subtitle || "");
    setDescription(cat.description || "");
    setImageUrl(cat.imageUrl || "/images/collection-men.jpg");
    setDisplayOrder(String(cat.displayOrder));
    setPublished(cat.published);
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) setImageUrl(data.url);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/categories/${editing.id}` : "/api/categories";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          subtitle,
          description,
          imageUrl,
          displayOrder: Number(displayOrder) || 0,
          published,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      const listRes = await fetch("/api/categories?includeUnpublished=1");
      const listData = await listRes.json();
      setCategories(listData.categories || []);
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!confirm(`Delete collection "${catName}"?`)) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.26em] text-[#A68648] font-semibold">
            Olfactory Houses
          </span>
          <h1 className="font-luxury text-3xl sm:text-4xl text-[#101010] mt-1">
            Collections & Categories
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-6 py-3 bg-[#101010] hover:bg-[#C8A96B] text-white hover:text-[#101010] text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 transition-colors self-start"
        >
          <Plus className="w-4 h-4" /> New Collection
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-[#FFFFFF] border border-[#E8DFD2] overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-[4/3] bg-[#101010]">
                <Image
                  src={cat.imageUrl || "/images/collection-men.jpg"}
                  alt={cat.name}
                  fill
                  sizes="320px"
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#101010]/85 text-[#C8A96B] text-[10px] uppercase tracking-wider">
                  Order #{cat.displayOrder}
                </span>
              </div>
              <div className="p-4 space-y-1">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#A68648]">
                  /{cat.slug}
                </p>
                <h2 className="font-luxury text-lg text-[#101010]">
                  {cat.name}
                </h2>
                <p className="text-xs text-[#101010]/65 line-clamp-2">
                  {cat.subtitle || cat.description}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#E8DFD2] flex items-center justify-between text-xs">
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  cat.published ? "text-emerald-700" : "text-stone-500"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {cat.published ? "Published" : "Hidden"}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="p-1.5 border border-[#E8DFD2] hover:border-[#C8A96B]"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat.id, cat.name)}
                  className="p-1.5 border border-[#E8DFD2] text-red-700 hover:border-red-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-[#F8F5EF] border border-[#C8A96B]/40 w-full max-w-lg p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E8DFD2] pb-3">
              <h2 className="font-luxury text-2xl">
                {editing ? "Edit Collection" : "New Collection"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#E8DFD2] text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#E8DFD2] text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#E8DFD2] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E8DFD2] text-sm"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                  />
                  <span>Published on Storefront</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                Cover Image
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white border border-[#E8DFD2] text-xs"
                />
                <label className="px-4 py-2 bg-[#101010] text-white text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-5 py-2.5 border border-[#101010]/30 text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-[#101010] text-white text-xs uppercase tracking-wider font-semibold"
              >
                {saving ? "Saving..." : "Save Collection"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
