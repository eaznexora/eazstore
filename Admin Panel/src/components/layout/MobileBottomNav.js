"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminAssetPath } from "@/lib/api";

const LEFT_TABS = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/",
    icon: adminAssetPath("/nav pill/dashboard.svg"),
    isWhiteDefault: true,
    iconSize: "w-[24px] h-[24px]",
  },
  {
    id: "menu",
    label: "Menu",
    href: "/menu",
    icon: adminAssetPath("/nav pill/menu.svg"),
    isWhiteDefault: false,
    iconSize: "w-[24px] h-[20px]",
  },
  {
    id: "analytics",
    label: "Analytics",
    href: "/analytics",
    icon: adminAssetPath("/nav pill/analytics.svg"),
    isWhiteDefault: false,
    iconSize: "w-[24px] h-[14px]",
  },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  if (pathname.startsWith("/menu/add")) {
    return null;
  }

  const isOrdersActive = pathname.startsWith("/orders");
  const activeLeftIndex = isOrdersActive
    ? -1
    : LEFT_TABS.findIndex((tab) =>
        tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href)
      );

  const indicatorIndex = activeLeftIndex >= 0 ? activeLeftIndex : 0;

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-[16px] left-1/2 -translate-x-1/2 z-[900] w-full max-w-[398px] px-0 h-[74px] flex flex-row items-center justify-between gap-[10px]"
    >
      {/* Left Main Navigation Pill (3-Tab Container) */}
      <div
        style={{
          background: "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          boxShadow:
            "0px 4px 16px rgba(0, 0, 0, 0.12), inset 0px 1px 1px #FFFFFF",
        }}
        className="relative w-[314px] h-[74px] p-[5px] rounded-[100px] flex flex-row items-center justify-between shrink-0"
      >
        {/* Sliding Active Blue Pill Indicator */}
        <span
          aria-hidden="true"
          style={{
            width: "calc((100% - 10px) / 3)",
            transform: `translateX(${indicatorIndex * 100}%)`,
            opacity: activeLeftIndex >= 0 ? 1 : 0,
            transition:
              "transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), width 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease",
          }}
          className="absolute top-[5px] left-[5px] h-[64px] rounded-[100px] bg-[#0084FF] z-[1] pointer-events-none"
        />

        {/* 3 Tab Items */}
        {LEFT_TABS.map((tab, idx) => {
          const isActive = idx === activeLeftIndex;
          const iconFilter = tab.isWhiteDefault
            ? isActive
              ? "none"
              : "brightness(0)"
            : isActive
              ? "brightness(0) invert(1)"
              : "none";

          return (
            <Link
              key={tab.id}
              href={tab.href}
              className="flex-1 h-[64px] relative z-[2] flex flex-col justify-center items-center gap-[4px] cursor-pointer select-none active:scale-[0.96] transition-transform duration-[120ms] ease-out"
            >
              <div className="w-[24px] h-[24px] flex items-center justify-center">
                <img
                  src={tab.icon}
                  alt={tab.label}
                  style={{
                    filter: iconFilter,
                    transition: "filter 0.25s ease",
                  }}
                  className={`${tab.iconSize} object-contain`}
                />
              </div>

              <span
                style={{
                  color: isActive ? "#FFFFFF" : "#000000",
                  transition: "color 0.25s ease",
                }}
                className="font-medium text-[12px] leading-[15px] text-center"
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Right Detached Circular Button (Orders) */}
      <Link
        href="/orders"
        style={{
          background: isOrdersActive ? "#0084FF" : "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          boxShadow:
            "0px 4px 16px rgba(0, 0, 0, 0.12), inset 0px 1px 1px #FFFFFF",
          transition: "background-color 0.28s ease",
        }}
        className="w-[74px] h-[74px] rounded-full shrink-0 flex flex-col justify-center items-center gap-[4px] cursor-pointer select-none active:scale-[0.96]"
      >
        <div className="w-[24px] h-[24px] flex items-center justify-center">
          <img
            src={adminAssetPath("/nav pill/orders.svg")}
            alt="Orders"
            style={{
              filter: isOrdersActive ? "brightness(0) invert(1)" : "none",
              transition: "filter 0.25s ease",
            }}
            className="w-[22px] h-[24px] object-contain"
          />
        </div>

        <span
          style={{
            color: isOrdersActive ? "#FFFFFF" : "#000000",
            transition: "color 0.25s ease",
          }}
          className="font-medium text-[12px] leading-[15px] text-center"
        >
          Orders
        </span>
      </Link>
    </nav>
  );
}
