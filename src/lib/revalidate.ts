import { revalidatePath } from "next/cache";

export function revalidateStorefront(productSlug?: string) {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/shop");
    revalidatePath("/collections");
    revalidatePath("/about");
    revalidatePath("/contact");
    revalidatePath("/sitemap.xml");
    if (productSlug) {
      revalidatePath(`/products/${productSlug}`);
    }
  } catch {
    // No-op in script environments outside Next request lifecycle
  }
}
