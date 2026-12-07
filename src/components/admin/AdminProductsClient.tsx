"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { CategorySummaryDTO, ProductDTO } from "@/lib/types";
import { formatPrice } from "@/lib/format";

interface VariantInput {
  sizeLabel: string;
  volumeMl: number;
  price: number;
  originalPrice: number | "";
  stock: number;
}

const STUDIO_PRESET_IMAGES = [
  "/images/noir-oud-imperial.jpg",
  "/images/velvet-santal.jpg",
  "/images/rose-de-lumiere.jpg",
  "/images/ambre-souverain.jpg",
  "/images/cedre-absolu.jpg",
  "/images/fleur-dor.jpg",
  "/images/collection-men.jpg",
  "/images/collection-women.jpg",
  "/images/collection-gift.jpg",
];

export function AdminProductsClient({
  initialProducts,
  categories,
  openAddInitially = false,
}: {
  initialProducts: ProductDTO[];
  categories: CategorySummaryDTO[];
  openAddInitially?: boolean;
}) {
  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(openAddInitially);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Simple 3-step inspired single clean form
  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [price, setPrice] = useState<string>("24000");
  const [originalPrice, setOriginalPrice] = useState<string>("");
  const [stock, setStock] = useState<string>("25");
  const [genderLine, setGenderLine] = useState<"MEN" | "WOMEN" | "GIFT">("MEN");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [fragranceFamily, setFragranceFamily] = useState("Woody Amber Oriental");
  const [concentration, setConcentration] = useState("Extrait de Parfum (30%)");
  const [description, setDescription] = useState("");
  const [topNotes, setTopNotes] = useState("Calabrian Bergamot, Red Saffron");
  const [heartNotes, setHeartNotes] = useState("Centifolia Rose, Florentine Iris");
  const [baseNotes, setBaseNotes] = useState("Laotian Oud, Mysore Sandalwood, Ambergris");
  const [imageUrls, setImageUrls] = useState<string[]>(["/images/noir-oud-imperial.jpg"]);
  const [customUrlInput, setCustomUrlInput] = useState("");
  const [variants, setVariants] = useState<VariantInput[]>([
    { sizeLabel: "50 ml", volumeMl: 50, price: 18500, originalPrice: "", stock: 15 },
    { sizeLabel: "100 ml", volumeMl: 100, price: 24000, originalPrice: "", stock: 25 },
  ]);
  const [isFeatured, setIsFeatured] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isExclusive, setIsExclusive] = useState(false);
  const [published, setPublished] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.fragranceFamily.toLowerCase().includes(q)
    );
  }, [products, search]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSubtitle("");
    setPrice("24000");
    setOriginalPrice("");
    setStock("25");
    setGenderLine("MEN");
    setSelectedCategoryIds([]);
    setFragranceFamily("Woody Amber Oriental");
    setConcentration("Extrait de Parfum (30%)");
    setDescription("");
    setTopNotes("Calabrian Bergamot, Red Saffron");
    setHeartNotes("Centifolia Rose, Florentine Iris");
    setBaseNotes("Laotian Oud, Mysore Sandalwood, Ambergris");
    setImageUrls(["/images/noir-oud-imperial.jpg"]);
    setVariants([
      { sizeLabel: "50 ml", volumeMl: 50, price: 18500, originalPrice: "", stock: 15 },
      { sizeLabel: "100 ml", volumeMl: 100, price: 24000, originalPrice: "", stock: 25 },
    ]);
    setIsFeatured(true);
    setIsBestSeller(false);
    setIsNewArrival(true);
    setIsExclusive(false);
    setPublished(true);
  };

  const openCreateModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEditModal = (product: ProductDTO) => {
    setEditingId(product.id);
    setName(product.name);
    setSubtitle(product.subtitle || "");
    setPrice(String(product.price));
    setOriginalPrice(product.originalPrice ? String(product.originalPrice) : "");
    setStock(String(product.stock));
    setGenderLine(product.genderLine);
    setSelectedCategoryIds(product.categories.map((c) => c.id));
    setFragranceFamily(product.fragranceFamily);
    setConcentration(product.concentration);
    setDescription(product.description);
    setTopNotes(product.topNotes.join(", "));
    setHeartNotes(product.heartNotes.join(", "));
    setBaseNotes(product.baseNotes.join(", "));
    setImageUrls(
      product.images.length
        ? product.images.map((i) => i.url)
        : ["/images/noir-oud-imperial.jpg"]
    );
    setVariants(
      product.variants.length
        ? product.variants.map((v) => ({
            sizeLabel: v.sizeLabel,
            volumeMl: v.volumeMl,
            price: v.price,
            originalPrice: v.originalPrice ?? "",
            stock: v.stock,
          }))
        : [{ sizeLabel: "100 ml", volumeMl: 100, price: product.price, originalPrice: "", stock: product.stock }]
    );
    setIsFeatured(product.isFeatured);
    setIsBestSeller(product.isBestSeller);
    setIsNewArrival(product.isNewArrival);
    setIsExclusive(product.isExclusive);
    setPublished(product.published);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append("file", f));
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      const uploadedUrls: string[] = Array.isArray(data.files)
        ? data.files.map((f: { url: string }) => f.url)
        : [data.url];

      setImageUrls((prev) => [...uploadedUrls, ...prev.filter((u) => u !== uploadedUrls[0])]);
      setStatusMessage(`Uploaded ${uploadedUrls.length} image(s) cleanly.`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price || Number(price) <= 0) {
      alert("Please enter a valid perfume name and price.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        subtitle: subtitle.trim() || `${fragranceFamily} Extrait`,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : null,
        stock: Number(stock) || 25,
        genderLine,
        categoryIds: selectedCategoryIds,
        fragranceFamily,
        concentration,
        description:
          description.trim() ||
          `${name.trim()} is an exquisite ZEXORA composition combining ${topNotes} over ${baseNotes}.`,
        topNotes,
        heartNotes,
        baseNotes,
        images: imageUrls.map((url, idx) => ({
          url,
          alt: `${name.trim()} bottle`,
          isPrimary: idx === 0,
        })),
        variants: variants.map((v) => ({
          sizeLabel: v.sizeLabel,
          volumeMl: Number(v.volumeMl) || 100,
          price: Number(v.price) || Number(price),
          originalPrice: v.originalPrice === "" ? null : Number(v.originalPrice),
          stock: Number(v.stock) || Number(stock) || 10,
        })),
        isFeatured,
        isBestSeller,
        isNewArrival,
        isExclusive,
        published,
      };

      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save product.");

      // Reload fresh products list
      const listRes = await fetch("/api/products?includeUnpublished=1");
      const listData = await listRes.json();
      setProducts(listData.products || []);

      setModalOpen(false);
      setStatusMessage(
        editingId
          ? `Updated "${name.trim()}" on live storefront.`
          : `Published "${name.trim()}" to live storefront.`
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const toggleFlag = async (
    product: ProductDTO,
    field: "published" | "isFeatured"
  ) => {
    const nextVal = !product[field];
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, [field]: nextVal } : p))
    );
    await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: nextVal }),
    });
  };

  const handleDelete = async (product: ProductDTO) => {
    if (!confirm(`Delete "${product.name}" permanently?`)) return;
    const res = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setStatusMessage(`Deleted "${product.name}".`);
    }
  };

  const toggleCategory = (id: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleMainPriceSync = (newPriceStr: string) => {
    setPrice(newPriceStr);
    const num = Number(newPriceStr);
    if (!editingId && num > 0) {
      setVariants([
        { sizeLabel: "50 ml", volumeMl: 50, price: Math.round(num * 0.78), originalPrice: "", stock: Number(stock) || 15 },
        { sizeLabel: "100 ml", volumeMl: 100, price: num, originalPrice: originalPrice ? Number(originalPrice) : "", stock: Number(stock) || 25 },
      ]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.26em] text-[#A68648] font-semibold">
            Fragrance Catalogue
          </span>
          <h1 className="font-luxury text-3xl sm:text-4xl text-[#101010] mt-1">
            Perfume Studio
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-6 py-3.5 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold inline-flex items-center gap-2 transition-colors self-start"
        >
          <Plus className="w-4 h-4" /> Add New Perfume
        </button>
      </div>

      {statusMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4" /> {statusMessage}
          </span>
          <button type="button" onClick={() => setStatusMessage(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#A68648] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter perfumes by name, SKU, or family..."
          className="w-full pl-11 pr-4 py-3 bg-[#FFFFFF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
        />
      </div>

      {/* Products Table */}
      <div className="bg-[#FFFFFF] border border-[#E8DFD2] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#E8DFD2] bg-[#F8F5EF]/60 text-[10px] uppercase tracking-[0.2em] text-[#101010]/60">
              <th className="py-3.5 px-4">Fragrance</th>
              <th className="py-3.5 px-4">Line / Collection</th>
              <th className="py-3.5 px-4">Price</th>
              <th className="py-3.5 px-4">Stock</th>
              <th className="py-3.5 px-4">Featured</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DFD2]/70">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#F8F5EF]/40">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-12 h-14 bg-[#101010] shrink-0 overflow-hidden border border-[#E8DFD2]">
                      <Image
                        src={p.images[0]?.url || "/images/noir-oud-imperial.jpg"}
                        alt={p.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-luxury text-base text-[#101010]">
                        {p.name}
                      </p>
                      <p className="text-[11px] text-[#101010]/55">
                        {p.sku} · {p.fragranceFamily}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-xs">
                  <span className="px-2 py-0.5 bg-[#F8F5EF] border border-[#E8DFD2] font-semibold mr-1">
                    {p.genderLine}
                  </span>
                  <span className="text-[#101010]/65">
                    {p.categories.map((c) => c.name).slice(0, 2).join(", ")}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span className="font-semibold">{formatPrice(p.price)}</span>
                  {p.originalPrice && (
                    <span className="block text-[11px] text-[#101010]/45 line-through">
                      {formatPrice(p.originalPrice)}
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-4 text-xs">
                  <span
                    className={`font-semibold ${
                      p.stock <= 10 ? "text-amber-700" : "text-[#101010]"
                    }`}
                  >
                    {p.stock} units
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => toggleFlag(p, "isFeatured")}
                    className={`p-1.5 rounded border transition-colors ${
                      p.isFeatured
                        ? "bg-[#C8A96B]/20 border-[#C8A96B] text-[#A68648]"
                        : "border-[#E8DFD2] text-[#101010]/30"
                    }`}
                    title="Toggle Featured"
                  >
                    <Star
                      className={`w-4 h-4 ${p.isFeatured ? "fill-current" : ""}`}
                    />
                  </button>
                </td>
                <td className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => toggleFlag(p, "published")}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] font-semibold border ${
                      p.published
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-stone-100 text-stone-600 border-stone-300"
                    }`}
                  >
                    {p.published ? (
                      <>
                        <Eye className="w-3 h-3" /> Published
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3 h-3" /> Draft
                      </>
                    )}
                  </button>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/products/${p.slug}`}
                      target="_blank"
                      className="p-2 border border-[#E8DFD2] hover:border-[#C8A96B] text-[#101010]/70"
                      title="View on storefront"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="p-2 border border-[#E8DFD2] hover:border-[#C8A96B] text-[#101010]"
                      title="Edit perfume"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="p-2 border border-[#E8DFD2] hover:border-red-400 text-red-700"
                      title="Delete perfume"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Perfume Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-[#F8F5EF] text-[#101010] border border-[#C8A96B]/50 w-full max-w-4xl my-8 shadow-2xl"
          >
            {/* Header */}
            <div className="bg-[#101010] text-white px-6 py-5 flex items-center justify-between border-b border-[#C8A96B]/30">
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#C8A96B]">
                  {editingId ? "Edit Perfume Edition" : "Quick 3-Step Publish"}
                </p>
                <h2 className="font-luxury text-2xl">
                  {editingId ? `Editing ${name}` : "Publish New ZEXORA Perfume"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 text-[#E8DFD2] hover:text-[#C8A96B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-8">
              {/* STEP 1: Essential Details (Image, Name, Price, Category) */}
              <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[#E8DFD2] pb-3">
                  <h3 className="font-luxury text-xl">
                    1. Core Identity & Photography
                  </h3>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#A68648]">
                    Required to Publish
                  </span>
                </div>

                {/* Upload & Image Gallery */}
                <div className="space-y-3">
                  <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold">
                    Perfume Photographs (First image is primary)
                  </label>

                  <div className="flex flex-wrap items-center gap-3">
                    {imageUrls.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative w-20 h-24 bg-[#101010] border border-[#C8A96B]/50 group overflow-hidden"
                      >
                        <Image
                          src={url}
                          alt="Preview"
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setImageUrls((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}

                    <label className="w-24 h-24 border-2 border-dashed border-[#C8A96B]/60 hover:border-[#101010] bg-[#F8F5EF] flex flex-col items-center justify-center gap-1 cursor-pointer text-center p-2 transition-colors">
                      <Upload className="w-5 h-5 text-[#A68648]" />
                      <span className="text-[10px] uppercase tracking-wider font-semibold">
                        {uploading ? "Uploading..." : "Upload File"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Quick Add URL or Studio Preset */}
                  <div className="flex flex-wrap gap-2 items-center pt-1">
                    <input
                      type="text"
                      value={customUrlInput}
                      onChange={(e) => setCustomUrlInput(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 min-w-[200px] px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (customUrlInput.trim()) {
                          setImageUrls((prev) => [...prev, customUrlInput.trim()]);
                          setCustomUrlInput("");
                        }
                      }}
                      className="px-3 py-2 bg-[#101010] text-white text-[10px] uppercase tracking-wider inline-flex items-center gap-1"
                    >
                      <ImagePlus className="w-3.5 h-3.5" /> Add URL
                    </button>
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          setImageUrls((prev) => [e.target.value, ...prev]);
                          e.target.value = "";
                        }
                      }}
                      className="px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
                    >
                      <option value="">+ Pick Studio Packshot</option>
                      {STUDIO_PRESET_IMAGES.map((img) => (
                        <option key={img} value={img}>
                          {img.replace("/images/", "")}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Name, Price, Stock */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                      Perfume Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Oud Majeste"
                      className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                      Price (PKR) *
                    </label>
                    <input
                      type="number"
                      step="1"
                      required
                      value={price}
                      onChange={(e) => handleMainPriceSync(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                      Compare At (PKR)
                    </label>
                    <input
                      type="number"
                      step="1"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
                    />
                  </div>
                </div>

                {/* Line & Collections */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                      Target Line
                    </label>
                    <select
                      value={genderLine}
                      onChange={(e) =>
                        setGenderLine(
                          e.target.value as "MEN" | "WOMEN" | "GIFT"
                        )
                      }
                      className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
                    >
                      <option value="MEN">Men</option>
                      <option value="WOMEN">Women</option>
                      <option value="GIFT">Gift Coffret</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                      Total Stock
                    </label>
                    <input
                      type="number"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                      Fragrance Family
                    </label>
                    <input
                      type="text"
                      value={fragranceFamily}
                      onChange={(e) => setFragranceFamily(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-2">
                    Assign Collections
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const active = selectedCategoryIds.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategory(cat.id)}
                          className={`px-3 py-1.5 text-xs border transition-colors ${
                            active
                              ? "bg-[#101010] text-[#F8F5EF] border-[#101010]"
                              : "bg-[#F8F5EF] text-[#101010] border-[#E8DFD2] hover:border-[#C8A96B]"
                          }`}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* STEP 2: Fragrance Notes & Story */}
              <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-5 sm:p-6 space-y-4">
                <h3 className="font-luxury text-xl border-b border-[#E8DFD2] pb-3">
                  2. Olfactory Pyramid & Description
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                      Subtitle / Key Accord
                    </label>
                    <input
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder="Smoked Agarwood, Saffron & Leather"
                      className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                      Concentration
                    </label>
                    <input
                      type="text"
                      value={concentration}
                      onChange={(e) => setConcentration(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                    Editorial Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the sensory evolution and inspiration of this fragrance..."
                    className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] font-semibold mb-1.5 text-[#A68648]">
                      Top Notes (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={topNotes}
                      onChange={(e) => setTopNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] font-semibold mb-1.5 text-[#A68648]">
                      Heart Notes
                    </label>
                    <input
                      type="text"
                      value={heartNotes}
                      onChange={(e) => setHeartNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] font-semibold mb-1.5 text-[#A68648]">
                      Base Notes
                    </label>
                    <input
                      type="text"
                      value={baseNotes}
                      onChange={(e) => setBaseNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* STEP 3: Bottle Sizes & Visibility Flags */}
              <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[#E8DFD2] pb-3">
                  <h3 className="font-luxury text-xl">
                    3. Bottle Sizes & Publishing
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => [
                        ...prev,
                        {
                          sizeLabel: "200 ml",
                          volumeMl: 200,
                          price: Math.round(Number(price) * 1.45),
                          originalPrice: "",
                          stock: 10,
                        },
                      ])
                    }
                    className="text-xs uppercase tracking-wider text-[#A68648] font-semibold"
                  >
                    + Add Bottle Size
                  </button>
                </div>

                <div className="space-y-2">
                  {variants.map((v, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center"
                    >
                      <input
                        type="text"
                        value={v.sizeLabel}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx].sizeLabel = e.target.value;
                          setVariants(next);
                        }}
                        placeholder="100 ml"
                        className="px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
                      />
                      <input
                        type="number"
                        value={v.volumeMl}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx].volumeMl = Number(e.target.value);
                          setVariants(next);
                        }}
                        placeholder="ml"
                        className="px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
                      />
                      <input
                        type="number"
                        value={v.price}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx].price = Number(e.target.value);
                          setVariants(next);
                        }}
                        placeholder="Price (PKR)"
                        className="px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
                      />
                      <input
                        type="number"
                        value={v.stock}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx].stock = Number(e.target.value);
                          setVariants(next);
                        }}
                        placeholder="Stock"
                        className="px-3 py-2 bg-[#F8F5EF] border border-[#E8DFD2] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setVariants((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-xs text-red-700 hover:underline text-left sm:text-center"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4 pt-2">
                  {[
                    { label: "Publish Immediately", val: published, set: setPublished },
                    { label: "Featured", val: isFeatured, set: setIsFeatured },
                    { label: "Best Seller", val: isBestSeller, set: setIsBestSeller },
                    { label: "New Arrival", val: isNewArrival, set: setIsNewArrival },
                    { label: "Exclusive Luxury", val: isExclusive, set: setIsExclusive },
                  ].map((toggle) => (
                    <label
                      key={toggle.label}
                      className="inline-flex items-center gap-2 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={toggle.val}
                        onChange={(e) => toggle.set(e.target.checked)}
                        className="accent-[#101010]"
                      />
                      <span>{toggle.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-3 border border-[#101010]/30 text-xs uppercase tracking-[0.2em]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-8 py-3 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold transition-colors disabled:opacity-50"
                >
                  {saving
                    ? "Publishing..."
                    : editingId
                    ? "Save Changes"
                    : "Publish Perfume"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
