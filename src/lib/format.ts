export function formatPrice(amount: number, symbol = "PKR "): string {
  const prefix = symbol === "$" ? "PKR " : symbol;
  return `${prefix}${Math.round(amount).toLocaleString("en-US")}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function computeDiscountPercent(
  price: number,
  originalPrice?: number | null
): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function generateOrderIdentifiers(): {
  orderNumber: string;
  trackingCode: string;
} {
  const rand4 = Math.floor(1000 + Math.random() * 9000);
  const rand5 = Math.floor(10000 + Math.random() * 90000);
  const yr = new Date().getFullYear();
  return {
    orderNumber: `ZX-${yr}-${rand4}`,
    trackingCode: `ZEX-TRK-${rand5}`,
  };
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
