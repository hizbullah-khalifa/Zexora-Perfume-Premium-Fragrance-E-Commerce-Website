import type { Metadata } from "next";
import { Playfair_Display, Manrope } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/store-queries";
import { StoreProvider } from "@/components/providers/StoreProvider";

// Reads settings from the store on every request, so skip static pre-rendering.
// This also removes the DYNAMIC_SERVER_USAGE errors from the build log.
export const dynamic = "force-dynamic";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

// Change the number to force browsers to reload the favicon after you replace logo.png
const ICON_VERSION = "2";
const ICON_URL = `/logo.png?v=${ICON_VERSION}`;

// "ZEXORA PERFUME" or "zexora perfume" -> "Zexora Perfume"
function toTitleCase(text: string) {
  return text
    .toLowerCase()
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const brandName = toTitleCase(settings.brandName);

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seoTitle,
      template: `%s | ${brandName}`,
    },
    description: settings.seoDescription,
    keywords: settings.seoKeywords.split(",").map((k) => k.trim()),
    icons: {
      icon: [{ url: ICON_URL, type: "image/png" }],
      shortcut: ICON_URL,
      apple: ICON_URL,
    },
    alternates: {
      canonical: "/",
    },
    verification: {
      google: "TxgSXLMu5zlf3ihJNr8psrStRSXph5Kt7q3DZV7O0_U",
    },
    openGraph: {
      type: "website",
      siteName: brandName,
      title: settings.seoTitle,
      description: settings.seoDescription,
      images: [
        {
          url: settings.ogImageUrl || "/images/hero-obsidian-gold.jpg",
          width: 1408,
          height: 768,
          alt: brandName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoTitle,
      description: settings.seoDescription,
      images: [settings.ogImageUrl || "/images/hero-obsidian-gold.jpg"],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8F5EF] text-[#101010] font-sans">
        <StoreProvider settings={settings}>{children}</StoreProvider>
      </body>
    </html>
  );
}
