import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/store-queries";
import { revalidateStorefront } from "@/lib/revalidate";

export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const current = await getSiteSettings();

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const updated = {
        ...current,
        ...body,
        id: "default",
      };
      state.settings = updated;
      await saveKvState(state);
      revalidateStorefront();
      return NextResponse.json({ settings: updated });
    }

    const updated = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {
        brandName: body.brandName !== undefined ? String(body.brandName) : undefined,
        tagline: body.tagline !== undefined ? String(body.tagline) : undefined,
        creativeCredit: body.creativeCredit !== undefined ? String(body.creativeCredit) : undefined,
        heroHeadline: body.heroHeadline !== undefined ? String(body.heroHeadline) : undefined,
        heroSubheadline: body.heroSubheadline !== undefined ? String(body.heroSubheadline) : undefined,
        heroImageUrl: body.heroImageUrl !== undefined ? String(body.heroImageUrl) : undefined,
        storyHeadline: body.storyHeadline !== undefined ? String(body.storyHeadline) : undefined,
        storySubheadline: body.storySubheadline !== undefined ? String(body.storySubheadline) : undefined,
        storyBody: body.storyBody !== undefined ? String(body.storyBody) : undefined,
        storyImageUrl: body.storyImageUrl !== undefined ? String(body.storyImageUrl) : undefined,
        atelierLocation: body.atelierLocation !== undefined ? String(body.atelierLocation) : undefined,
        contactEmail: body.contactEmail !== undefined ? String(body.contactEmail) : undefined,
        contactPhone: body.contactPhone !== undefined ? String(body.contactPhone) : undefined,
        contactAddress: body.contactAddress !== undefined ? String(body.contactAddress) : undefined,
        boutiqueHours: body.boutiqueHours !== undefined ? String(body.boutiqueHours) : undefined,
        instagramUrl: body.instagramUrl !== undefined ? String(body.instagramUrl) : undefined,
        whatsappNumber: body.whatsappNumber !== undefined ? String(body.whatsappNumber) : undefined,
        currencySymbol: body.currencySymbol !== undefined ? String(body.currencySymbol) : undefined,
        currencyCode: body.currencyCode !== undefined ? String(body.currencyCode) : undefined,
        freeShippingThreshold:
          body.freeShippingThreshold !== undefined
            ? Number(body.freeShippingThreshold)
            : undefined,
        standardShippingRate:
          body.standardShippingRate !== undefined
            ? Number(body.standardShippingRate)
            : undefined,
        taxRatePercent:
          body.taxRatePercent !== undefined ? Number(body.taxRatePercent) : undefined,
        codEnabled: body.codEnabled !== undefined ? Boolean(body.codEnabled) : undefined,
        onlineCardEnabled:
          body.onlineCardEnabled !== undefined ? Boolean(body.onlineCardEnabled) : undefined,
        bankTransferEnabled:
          body.bankTransferEnabled !== undefined ? Boolean(body.bankTransferEnabled) : undefined,
        bankInstructions:
          body.bankInstructions !== undefined ? String(body.bankInstructions) : undefined,
        storageProvider:
          body.storageProvider !== undefined ? String(body.storageProvider) : undefined,
        seoTitle: body.seoTitle !== undefined ? String(body.seoTitle) : undefined,
        seoDescription: body.seoDescription !== undefined ? String(body.seoDescription) : undefined,
        seoKeywords: body.seoKeywords !== undefined ? String(body.seoKeywords) : undefined,
        ogImageUrl: body.ogImageUrl !== undefined ? String(body.ogImageUrl) : undefined,
      },
      create: {
        ...current,
        ...body,
        id: "default",
      },
    });

    revalidateStorefront();
    return NextResponse.json({ settings: updated });
  } catch (error) {
    console.error("PATCH /api/settings error:", error);
    return NextResponse.json({ error: "Failed to update site settings." }, { status: 500 });
  }
}
