import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-inter",
});

export const metadata = {
  title: "COCO N CURRY — Admin Panel",
  description: "Admin Panel for COCO N CURRY Digital Menu & Food Ordering Platform",
  icons: {
    icon: "/admin/images/logo-circle.png",
    shortcut: "/admin/images/logo-circle.png",
    apple: "/admin/images/logo-circle.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} antialiased bg-[#F4F6F3] text-black`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
