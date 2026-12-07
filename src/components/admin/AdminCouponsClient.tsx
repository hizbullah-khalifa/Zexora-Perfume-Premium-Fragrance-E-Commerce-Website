"use client";

import React, { useState } from "react";
import { Plus, Tag, Trash2 } from "lucide-react";

interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
}

export function AdminCouponsClient({
  initialCoupons,
}: {
  initialCoupons: CouponRow[];
}) {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED">(
    "PERCENTAGE"
  );
  const [discountValue, setDiscountValue] = useState("15");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          description,
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount) || 0,
          active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create coupon");
      setCoupons((prev) => [data.coupon, ...prev]);
      setCode("");
      setDescription("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error creating coupon");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: CouponRow) => {
    const next = !c.active;
    setCoupons((prev) =>
      prev.map((item) => (item.id === c.id ? { ...item, active: next } : item))
    );
    await fetch(`/api/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: next }),
    });
  };

  const removeCoupon = async (id: string) => {
    if (!confirm("Delete this coupon?")) return;
    const res = await fetch(`/api/coupons/${id}`, { method: "DELETE" });
    if (res.ok) setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-[11px] uppercase tracking-[0.26em] text-[#A68648] font-semibold">
          Client Privileges
        </span>
        <h1 className="font-luxury text-3xl sm:text-4xl text-[#101010] mt-1">
          Discount Coupons
        </h1>
      </div>

      {/* Create Coupon */}
      <form
        onSubmit={handleCreate}
        className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 space-y-4"
      >
        <h2 className="font-luxury text-xl">Create Privilege Code</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Code (e.g. PRIVATE20)"
            className="px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm uppercase"
          />
          <select
            value={discountType}
            onChange={(e) =>
              setDiscountType(e.target.value as "PERCENTAGE" | "FIXED")
            }
            className="px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
          >
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FIXED">Fixed Amount (PKR)</option>
          </select>
          <input
            type="number"
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="Value"
            className="px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
          />
          <input
            type="number"
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            placeholder="Min Order (PKR)"
            className="px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-[#101010] hover:bg-[#C8A96B] text-white hover:text-[#101010] text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" /> Create
          </button>
        </div>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (e.g., 20% off Private Reserve bottles)"
          className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] text-sm"
        />
      </form>

      {/* Coupons List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono font-bold text-base text-[#101010]">
                  <Tag className="w-4 h-4 text-[#C8A96B]" /> {c.code}
                </span>
                <button
                  type="button"
                  onClick={() => toggleActive(c)}
                  className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold border ${
                    c.active
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-stone-100 text-stone-600 border-stone-300"
                  }`}
                >
                  {c.active ? "Active" : "Paused"}
                </button>
              </div>
              <p className="font-luxury text-2xl text-[#A68648] mt-2">
                {c.discountType === "PERCENTAGE"
                  ? `${c.discountValue}% Off`
                  : `PKR ${c.discountValue.toLocaleString("en-US")} Off`}
              </p>
              <p className="text-xs text-[#101010]/70 mt-1">
                {c.description || "Privilege discount"}
              </p>
            </div>

            <div className="pt-3 border-t border-[#E8DFD2] flex items-center justify-between text-xs text-[#101010]/60">
              <span>
                Min PKR {c.minOrderAmount.toLocaleString("en-US")} · Used {c.usedCount}×
              </span>
              <button
                type="button"
                onClick={() => removeCoupon(c.id)}
                className="text-red-700 hover:underline inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
