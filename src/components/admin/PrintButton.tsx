"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="px-6 py-3 bg-[#101010] hover:bg-[#C8A96B] text-white hover:text-[#101010] text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 transition-colors"
    >
      <Printer className="w-4 h-4" /> Print Invoice
    </button>
  );
}
