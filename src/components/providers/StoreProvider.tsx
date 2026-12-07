"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, ProductDTO, SiteSettingsDTO } from "@/lib/types";

interface StoreContextValue {
  settings: SiteSettingsDTO;
  cart: CartItem[];
  wishlist: ProductDTO[];
  cartOpen: boolean;
  wishlistOpen: boolean;
  searchOpen: boolean;
  quickViewProduct: ProductDTO | null;
  toastMessage: string | null;
  cartCount: number;
  cartSubtotal: number;
  setCartOpen: (open: boolean) => void;
  setWishlistOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setQuickViewProduct: (product: ProductDTO | null) => void;
  addToCart: (item: CartItem, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: string, sizeLabel: string, qty: number) => void;
  removeFromCart: (productId: string, sizeLabel: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: ProductDTO) => void;
  isInWishlist: (productId: string) => boolean;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "zexora_cart_v1";
const WISHLIST_STORAGE_KEY = "zexora_wishlist_v1";

export function StoreProvider({
  children,
  settings,
}: {
  children: React.ReactNode;
  settings: SiteSettingsDTO;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<ProductDTO[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart) setCart(JSON.parse(savedCart));
        const savedWish = localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (savedWish) setWishlist(JSON.parse(savedWish));
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const addToCart = (item: CartItem, openDrawer = true) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.productId === item.productId && c.sizeLabel === item.sizeLabel
      );
      if (idx >= 0) {
        const next = [...prev];
        const nextQty = Math.min(item.maxStock || 20, next[idx].quantity + item.quantity);
        next[idx] = { ...next[idx], quantity: nextQty };
        return next;
      }
      return [...prev, item];
    });
    if (openDrawer) {
      setCartOpen(true);
    } else {
      showToast(`${item.name} (${item.sizeLabel}) added to your bag.`);
    }
  };

  const updateCartQuantity = (productId: string, sizeLabel: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, sizeLabel);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.sizeLabel === sizeLabel
          ? { ...item, quantity: Math.min(item.maxStock || 20, qty) }
          : item
      )
    );
  };

  const removeFromCart = (productId: string, sizeLabel: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.sizeLabel === sizeLabel))
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (product: ProductDTO) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        showToast(`${product.name} removed from wishlist.`);
        return prev.filter((p) => p.id !== product.id);
      }
      showToast(`${product.name} saved to your wishlist.`);
      return [product, ...prev];
    });
  };

  const isInWishlist = (productId: string) => wishlist.some((p) => p.id === productId);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => Number(cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        settings,
        cart,
        wishlist,
        cartOpen,
        wishlistOpen,
        searchOpen,
        quickViewProduct,
        toastMessage,
        cartCount,
        cartSubtotal,
        setCartOpen,
        setWishlistOpen,
        setSearchOpen,
        setQuickViewProduct,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
