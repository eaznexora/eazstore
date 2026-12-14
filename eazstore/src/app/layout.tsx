import type { Metadata, Viewport } from "next";
import "./globals.css";
import LiquidGlassFilter from "@/components/ui/LiquidGlassFilter";
import { OrderProvider } from "@/context/OrderContext";
import { ProfileProvider } from "@/context/ProfileContext";
import { StoreDataProvider } from "@/context/StoreDataContext";
import StoreClosedBanner from "@/components/ui/StoreClosedBanner";
import { PageTransitionWrapper } from "@/components/ui/PageTransitionWrapper";

const DEFAULT_SEO_TITLE =
  "COCO N CURRY | Digital Menu & Online Ordering";
const DEFAULT_SEO_DESCRIPTION =
  "Explore COCO N CURRY's fresh Indian, Arabic, Indo-Chinese & Continental menu. Order online for fast delivery.";

export async function generateMetadata(): Promise<Metadata> {
  let seoTitle = DEFAULT_SEO_TITLE;
  let seoDescription = DEFAULT_SEO_DESCRIPTION;
  let storeName = "COCO N CURRY";

  try {
    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");
    const storeSlug = process.env.NEXT_PUBLIC_STORE_SLUG || "coco-n-curry";

    const res = await fetch(
      `${apiBase}/store?store=${encodeURIComponent(storeSlug)}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(2500),
      }
    );

    if (res.ok) {
      const data = await res.json();
      if (data?.store?.seoTitle) {
        seoTitle = String(data.store.seoTitle).trim() || DEFAULT_SEO_TITLE;
      }
      if (data?.store?.seoDescription) {
        seoDescription =
          String(data.store.seoDescription).trim() || DEFAULT_SEO_DESCRIPTION;
      }
      if (data?.store?.storeName) {
        storeName = String(data.store.storeName).trim() || storeName;
      }
    }
  } catch {
    // Fallback cleanly to defaults if backend is unreachable during SSR/build
  }

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: [
      storeName,
      "COCO N CURRY",
      "Barsha Heights Restaurant",
      "Biryani Barsha Heights Dubai",
      "Arabic Mandi Dubai",
      "Charcoal Grill Dubai",
      "COCO N CURRY Digital Menu",
    ],
    icons: {
      icon: "/coco-n-curry/images/logo-circle.png",
      shortcut: "/coco-n-curry/images/logo-circle.png",
      apple: "/coco-n-curry/images/logo-circle.png",
    },
    authors: [{ name: storeName }],
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      siteName: storeName,
      type: "website",
      images: [
        {
          url: "/coco-n-curry/images/chicken-biryani.jpg",
          width: 1200,
          height: 630,
          alt: seoTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      images: ["/coco-n-curry/images/chicken-biryani.jpg"],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0A2E24",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#F4F6F3] sm:bg-[#061F17] text-[#1A3026] antialiased selection:bg-emerald-900 selection:text-white">
        {/* Global SVG displacement & optical light-bending filter */}
        <LiquidGlassFilter />

        {/* Ambient desktop backdrop lighting */}
        <div
          className="fixed inset-0 pointer-events-none opacity-20 hidden md:block"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 30%, rgba(18, 78, 59, 0.45) 0%, transparent 50%),
                              radial-gradient(circle at 80% 70%, rgba(212, 175, 55, 0.15) 0%, transparent 45%)`,
          }}
          aria-hidden="true"
        />

        {/* Desktop Centered Mobile-First Frame (100% full width on mobile, 430px on sm+) */}
        <div className="relative min-h-screen flex justify-center w-full">
          <main className="w-full sm:max-w-[430px] min-h-screen relative overflow-x-clip bg-[#F4F6F3] sm:shadow-[0_0_80px_rgba(0,0,0,0.65)] flex flex-col">
            <StoreDataProvider>
              <ProfileProvider>
                <OrderProvider>
                  <StoreClosedBanner />
                  <PageTransitionWrapper>{children}</PageTransitionWrapper>
                </OrderProvider>
              </ProfileProvider>
            </StoreDataProvider>
          </main>
        </div>
      </body>
    </html>
  );
}
