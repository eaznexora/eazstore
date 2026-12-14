"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { LogOut, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { canAccessPage } from "@/lib/permissions";
import { adminAssetPath } from "@/lib/api";

const figmaCircleButtonStyle = {
  background: "linear-gradient(180deg, #E5E5E5 0%, #EEEFED 65%, #FFFFFF 100%)",
  border: "0.5px solid rgba(0, 0, 0, 0.07)",
  boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09), inset 0px 1px 1px #FFFFFF",
  backdropFilter: "blur(2px)",
  WebkitBackdropFilter: "blur(2px)",
};

const MENU_ITEMS = [
  {
    key: "categories",
    id: "categories",
    label: "Categories",
    href: "/categories",
    icon: adminAssetPath("/icons/category.svg"),
  },
  {
    key: "special-items",
    id: "special-items",
    label: "Special Items",
    href: "/special-items",
    icon: adminAssetPath("/icons/special.svg"),
  },
  {
    key: "banners",
    id: "banners",
    label: "Banners",
    href: "/banners",
    icon: adminAssetPath("/icons/banner.svg"),
  },
  {
    key: "profile",
    id: "profile",
    label: "Profile",
    href: "/profile",
    Icon: Users,
  },
  {
    key: "settings",
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: adminAssetPath("/icons/settings.svg"),
  },
];

export default function MobileHeader() {
  const { admin, logout } = useAuth();
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const closeTimerRef = useRef(null);
  const profilePopoverRef = useRef(null);

  const visibleMenuItems = MENU_ITEMS.filter((item) =>
    canAccessPage(admin, item.key)
  );

  const openMenu = () => {
    setIsProfileOpen(false);
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    });
  };

  const closeMenu = () => {
    setIsVisible(false);
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      setIsMounted(false);
      closeTimerRef.current = null;
    }, 220);
  };

  useEffect(() => {
    if (isMounted) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, [isMounted]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (
        profilePopoverRef.current &&
        !profilePopoverRef.current.contains(e.target)
      ) {
        setIsProfileOpen(false);
      }
    };
    if (isProfileOpen) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isProfileOpen]);

  return (
    <>
      <header className="md:hidden relative flex items-center justify-between w-full h-[50px]">
        <div className="w-[138px] h-[50px] flex items-center shrink-0">
          <img
            src={adminAssetPath("/images/logo-text.png")}
            alt="COCO N CURRY"
            className="w-[138px] h-[50px] object-contain"
          />
        </div>

        <div className="flex items-center gap-[15px]">
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={isVisible}
            onClick={openMenu}
            style={figmaCircleButtonStyle}
            className="w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer active:scale-[0.97] active:opacity-85 transition-[transform,opacity] duration-[120ms] ease-out"
          >
            <img
              src={adminAssetPath("/icons/buttons/hamburger.svg")}
              alt="Menu"
              className="w-[20px] h-[16px]"
            />
          </button>

          <div ref={profilePopoverRef} className="relative">
            <button
              type="button"
              aria-label="Account profile"
              aria-expanded={isProfileOpen}
              onClick={() => setIsProfileOpen((prev) => !prev)}
              style={figmaCircleButtonStyle}
              className="w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer active:scale-[0.97] active:opacity-85 transition-[transform,opacity] duration-[120ms] ease-out"
            >
              <img
                src={adminAssetPath("/icons/buttons/profile.svg")}
                alt="Profile"
                className="w-[24px] h-[24px]"
              />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 top-[58px] w-[225px] z-[950] rounded-[22px] bg-white/95 backdrop-blur-xl border border-[#E5E7EB] shadow-[0_12px_32px_rgba(0,0,0,0.16)] p-3.5 flex flex-col gap-2.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-semibold text-[#021B17] truncate">
                    {admin?.name || "Admin User"}
                  </span>
                  <span className="text-[12px] text-[#606060] truncate">
                    {admin?.email || ""}
                  </span>
                  {admin?.role && (
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#0088FF] bg-[#0088FF]/10 px-2 py-0.5 rounded-full w-fit capitalize">
                      <ShieldCheck className="w-3 h-3" />
                      {admin.isMaster ? "Master Admin" : admin.role.replace("_", " ")}
                    </span>
                  )}
                </div>

                <div className="border-t border-[#E6E6E6]" />

                {canAccessPage(admin, "profile") && (
                  <Link
                    href="/profile"
                    onClick={() => setIsProfileOpen(false)}
                    className="w-full h-[34px] rounded-[12px] bg-[#F4F6F3] hover:bg-[#E7ECE8] text-[#32433B] text-[13px] font-medium flex items-center justify-center gap-1.5"
                  >
                    <Users className="w-4 h-4" />
                    <span>Customer Directory</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={logout}
                  className="w-full h-[36px] rounded-[14px] bg-[#FF383C]/10 hover:bg-[#FF383C]/15 text-[#D92D20] text-[13.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hamburger Liquid Glass Menu Popup */}
      {isMounted && (
        <>
          <div
            aria-hidden="true"
            onClick={closeMenu}
            style={{
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              backgroundColor: "rgba(255, 255, 255, 0.18)",
              opacity: isVisible ? 1 : 0,
              pointerEvents: isVisible ? "auto" : "none",
              transition: "opacity 0.28s ease",
            }}
            className="fixed inset-0 z-[999]"
          />

          <div className="fixed inset-x-0 top-0 mx-auto w-full max-w-[430px] z-[1000] pointer-events-none">
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Navigation Menu"
              style={{
                background:
                  "linear-gradient(0deg, rgba(191, 191, 191, 0.1), rgba(191, 191, 191, 0.1)), rgba(255, 255, 255, 0.78)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                boxShadow:
                  "1.25px 0px 0px -0.75px #DBDBDB, -1.25px 0px 0px -0.75px #DBDBDB, 0px 0px 0px 0.5px #DBDBDB, 0px 8px 48px rgba(0, 0, 0, 0.25), inset 0px 40px 10px -40px rgba(40, 40, 40, 0.15), inset 0px -40px 10px -40px rgba(40, 40, 40, 0.15)",
                borderRadius: "34px",
                transformOrigin: "calc(100% - 25px) 25px",
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "scale(1)" : "scale(0.82)",
                pointerEvents: isVisible ? "auto" : "none",
                transition: isVisible
                  ? "transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease-out"
                  : "transform 0.22s cubic-bezier(0.4, 0, 1, 1), opacity 0.18s ease-in",
              }}
              className="absolute right-[12px] top-[12px] box-border w-[314px] h-auto py-[10px] flex flex-col items-end isolate"
            >
              <div className="w-[314px] h-[50px] px-[16px] flex flex-row justify-between items-center gap-[10px] z-[1]">
                <img
                  src={adminAssetPath("/images/logo-text.png")}
                  alt="COCO N CURRY"
                  className="w-[138px] h-[50px] object-contain"
                />

                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={closeMenu}
                  className="w-[50px] h-[50px] rounded-[48px] bg-[rgba(109,109,119,0.3)] flex justify-center items-center cursor-pointer shrink-0 active:scale-[0.97] active:opacity-85 transition-[transform,opacity] duration-[120ms] ease-out"
                >
                  <img
                    src={adminAssetPath("/icons/buttons/cross.svg")}
                    alt="Close"
                    className="w-[18px] h-[18px] object-contain"
                  />
                </button>
              </div>

              <nav className="w-[314px] h-auto px-[16px] pb-1 flex flex-col items-center z-[2]">
                <div className="w-[282px] h-[21px] px-[8px] py-[10px] flex justify-center items-center">
                  <div className="w-[266px] h-[1px] bg-[#E6E6E6]" />
                </div>

                {visibleMenuItems.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={closeMenu}
                    className="box-border w-[282px] h-[40px] pl-[6px] pr-[8px] gap-[6px] flex flex-row items-center justify-between cursor-pointer active:scale-[0.97] active:opacity-85 transition-[transform,opacity] duration-[120ms] ease-out"
                  >
                    <div className="flex flex-row items-center gap-[8px] flex-1 min-w-0">
                      {item.Icon ? (
                        <item.Icon className="w-[20px] h-[20px] text-[#1A1A1A] shrink-0" />
                      ) : (
                        <img
                          src={item.icon}
                          alt={item.label}
                          className="w-[20px] h-[20px] object-contain shrink-0"
                        />
                      )}
                      <span className="font-normal text-[17px] leading-[20px] tracking-[-0.43px] text-[#1A1A1A] truncate">
                        {item.label}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className="w-[7.5px] h-[7.5px] border-t-[1.8px] border-r-[1.8px] border-[#1A1A1A] rotate-45 shrink-0 mr-[1px]"
                    />
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </>
      )}
    </>
  );
}
