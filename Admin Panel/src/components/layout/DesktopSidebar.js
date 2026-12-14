"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { canAccessPage } from "@/lib/permissions";

const SIDEBAR_GROUPS = [
  {
    type: "links",
    items: [
      { key: "dashboard", label: "Dashboard", href: "/" },
      { key: "menu", label: "Menu", href: "/menu" },
      { key: "categories", label: "Categories", href: "/categories" },
    ],
  },
  {
    type: "section",
    title: "Favorites",
    items: [
      { key: "special-items", label: "Special Items", href: "/special-items" },
      { key: "analytics", label: "Analytics", href: "/analytics" },
      { key: "orders", label: "Orders", href: "/orders" },
    ],
  },
  {
    type: "section",
    title: "Manage",
    items: [
      { key: "banners", label: "Banners", href: "/banners" },
      { key: "profile", label: "Profile", href: "/profile" },
      { key: "settings", label: "Settings", href: "/settings" },
    ],
  },
];

export default function DesktopSidebar() {
  const pathname = usePathname();
  const { admin, logout } = useAuth();
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const accountMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setIsAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <aside className="hidden md:flex sticky top-0 h-screen max-h-screen overflow-hidden shrink-0 w-[210px] lg:w-[238px] pt-[58px] pb-[14px]">
      <div
        style={{
          background: "rgba(242, 240, 240, 0.67)",
          border: "0.5px solid #E2E2E2",
          backdropFilter: "blur(4.6px)",
          WebkitBackdropFilter: "blur(4.6px)",
        }}
        className="w-full h-full flex flex-col justify-between overflow-hidden pb-2 rounded-[25px]"
      >
        <div className="flex flex-col gap-[4px]">
          {/* Compact Top Profile Header */}
          <div
            ref={accountMenuRef}
            style={{ background: "rgba(255, 255, 255, 0.45)" }}
            className="relative w-full h-[68px] py-[5px] flex flex-col items-center justify-center gap-[4px] shrink-0 rounded-t-[25px]"
          >
            <div
              style={{
                background: "linear-gradient(180deg, #A9BCE1 0%, #7983BE 100%)",
              }}
              className="w-[34px] h-[34px] rounded-full flex items-center justify-center shrink-0"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M12 14C7.58172 14 4 16.6863 4 20C4 20.5523 4.44772 21 5 21H19C19.5523 21 20 20.5523 20 20C20 16.6863 16.4183 14 12 14Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>

            <button
              type="button"
              onClick={() => setIsAccountOpen((prev) => !prev)}
              aria-expanded={isAccountOpen}
              className="max-w-[190px] px-3 h-[24px] bg-white border-[0.5px] border-[#E7E7E7] rounded-[53px] flex justify-center items-center gap-[5px] cursor-pointer active:scale-[0.98] transition-transform duration-[150ms] ease-out"
            >
              <span className="font-medium text-[13.5px] leading-[17px] tracking-[-0.23px] text-black truncate">
                {admin?.name || "Admin User"}
              </span>
              <span
                aria-hidden="true"
                className={`w-[5px] h-[5px] border-t-[1.5px] border-r-[1.5px] border-[rgba(60,60,67,0.35)] shrink-0 transition-transform ${
                  isAccountOpen ? "rotate-[135deg]" : "rotate-45"
                }`}
              />
            </button>

            {isAccountOpen && (
              <div className="absolute top-[72px] left-3 right-3 z-30 bg-white/95 backdrop-blur-xl border border-[#E5E7EB] rounded-[18px] p-3 shadow-lg flex flex-col gap-2">
                <div className="flex flex-col gap-0.5 px-1">
                  <span className="text-[13px] font-semibold text-[#021B17] truncate">
                    {admin?.name || "Admin"}
                  </span>
                  <span className="text-[11.5px] text-[#606060] truncate">
                    {admin?.email || ""}
                  </span>
                  {admin?.role && (
                    <span className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-medium text-[#0088FF] bg-[#0088FF]/10 px-2 py-0.5 rounded-full w-fit capitalize">
                      <ShieldCheck className="w-3 h-3" />
                      {admin.isMaster
                        ? "Master Admin"
                        : admin.role.replace("_", " ")}
                    </span>
                  )}
                </div>
                <div className="border-t border-[#E6E6E6]" />
                {canAccessPage(admin, "profile") && (
                  <Link
                    href="/profile"
                    onClick={() => setIsAccountOpen(false)}
                    className="w-full h-[30px] px-2.5 rounded-[10px] bg-[#F4F6F3] hover:bg-[#E7ECE8] text-[#32433B] text-[12.5px] font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Customer Directory</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="w-full h-[30px] px-2.5 rounded-[10px] bg-[#FF383C]/10 hover:bg-[#FF383C]/15 text-[#D92D20] text-[12.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

          {/* Compact Navigation List (zero scrollbars even on 720px screens) */}
          <nav
            aria-label="Desktop Sidebar Navigation"
            className="w-full px-[12px] lg:px-[14px] flex flex-col"
          >
            {SIDEBAR_GROUPS.map((group, groupIndex) => {
              const visibleItems = group.items.filter((item) =>
                canAccessPage(admin, item.key)
              );
              if (visibleItems.length === 0) return null;

              return (
                <div
                  key={group.title || `group-${groupIndex}`}
                  className="flex flex-col"
                >
                  {group.type === "section" && (
                    <div className="pt-[7px] pb-[2px] pl-[10px] font-bold text-[11.5px] leading-[14px] text-[#727272]">
                      {group.title}
                    </div>
                  )}

                  {visibleItems.map((item) => {
                    const isActive =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        style={{
                          transition:
                            "background-color 0.18s ease, transform 0.15s ease",
                        }}
                        className={`w-full h-[29px] px-[12px] rounded-[38px] flex items-center font-medium text-[14px] leading-[17px] text-[#1A1A1A] cursor-pointer active:scale-[0.98] ${
                          isActive ? "bg-[#F2F2F2]" : "hover:bg-[#F2F2F2]/60"
                        }`}
                      >
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Bottom Compact Logout Action */}
        <div className="px-[12px] lg:px-[14px] pt-1.5 border-t border-[#E2E2E2]/70 shrink-0">
          <button
            type="button"
            onClick={logout}
            className="w-full h-[30px] px-[12px] rounded-[38px] flex items-center gap-2 font-medium text-[13.5px] text-[#D92D20] hover:bg-[#FF383C]/10 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
