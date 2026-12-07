"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid credentials.");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101010] text-[#F8F5EF] flex flex-col justify-between p-6">
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C8A96B] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Boutique
        </Link>
        <span className="text-[10px] uppercase tracking-[0.28em] text-[#E8DFD2]/60">
          Maison Management Portal
        </span>
      </div>

      <div className="max-w-md w-full mx-auto bg-[#161616] border border-[#C8A96B]/35 p-8 sm:p-10 shadow-2xl space-y-6 my-12">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full border border-[#C8A96B] mx-auto flex items-center justify-center mb-3">
            <ShieldCheck className="w-5 h-5 text-[#C8A96B]" />
          </div>
          <p className="font-luxury text-2xl tracking-[0.22em] text-white">
            ZEXORA
          </p>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A96B]">
            Atelier Administration
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/60 border border-red-500/40 text-red-200 text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.22em] text-[#E8DFD2]/80 mb-1.5">
              Administrator Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@zexora.com"
              className="w-full px-4 py-3 bg-[#101010] border border-[#C8A96B]/30 focus:border-[#C8A96B] focus:outline-none text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.22em] text-[#E8DFD2]/80 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-4 py-3 bg-[#101010] border border-[#C8A96B]/30 focus:border-[#C8A96B] focus:outline-none text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#C8A96B] hover:bg-[#dec48e] text-[#101010] text-xs uppercase tracking-[0.24em] font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mt-2"
          >
            <Lock className="w-4 h-4" />
            {loading ? "Verifying..." : "Enter Atelier Portal"}
          </button>
        </form>
      </div>

      <p className="text-center text-[11px] text-[#E8DFD2]/40">
        Protected ZEXORA PERFUME Administrative Environment
      </p>
    </div>
  );
}
