"use client";

import React, { useState } from "react";
import { Check, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Private Fragrance Consultation");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to submit message.");
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send inquiry.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="bg-[#FFFFFF] border border-[#C8A96B] p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#C8A96B]/20 text-[#A68648] mx-auto flex items-center justify-center">
          <Check className="w-6 h-6" />
        </div>
        <h3 className="font-luxury text-2xl text-[#101010]">
          Your Note Has Arrived
        </h3>
        <p className="text-sm text-[#101010]/70 max-w-md mx-auto">
          Thank you for contacting the ZEXORA Private Concierge. A fragrance specialist will respond within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="px-6 py-2.5 bg-[#101010] text-[#F8F5EF] text-xs uppercase tracking-[0.2em]"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-10 space-y-5"
    >
      <h2 className="font-luxury text-2xl sm:text-3xl text-[#101010]">
        Write to Our Concierge
      </h2>
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold mb-2">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Elena Rostova"
            className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold mb-2">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="elena@example.com"
            className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold mb-2">
            Phone (Optional)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+92 300 5550199"
            className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold mb-2">
            Inquiry Topic
          </label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
          >
            <option>Private Fragrance Consultation</option>
            <option>Bespoke Corporate & Wedding Gifting</option>
            <option>Order & Delivery Assistance</option>
            <option>Press & Boutique Inquiries</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.2em] font-semibold mb-2">
          Message *
        </label>
        <textarea
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about the olfactory notes you admire or how our concierge may assist..."
          className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-8 py-4 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold inline-flex items-center gap-2.5 transition-colors disabled:opacity-50"
      >
        <Send className="w-4 h-4" />
        {loading ? "Sending..." : "Send Concierge Note"}
      </button>
    </form>
  );
}
