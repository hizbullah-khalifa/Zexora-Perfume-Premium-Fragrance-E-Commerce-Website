import bcrypt from "bcryptjs";
import type {
  BannerDTO,
  CategorySummaryDTO,
  ProductDTO,
  SiteSettingsDTO,
} from "./types";
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  type SeedCoupon,
  type SeedOrderRecord,
} from "./seed-catalog";

export interface KvCustomerRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  addressLine1: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string;
  totalSpent: number;
  ordersCount: number;
  createdAt: string;
}

export interface KvMessageRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: "NEW" | "READ" | "REPLIED";
  createdAt: string;
}

export interface KvDatabaseState {
  settings: SiteSettingsDTO;
  categories: CategorySummaryDTO[];
  banners: BannerDTO[];
  products: ProductDTO[];
  coupons: SeedCoupon[];
  orders: SeedOrderRecord[];
  customers: KvCustomerRecord[];
  messages: KvMessageRecord[];
  adminPasswordHash: string;
}

const KV_STATE_KEY = "zexora:db:v1";

export function hasUpstashKv(): boolean {
  return Boolean(
    process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
  );
}

async function kvCommand<T = unknown>(args: unknown[]): Promise<T | null> {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Upstash KV HTTP ${res.status}`);
  }
  const data = (await res.json()) as { result: T };
  return data.result;
}

function buildInitialState(): KvDatabaseState {
  // Set ADMIN_INITIAL_PASSWORD in Vercel to avoid a password in source code.
  const initialPassword =
    process.env.ADMIN_INITIAL_PASSWORD || "ZexoraAdmin2026!";
  const defaultHash = bcrypt.hashSync(initialPassword, 10);
  const customers: KvCustomerRecord[] = INITIAL_ORDERS.map((o) => ({
    id: o.customerId || `cust-${o.id}`,
    fullName: o.customerName,
    email: o.customerEmail,
    phone: o.customerPhone,
    addressLine1: o.shippingAddress,
    city: o.shippingCity,
    state: o.shippingState,
    postalCode: o.shippingPostalCode,
    country: o.shippingCountry,
    totalSpent: o.totalAmount,
    ordersCount: 1,
    createdAt: o.createdAt,
  }));

  return {
    settings: {
      ...DEFAULT_SITE_SETTINGS,
      storageProvider: hasUpstashKv() ? "UPSTASH_KV" : "LOCAL",
    },
    categories: INITIAL_CATEGORIES,
    banners: INITIAL_BANNERS,
    products: INITIAL_PRODUCTS,
    coupons: INITIAL_COUPONS,
    orders: INITIAL_ORDERS,
    customers,
    messages: [],
    adminPasswordHash: defaultHash,
  };
}

// Next.js signals "this route must be dynamic" by throwing an error with this
// digest. It must pass through instead of being caught and logged.
function isNextDynamicError(err: unknown): boolean {
  const digest = (err as { digest?: unknown } | null)?.digest;
  return (
    typeof digest === "string" && digest.startsWith("DYNAMIC_SERVER_USAGE")
  );
}

let inMemoryFallback: KvDatabaseState | null = null;
let lastKvReadFailed = false;

export async function getKvState(): Promise<KvDatabaseState> {
  if (hasUpstashKv()) {
    try {
      const raw = await kvCommand<string | null>(["GET", KV_STATE_KEY]);
      if (raw && typeof raw === "string") {
        lastKvReadFailed = false;
        return JSON.parse(raw) as KvDatabaseState;
      }
      const seeded = buildInitialState();
      await kvCommand(["SET", KV_STATE_KEY, JSON.stringify(seeded)]);
      lastKvReadFailed = false;
      return seeded;
    } catch (err) {
      // Let Next.js handle its own dynamic-rendering signal.
      if (isNextDynamicError(err)) throw err;

      lastKvReadFailed = true;
      console.error("Upstash KV read error, falling back to memory:", err);
    }
  }

  if (!inMemoryFallback) {
    inMemoryFallback = buildInitialState();
  }
  return inMemoryFallback;
}

export async function saveKvState(state: KvDatabaseState): Promise<void> {
  // If the last read failed, `state` is seed data, not your real data.
  // Saving it would overwrite real products and orders in Upstash.
  if (hasUpstashKv() && lastKvReadFailed) {
    throw new Error(
      "Upstash read failed earlier; refusing to save so real data isn't overwritten. Try again."
    );
  }
  inMemoryFallback = state;
  if (hasUpstashKv()) {
    await kvCommand(["SET", KV_STATE_KEY, JSON.stringify(state)]);
  }
}

export async function kvStoreMedia(
  filename: string,
  mimeType: string,
  base64Data: string
): Promise<boolean> {
  if (!hasUpstashKv()) return false;
  await kvCommand([
    "SET",
    `zexora:media:${filename}`,
    JSON.stringify({ mimeType, base64Data }),
  ]);
  return true;
}

export async function kvGetMedia(
  filename: string
): Promise<{ mimeType: string; base64Data: string } | null> {
  if (!hasUpstashKv()) return null;
  const raw = await kvCommand<string | null>(["GET", `zexora:media:${filename}`]);
  if (!raw || typeof raw !== "string") return null;
  return JSON.parse(raw) as { mimeType: string; base64Data: string };
}
