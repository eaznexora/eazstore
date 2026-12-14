"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { useAuth } from "@/context/AuthContext";
import {
  canAccessPage,
  getFirstAllowedHref,
  getPageKeyForPath,
} from "@/lib/permissions";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { admin, isAuthenticated, isLoading } = useAuth();
  const [clockLabel, setClockLabel] = useState({ date: "", time: "" });

  const currentPageKey = getPageKeyForPath(pathname);
  const isAuthorized = canAccessPage(admin, currentPageKey);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
      return;
    }
    if (!isLoading && isAuthenticated && !isAuthorized) {
      router.replace(getFirstAllowedHref(admin));
    }
  }, [isLoading, isAuthenticated, isAuthorized, admin, router]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockLabel({
        date: now.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        time: now.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      });
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  if (isLoading || !isAuthenticated || !isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F4F6F3] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 text-[#0088FF] animate-spin" />
          <span className="text-[13px] font-medium text-[#606060]">
            {!isAuthorized && isAuthenticated
              ? "Redirecting to allowed workspace..."
              : "Verifying session..."}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F3] overflow-x-clip">
      {/* Top macOS-Style Menu Bar (Tablet & Desktop) */}
      <header
        style={{
          background: "#F0F0F0",
          backdropFilter: "blur(13.6px)",
          WebkitBackdropFilter: "blur(13.6px)",
        }}
        className="hidden md:flex fixed top-0 left-0 right-0 z-[800] h-[45px] pt-[10px] pr-[20px] pb-[11px] pl-[10px] justify-between items-center"
      >
        <div className="w-full max-w-[1512px] mx-auto flex justify-between items-center">
          <span className="font-bold text-[13px] leading-[16px] text-[#232020] pt-[4px] pr-[9px] pb-[4px] pl-[11px]">
            Eaz Store
          </span>

          <div className="flex items-center gap-[8px] font-medium text-[13.1px] leading-[16px] text-[#232020]">
            <span>{clockLabel.date}</span>
            <span>{clockLabel.time}</span>
          </div>
        </div>
      </header>

      {/* Tablet/Desktop Frame | Mobile Passthrough */}
      <div className="md:max-w-[1512px] md:mx-auto md:px-[16px] lg:px-[20px] md:flex md:flex-row md:items-start md:gap-[16px] lg:gap-[9px]">
        <DesktopSidebar />
        <div className="flex-1 min-w-0 md:pt-[62px] md:pb-[32px]">{children}</div>
      </div>

      {/* Mobile Floating Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
}
