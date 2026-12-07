"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Banknote,
  Check,
  CreditCard,
  Landmark,
  Lock,
  ShoppingBag,
  Tag,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/format";

export function CheckoutClient() {
  const router = useRouter();
  const { settings, cart, cartSubtotal, clearCart } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [shippingPostalCode, setShippingPostalCode] = useState("");
  const [shippingCountry, setShippingCountry] = useState("Pakistan");
  const [notes, setNotes] = useState("");

  const availableMethods = useMemo(() => {
    const methods: Array<{
      id: "CASH_ON_DELIVERY" | "CARD_ONLINE" | "BANK_TRANSFER";
      label: string;
      desc: string;
      icon: typeof Banknote;
    }> = [];
    if (settings.codEnabled) {
      methods.push({
        id: "CASH_ON_DELIVERY",
        label: "Cash on Delivery",
        desc: "Settle directly with our white-glove courier upon parcel arrival.",
        icon: Banknote,
      });
    }
    if (settings.onlineCardEnabled) {
      methods.push({
        id: "CARD_ONLINE",
        label: "Online Credit / Debit Card",
        desc: "Instant encrypted checkout via Visa, Mastercard, or Amex.",
        icon: CreditCard,
      });
    }
    if (settings.bankTransferEnabled) {
      methods.push({
        id: "BANK_TRANSFER",
        label: "Atelier Bank Wire Transfer",
        desc: settings.bankInstructions,
        icon: Landmark,
      });
    }
    return methods;
  }, [settings]);

  const [paymentMethod, setPaymentMethod] = useState<
    "CASH_ON_DELIVERY" | "CARD_ONLINE" | "BANK_TRANSFER"
  >(availableMethods[0]?.id || "CASH_ON_DELIVERY");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    description: string | null;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const taxable = Math.max(0, cartSubtotal - discountAmount);
  const shippingCost =
    taxable >= (settings.freeShippingThreshold || 15000)
      ? 0
      : settings.standardShippingRate || 500;
  const taxAmount = Number(
    ((taxable * (settings.taxRatePercent || 0)) / 100).toFixed(2)
  );
  const finalTotal = Number((taxable + shippingCost + taxAmount).toFixed(2));

  const handleApplyCoupon = async () => {
    setCouponError(null);
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponError(data.error || "Invalid privilege code.");
      } else {
        setAppliedCoupon({
          code: data.coupon.code,
          discountAmount: data.discountAmount,
          description: data.coupon.description,
        });
      }
    } catch {
      setCouponError("Could not verify coupon right now.");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          shippingCity,
          shippingState,
          shippingPostalCode,
          shippingCountry,
          notes,
          paymentMethod,
          couponCode: appliedCoupon?.code || null,
          items: cart.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            sizeLabel: item.sizeLabel,
            quantity: item.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Order submission failed.");
      }

      clearCart();
      router.push(
        `/order-confirmation/${encodeURIComponent(data.order.orderNumber)}?tracking=${encodeURIComponent(data.order.trackingCode)}`
      );
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Could not complete checkout."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center space-y-5">
        <div className="w-16 h-16 rounded-full border border-[#C8A96B] mx-auto flex items-center justify-center">
          <ShoppingBag className="w-7 h-7 text-[#C8A96B]" />
        </div>
        <h1 className="font-luxury text-3xl text-[#101010]">
          Your Shopping Bag Is Empty
        </h1>
        <p className="text-sm text-[#101010]/65 max-w-md mx-auto">
          Select your signature fragrance or collector coffret before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-block px-8 py-4 bg-[#101010] text-[#F8F5EF] hover:bg-[#C8A96B] hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold transition-colors"
        >
          Return to Boutique
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handlePlaceOrder}
      className="max-w-[1440px] mx-auto px-6 lg:px-12 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14"
    >
      {/* Left: Customer, Address & Payment */}
      <div className="lg:col-span-7 space-y-8">
        <div>
          <span className="text-[11px] uppercase tracking-[0.28em] text-[#A68648] font-semibold">
            Private Acquisition
          </span>
          <h1 className="font-luxury text-3xl sm:text-4xl text-[#101010] mt-1">
            Secure Checkout
          </h1>
        </div>

        {submitError && (
          <div className="p-4 bg-red-50 border border-red-300 text-red-900 text-sm">
            {submitError}
          </div>
        )}

        {/* 1. Client Details */}
        <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-8 space-y-5">
          <h2 className="font-luxury text-xl text-[#101010] pb-3 border-b border-[#E8DFD2]">
            1. Client Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Alexander Vance"
                className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="client@example.com"
                className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+92 300 5550194"
                className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
            </div>
          </div>
        </div>

        {/* 2. Delivery Address */}
        <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-8 space-y-5">
          <h2 className="font-luxury text-xl text-[#101010] pb-3 border-b border-[#E8DFD2]">
            2. Delivery Destination
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                Street Address & Suite *
              </label>
              <input
                type="text"
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House 14, Street 8, Gulberg III"
                className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                City *
              </label>
              <input
                type="text"
                required
                value={shippingCity}
                onChange={(e) => setShippingCity(e.target.value)}
                placeholder="Lahore"
                className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                Province / State
              </label>
              <input
                type="text"
                value={shippingState}
                onChange={(e) => setShippingState(e.target.value)}
                placeholder="Punjab"
                className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                Postal Code *
              </label>
              <input
                type="text"
                required
                value={shippingPostalCode}
                onChange={(e) => setShippingPostalCode(e.target.value)}
                placeholder="54660"
                className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                Country *
              </label>
              <input
                type="text"
                required
                value={shippingCountry}
                onChange={(e) => setShippingCountry(e.target.value)}
                className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                Calligraphy Gift Note or Courier Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Include a personal message for complimentary gold-foil gift card..."
                className="w-full px-4 py-3 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
            </div>
          </div>
        </div>

        {/* 3. Payment Method */}
        <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-8 space-y-4">
          <h2 className="font-luxury text-xl text-[#101010] pb-3 border-b border-[#E8DFD2]">
            3. Payment Method
          </h2>

          <div className="space-y-3">
            {availableMethods.map((method) => {
              const Icon = method.icon;
              const selected = paymentMethod === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={`w-full text-left p-4 border flex items-start gap-4 transition-all ${
                    selected
                      ? "bg-[#101010] text-[#F8F5EF] border-[#101010]"
                      : "bg-[#F8F5EF]/60 text-[#101010] border-[#E8DFD2] hover:border-[#C8A96B]"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mt-0.5 shrink-0 ${
                      selected ? "text-[#C8A96B]" : "text-[#A68648]"
                    }`}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{method.label}</span>
                      {selected && <Check className="w-4 h-4 text-[#C8A96B]" />}
                    </div>
                    <p
                      className={`text-xs mt-1 ${
                        selected ? "text-[#E8DFD2]/80" : "text-[#101010]/65"
                      }`}
                    >
                      {method.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Order Summary */}
      <div className="lg:col-span-5">
        <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 sm:p-8 space-y-6 lg:sticky lg:top-28">
          <h2 className="font-luxury text-2xl text-[#101010] pb-3 border-b border-[#E8DFD2]">
            Order Summary
          </h2>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.sizeLabel}`}
                className="flex gap-3.5 items-center"
              >
                <div className="relative w-16 h-20 bg-[#101010] shrink-0 overflow-hidden border border-[#E8DFD2]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-luxury text-base text-[#101010] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#101010]/60">
                    {item.sizeLabel} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold">
                  {formatPrice(
                    item.price * item.quantity,
                    settings.currencySymbol
                  )}
                </span>
              </div>
            ))}
          </div>

          {/* Discount Coupon */}
          <div className="pt-4 border-t border-[#E8DFD2] space-y-2">
            <label className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-semibold">
              <Tag className="w-3.5 h-3.5 text-[#C8A96B]" /> Privilege Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="e.g. ZEXORA15"
                className="flex-1 px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-xs uppercase tracking-wider"
              />
              <button
                type="button"
                disabled={validatingCoupon}
                onClick={handleApplyCoupon}
                className="px-5 py-2.5 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors"
              >
                {validatingCoupon ? "..." : "Apply"}
              </button>
            </div>
            {couponError && (
              <p className="text-xs text-red-700">{couponError}</p>
            )}
            {appliedCoupon && (
              <p className="text-xs text-emerald-800 flex items-center justify-between">
                <span>
                  Applied <strong>{appliedCoupon.code}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponInput("");
                  }}
                  className="underline text-[#101010]/60"
                >
                  Remove
                </button>
              </p>
            )}
          </div>

          {/* Totals */}
          <div className="pt-4 border-t border-[#E8DFD2] space-y-2.5 text-sm">
            <div className="flex justify-between text-[#101010]/75">
              <span>Subtotal</span>
              <span>{formatPrice(cartSubtotal, settings.currencySymbol)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-800">
                <span>Privilege Discount</span>
                <span>
                  -{formatPrice(discountAmount, settings.currencySymbol)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#101010]/75">
              <span>White-Glove Courier</span>
              <span>
                {shippingCost === 0 ? (
                  <span className="text-[#A68648] font-semibold">
                    Complimentary
                  </span>
                ) : (
                  formatPrice(shippingCost, settings.currencySymbol)
                )}
              </span>
            </div>
            {taxAmount > 0 && (
              <div className="flex justify-between text-[#101010]/75">
                <span>Estimated Tax ({settings.taxRatePercent}%)</span>
                <span>{formatPrice(taxAmount, settings.currencySymbol)}</span>
              </div>
            )}
            <div className="pt-3 border-t border-[#E8DFD2] flex justify-between items-baseline">
              <span className="font-luxury text-lg text-[#101010]">Total</span>
              <span className="font-luxury text-2xl font-semibold text-[#101010]">
                {formatPrice(finalTotal, settings.currencySymbol)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-[#C8A96B] hover:bg-[#dec48e] text-[#101010] text-xs uppercase tracking-[0.24em] font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <Lock className="w-4 h-4" />
            {submitting ? "Confirming Acquisition..." : "Complete Order"}
          </button>
        </div>
      </div>
    </form>
  );
}
