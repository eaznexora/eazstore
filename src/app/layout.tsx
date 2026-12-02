import type { Metadata, Viewport } from "next";
import "./globals.css";
import LiquidGlassFilter from "@/components/ui/LiquidGlassFilter";
import { OrderProvider } from "@/context/OrderContext";
import { ProfileProvider } from "@/context/ProfileContext";
import { PageTransitionWrapper } from "@/components/ui/PageTransitionWrapper";

export const metadata: Metadata = {
  title:
    "Qissa Restaurant & Grill — Authentic Biryani, Mandi & Kebabs in Barsha Heights",
  description:
    "Order fresh, flavorful Biryani, Arabic Mandi, charcoal grills, and local favorites from Qissa Restaurant & Grill in Barsha Heights, Dubai. Fast 30-minute free delivery straight to your door.",
  keywords: [
    "Qissa Restaurant & Grill",
    "Barsha Heights Restaurant",
    "Biryani Barsha Heights Dubai",
    "Arabic Mandi Dubai",
    "Charcoal Grill Dubai",
    "Qissa Digital Menu",
  ],
  authors: [{ name: "Qissa Restaurant & Grill" }],
  openGraph: {
    title: "Qissa Restaurant & Grill — Digital Menu & Fast Ordering",
    description:
      "Craving authentic Biryani, Arabic Mandi, or freshly grilled kebabs in Barsha Heights? Browse the Qissa digital menu and order in seconds with free 30-min delivery.",
    siteName: "Qissa Restaurant & Grill",
    type: "website",
    images: [
      {
        url: "/qissa/images/chicken-biryani.jpg",
        width: 1200,
        height: 630,
        alt: "Qissa Restaurant & Grill — Authentic Biryani, Mandi & Kebabs in Barsha Heights",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Qissa Restaurant & Grill — Barsha Heights, Dubai",
    description:
      "Explore Qissa's full menu of Biryani, Arabic Mandi, curries, snacks & chai. Order online for free 30-minute delivery across Barsha Heights.",
    images: ["/qissa/images/chicken-biryani.jpg"],
  },
};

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
            <ProfileProvider>
              <OrderProvider>
                <PageTransitionWrapper>{children}</PageTransitionWrapper>
              </OrderProvider>
            </ProfileProvider>
          </main>
        </div>
      </body>
    </html>
  );
}
