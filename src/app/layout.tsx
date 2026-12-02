import type { Metadata, Viewport } from "next";
import "./globals.css";
import LiquidGlassFilter from "@/components/ui/LiquidGlassFilter";
import { OrderProvider } from "@/context/OrderContext";
import { ProfileProvider } from "@/context/ProfileContext";
import { PageTransitionWrapper } from "@/components/ui/PageTransitionWrapper";

export const metadata: Metadata = {
  title: "Qissa Restaurant & Grill — Ramadan Timetable & Luxury Storefront",
  description:
    "Explore Qissa's exclusive Ramadan collection, live prayer and Iftar countdown, authentic charcoal grills, and daily Ramadan duas in Dubai, UAE.",
  keywords: [
    "Qissa Restaurant",
    "Ramadan Timetable Dubai",
    "Iftar Dubai",
    "Sehri Dubai",
    "Charcoal Grill Dubai",
    "Ramadan Mubarak 1448",
  ],
  authors: [{ name: "Qissa Restaurant & Grill" }],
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
