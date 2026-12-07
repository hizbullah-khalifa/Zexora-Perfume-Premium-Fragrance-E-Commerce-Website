"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import type { ProductDTO, ReviewDTO } from "@/lib/types";
import { formatDateShort, formatPrice } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";
import { ProductCard } from "./ProductCard";

export function ProductDetailView({
  product,
  relatedProducts,
}: {
  product: ProductDTO;
  relatedProducts: ProductDTO[];
}) {
  const router = useRouter();
  const { settings, addToCart, toggleWishlist, isInWishlist, showToast } =
    useStore();

  const images = product.images.length
    ? product.images
    : [
        {
          id: "default",
          url: "/images/noir-oud-imperial.jpg",
          alt: product.name,
          sortOrder: 0,
          isPrimary: true,
        },
      ];

  const defaultVariantIdx = Math.max(
    0,
    product.variants.findIndex((v) => v.volumeMl === 100)
  );

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(defaultVariantIdx);
  const [quantity, setQuantity] = useState(1);

  // Reviews live state
  const [reviews, setReviews] = useState<ReviewDTO[]>(product.reviews || []);
  const [ratingAvg, setRatingAvg] = useState<number>(product.rating);
  const [reviewCount, setReviewCount] = useState<number>(product.reviewCount);
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewEmail, setReviewEmail] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const activeVariant = product.variants[selectedVariantIdx] || product.variants[0];
  const price = activeVariant ? activeVariant.price : product.price;
  const originalPrice = activeVariant
    ? activeVariant.originalPrice
    : product.originalPrice;
  const stock = activeVariant ? activeVariant.stock : product.stock;
  const sku = activeVariant ? activeVariant.sku : product.sku;
  const liked = isInWishlist(product.id);

  const handleAddToBag = (navigateToCheckout = false) => {
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: images[0].url,
        variantId: activeVariant?.id,
        sizeLabel: activeVariant?.sizeLabel || "100 ml",
        price,
        originalPrice,
        quantity,
        maxStock: stock,
      },
      !navigateToCheckout
    );
    if (navigateToCheckout) {
      router.push("/checkout");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewTitle.trim() || !reviewComment.trim()) {
      showToast("Please complete your name, headline, and review.");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName: reviewAuthor,
          authorEmail: reviewEmail,
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to submit review.");

      const newRev: ReviewDTO = data.review;
      const nextReviews = [newRev, ...reviews];
      setReviews(nextReviews);
      const nextCount = nextReviews.length;
      const nextAvg = Number(
        (
          nextReviews.reduce((s, r) => s + r.rating, 0) / nextCount
        ).toFixed(1)
      );
      setReviewCount(nextCount);
      setRatingAvg(nextAvg);
      setReviewAuthor("");
      setReviewEmail("");
      setReviewTitle("");
      setReviewComment("");
      showToast("Thank you. Your fragrance review has been published.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to publish review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-10 lg:py-16">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#101010]/55 mb-8"
      >
        <Link href="/" className="hover:text-[#101010]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#101010]">
          Shop All
        </Link>
        {product.categories[0] && (
          <>
            <span>/</span>
            <Link
              href={`/collections/${product.categories[0].slug}`}
              className="hover:text-[#101010]"
            >
              {product.categories[0].name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#A68648] font-semibold">{product.name}</span>
      </nav>

      {/* Main Split Editorial Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left: Large Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <motion.div
            key={images[selectedImageIdx]?.url}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="relative aspect-[3/4] w-full bg-[#101010] border border-[#E8DFD2] overflow-hidden"
          >
            <Image
              src={images[selectedImageIdx]?.url || images[0].url}
              alt={images[selectedImageIdx]?.alt || product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            {product.discountPercent > 0 && (
              <span className="absolute top-5 left-5 px-3 py-1.5 bg-[#C8A96B] text-[#101010] text-xs font-bold uppercase tracking-[0.2em]">
                Save {product.discountPercent}%
              </span>
            )}
          </motion.div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(i)}
                  className={`relative aspect-[3/4] bg-[#101010] overflow-hidden border transition-all ${
                    selectedImageIdx === i
                      ? "border-[#C8A96B] ring-1 ring-[#C8A96B]"
                      : "border-[#E8DFD2] opacity-65 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt || `${product.name} view ${i + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Editorial Details & Purchase Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <span className="text-[11px] uppercase tracking-[0.26em] text-[#A68648] font-semibold">
                {product.concentration} · {product.fragranceFamily}
              </span>
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 text-xs text-[#101010]"
              >
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= Math.round(ratingAvg)
                          ? "fill-[#C8A96B] text-[#C8A96B]"
                          : "text-[#E8DFD2]"
                      }`}
                    />
                  ))}
                </div>
                <span className="font-semibold">{ratingAvg.toFixed(1)}</span>
                <span className="text-[#101010]/55">({reviewCount} reviews)</span>
              </a>
            </div>

            <h1 className="font-luxury text-4xl sm:text-5xl text-[#101010] leading-tight">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="text-base text-[#101010]/70 mt-2">
                {product.subtitle}
              </p>
            )}
          </div>

          {/* Price + Stock */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-[#E8DFD2]">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-semibold text-[#101010]">
                {formatPrice(price, settings.currencySymbol)}
              </span>
              {originalPrice && originalPrice > price && (
                <span className="text-base text-[#101010]/45 line-through">
                  {formatPrice(originalPrice, settings.currencySymbol)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs">
              {stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 font-medium">
                  <Check className="w-3.5 h-3.5" /> In Vault Stock ({stock} left)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-red-800 bg-red-50 border border-red-200 px-3 py-1 font-medium">
                  Currently Out of Stock
                </span>
              )}
            </div>
          </div>

          {/* Description & Editorial Story */}
          <div className="space-y-3 text-sm sm:text-base text-[#101010]/85 leading-relaxed">
            <p>{product.description}</p>
            {product.editorialStory && (
              <p className="text-sm text-[#101010]/70 italic border-l-2 border-[#C8A96B] pl-4">
                {product.editorialStory}
              </p>
            )}
          </div>

          {/* Olfactory Pyramid */}
          <div className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] uppercase tracking-[0.26em] text-[#A68648] font-semibold">
                Olfactory Architecture
              </h2>
              <span className="text-[11px] text-[#101010]/50">SKU: {sku}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-3.5 bg-[#F8F5EF] border border-[#E8DFD2]">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold mb-1.5">
                  Top Notes
                </p>
                <p className="text-xs text-[#101010] leading-relaxed">
                  {product.topNotes.join(", ")}
                </p>
              </div>
              <div className="p-3.5 bg-[#F8F5EF] border border-[#E8DFD2]">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold mb-1.5">
                  Heart Notes
                </p>
                <p className="text-xs text-[#101010] leading-relaxed">
                  {product.heartNotes.join(", ")}
                </p>
              </div>
              <div className="p-3.5 bg-[#F8F5EF] border border-[#E8DFD2]">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#A68648] font-semibold mb-1.5">
                  Base Notes
                </p>
                <p className="text-xs text-[#101010] leading-relaxed">
                  {product.baseNotes.join(", ")}
                </p>
              </div>
            </div>
          </div>

          {/* Bottle Size Selector */}
          {product.variants.length > 0 && (
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] font-semibold mb-3">
                Bottle Size
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {product.variants.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantIdx(i);
                      setQuantity(1);
                    }}
                    className={`p-3.5 text-left border transition-all ${
                      selectedVariantIdx === i
                        ? "bg-[#101010] text-[#F8F5EF] border-[#101010]"
                        : "bg-[#FFFFFF] text-[#101010] border-[#E8DFD2] hover:border-[#C8A96B]"
                    }`}
                  >
                    <span className="block text-xs font-semibold tracking-wider uppercase">
                      {v.sizeLabel}
                    </span>
                    <span
                      className={`block text-xs mt-1 ${
                        selectedVariantIdx === i
                          ? "text-[#C8A96B]"
                          : "text-[#101010]/65"
                      }`}
                    >
                      {formatPrice(v.price, settings.currencySymbol)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to Cart + Buy Now + Wishlist */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-3">
              {/* Quantity Selector */}
              <div className="inline-flex items-center border border-[#E8DFD2] bg-[#FFFFFF] h-13">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center hover:bg-[#F8F5EF]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, stock), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center hover:bg-[#F8F5EF]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={stock <= 0}
                onClick={() => handleAddToBag(false)}
                className="flex-1 h-13 px-6 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Bag
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Save to wishlist"
                className={`w-13 h-13 border flex items-center justify-center transition-colors ${
                  liked
                    ? "bg-[#C8A96B] border-[#C8A96B] text-[#101010]"
                    : "bg-[#FFFFFF] border-[#E8DFD2] hover:border-[#C8A96B]"
                }`}
              >
                <Heart className={`w-5 h-5 ${liked ? "fill-current" : ""}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={stock <= 0}
              onClick={() => handleAddToBag(true)}
              className="w-full h-13 bg-[#C8A96B] hover:bg-[#dec48e] text-[#101010] text-xs uppercase tracking-[0.24em] font-bold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Atelier Guarantees */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#E8DFD2] text-xs text-[#101010]/75">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#C8A96B] shrink-0" />
              <span>Free courier over {formatPrice(settings.freeShippingThreshold, settings.currencySymbol)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C8A96B] shrink-0" />
              <span>Complimentary 2ml sample</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C8A96B] shrink-0" />
              <span>100% Authentic Maison Batch</span>
            </div>
          </div>
        </div>
      </div>

      {/* CUSTOMER REVIEWS SECTION */}
      <section
        id="reviews"
        className="mt-20 pt-16 border-t border-[#E8DFD2] grid grid-cols-1 lg:grid-cols-12 gap-12"
      >
        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#A68648] font-semibold">
              Client Impressions
            </span>
            <h2 className="font-luxury text-3xl text-[#101010] mt-1">
              Verified Reviews
            </h2>
            <div className="flex items-center gap-3 mt-3">
              <span className="font-luxury text-4xl text-[#101010]">
                {ratingAvg.toFixed(1)}
              </span>
              <div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className="w-4 h-4 fill-[#C8A96B] text-[#C8A96B]"
                    />
                  ))}
                </div>
                <p className="text-xs text-[#101010]/60 mt-0.5">
                  Based on {reviewCount} verified impressions
                </p>
              </div>
            </div>
          </div>

          {/* Submit Review Form */}
          <form
            onSubmit={handleReviewSubmit}
            className="bg-[#FFFFFF] border border-[#E8DFD2] p-6 space-y-4"
          >
            <h3 className="font-luxury text-xl text-[#101010]">
              Share Your Experience
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                placeholder="Your Full Name"
                className="px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
              <input
                type="email"
                value={reviewEmail}
                onChange={(e) => setReviewEmail(e.target.value)}
                placeholder="Email (Optional)"
                className="px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-[#101010]/70 mb-1.5">
                Rating
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setReviewRating(val)}
                    aria-label={`Rate ${val} stars`}
                    className="p-1"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        val <= reviewRating
                          ? "fill-[#C8A96B] text-[#C8A96B]"
                          : "text-[#E8DFD2]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              required
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Impression Headline (e.g., Unforgettable evening sillage)"
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
            />

            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Describe the opening notes, longevity, and how it wears on skin..."
              className="w-full px-3.5 py-2.5 bg-[#F8F5EF] border border-[#E8DFD2] focus:border-[#C8A96B] focus:outline-none text-sm"
            />

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-3 bg-[#101010] hover:bg-[#C8A96B] text-[#F8F5EF] hover:text-[#101010] text-xs uppercase tracking-[0.22em] font-semibold transition-colors disabled:opacity-50"
            >
              {submittingReview ? "Publishing..." : "Submit Review"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {reviews.length === 0 ? (
            <div className="p-10 bg-[#FFFFFF] border border-[#E8DFD2] text-center">
              <p className="font-luxury text-xl">Be the First to Review</p>
              <p className="text-sm text-[#101010]/65 mt-1">
                Share your olfactory impression of {product.name}.
              </p>
            </div>
          ) : (
            reviews.map((rev) => (
              <article
                key={rev.id}
                className="p-6 bg-[#FFFFFF] border border-[#E8DFD2] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating
                            ? "fill-[#C8A96B] text-[#C8A96B]"
                            : "text-[#E8DFD2]"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#101010]/50">
                    {formatDateShort(rev.createdAt)}
                  </span>
                </div>

                <h3 className="font-luxury text-lg text-[#101010]">
                  {rev.title}
                </h3>
                <p className="text-sm text-[#101010]/80 leading-relaxed">
                  {rev.comment}
                </p>

                <div className="pt-2 flex items-center gap-2 text-xs text-[#101010]/60">
                  <span className="font-semibold text-[#101010]">
                    {rev.authorName}
                  </span>
                  {rev.verified && (
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#A68648] bg-[#F8F5EF] px-2 py-0.5 border border-[#E8DFD2]">
                      Verified Collector
                    </span>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {/* RELATED FRAGRANCES */}
      {relatedProducts.length > 0 && (
        <section className="mt-24 pt-16 border-t border-[#E8DFD2]">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#A68648] font-semibold">
                Olfactory Pairings
              </span>
              <h2 className="font-luxury text-3xl text-[#101010] mt-1">
                Related Fragrances
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs uppercase tracking-[0.2em] text-[#A68648] hover:text-[#101010]"
            >
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {relatedProducts.map((rel, idx) => (
              <ProductCard key={rel.id} product={rel} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
