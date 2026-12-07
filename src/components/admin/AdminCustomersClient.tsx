"use client";

import React, { useState } from "react";
import { Check, Eye, EyeOff, Mail, Star, Trash2, Users } from "lucide-react";
import { formatDateShort, formatPrice } from "@/lib/format";

interface CustomerRow {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  city: string | null;
  country: string;
  ordersCount: number;
  totalSpent: number;
  createdAt: string;
}

interface ReviewRow {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  approved: boolean;
  createdAt: string;
  product: { name: string; slug: string };
}

interface MessageRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export function AdminCustomersClient({
  initialCustomers,
  initialReviews,
  initialMessages,
}: {
  initialCustomers: CustomerRow[];
  initialReviews: ReviewRow[];
  initialMessages: MessageRow[];
}) {
  const [tab, setTab] = useState<"customers" | "reviews" | "messages">("customers");
  const [reviews, setReviews] = useState(initialReviews);
  const [messages, setMessages] = useState(initialMessages);

  const toggleReview = async (rev: ReviewRow) => {
    const next = !rev.approved;
    setReviews((prev) =>
      prev.map((r) => (r.id === rev.id ? { ...r, approved: next } : r))
    );
    await fetch(`/api/reviews/${rev.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approved: next }),
    });
  };

  const deleteReview = async (id: string) => {
    if (!confirm("Delete this review permanently?")) return;
    const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    if (res.ok) setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  const markMessage = async (id: string, status: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m))
    );
    await fetch(`/api/contact/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] uppercase tracking-[0.26em] text-[#A68648] font-semibold">
          Clientele & Reputation
        </span>
        <h1 className="font-luxury text-3xl sm:text-4xl text-[#101010] mt-1">
          Clients, Reviews & Inquiries
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E8DFD2] pb-3">
        <button
          type="button"
          onClick={() => setTab("customers")}
          className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 border ${
            tab === "customers"
              ? "bg-[#101010] text-[#C8A96B] border-[#101010]"
              : "bg-white border-[#E8DFD2]"
          }`}
        >
          <Users className="w-4 h-4" /> Customers ({initialCustomers.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("reviews")}
          className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 border ${
            tab === "reviews"
              ? "bg-[#101010] text-[#C8A96B] border-[#101010]"
              : "bg-white border-[#E8DFD2]"
          }`}
        >
          <Star className="w-4 h-4" /> Reviews ({reviews.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("messages")}
          className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 border ${
            tab === "messages"
              ? "bg-[#101010] text-[#C8A96B] border-[#101010]"
              : "bg-white border-[#E8DFD2]"
          }`}
        >
          <Mail className="w-4 h-4" /> Concierge Inbox ({messages.length})
        </button>
      </div>

      {tab === "customers" && (
        <div className="bg-[#FFFFFF] border border-[#E8DFD2] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8DFD2] bg-[#F8F5EF]/60 text-[10px] uppercase tracking-[0.2em] text-[#101010]/60">
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Orders</th>
                <th className="py-3.5 px-4">Total Spent</th>
                <th className="py-3.5 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD2]/70">
              {initialCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8F5EF]/40">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold">{c.fullName}</p>
                    <p className="text-xs text-[#101010]/60">
                      {c.email} {c.phone ? `· ${c.phone}` : ""}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    {c.city ? `${c.city}, ` : ""}
                    {c.country}
                  </td>
                  <td className="py-3.5 px-4 font-medium">{c.ordersCount}</td>
                  <td className="py-3.5 px-4 font-semibold">
                    {formatPrice(c.totalSpent)}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#101010]/60">
                    {formatDateShort(c.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "reviews" && (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#FFFFFF] border border-[#E8DFD2] p-5 flex flex-col sm:flex-row justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#A68648] uppercase tracking-wider">
                    {rev.product.name}
                  </span>
                  <span className="text-xs text-[#101010]/50">
                    · {rev.rating}/5 Stars · {formatDateShort(rev.createdAt)}
                  </span>
                </div>
                <p className="font-luxury text-lg">{rev.title}</p>
                <p className="text-sm text-[#101010]/75">{rev.comment}</p>
                <p className="text-xs font-semibold">— {rev.authorName}</p>
              </div>
              <div className="flex sm:flex-col items-end justify-between gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleReview(rev)}
                  className={`px-3 py-1.5 text-[10px] uppercase tracking-wider font-semibold border inline-flex items-center gap-1 ${
                    rev.approved
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-stone-100 text-stone-600 border-stone-300"
                  }`}
                >
                  {rev.approved ? (
                    <>
                      <Eye className="w-3 h-3" /> Approved
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3 h-3" /> Hidden
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => deleteReview(rev.id)}
                  className="p-2 border border-[#E8DFD2] text-red-700 hover:border-red-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "messages" && (
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="bg-white border border-[#E8DFD2] p-10 text-center text-sm text-[#101010]/60">
              No concierge messages received yet.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="bg-[#FFFFFF] border border-[#E8DFD2] p-5 flex flex-col sm:flex-row justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider bg-[#F8F5EF] border border-[#E8DFD2] font-semibold">
                      {m.status}
                    </span>
                    <span className="text-xs font-semibold">{m.subject}</span>
                  </div>
                  <p className="text-sm font-semibold">
                    {m.name} ({m.email})
                  </p>
                  <p className="text-sm text-[#101010]/80">{m.message}</p>
                  <p className="text-xs text-[#101010]/50">
                    {formatDateShort(m.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2 items-start">
                  <button
                    type="button"
                    onClick={() => markMessage(m.id, "REPLIED")}
                    className="px-3 py-1.5 bg-[#101010] text-white text-xs uppercase tracking-wider inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Mark Replied
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
