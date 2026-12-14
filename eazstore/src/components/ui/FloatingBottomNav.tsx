"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { RESTAURANT_INFO } from "@/data/ramadanData";
import { useOrder } from "@/context/OrderContext";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { X, MapPin, Phone, MessageCircle, Clock, ShoppingBag } from "lucide-react";

export type NavTab = "home" | "menu" | "cart" | "orders" | "account" | "timetable" | "dua";

interface FloatingBottomNavProps {
  activeTabOverride?: NavTab;
  cartCount?: number;
}

export const FloatingBottomNav: React.FC<FloatingBottomNavProps> = ({
  activeTabOverride,
  cartCount,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItemsCount } = useOrder();
  const effectiveCartCount = cartCount !== undefined ? cartCount : totalItemsCount;

  const [localActiveTab, setLocalActiveTab] = useState<NavTab | null>(null);
  const [showAccountModal, setShowAccountModal] = useState<boolean>(false);
  const [showCartModal, setShowCartModal] = useState<boolean>(false);
  const [isNavVisible, setIsNavVisible] = useState<boolean>(true);
  const lastScrollY = useRef<number>(0);

  useBodyScrollLock(showAccountModal || showCartModal);

  // Lightweight rAF scroll-down hide & scroll-up reveal
  useEffect(() => {
    let ticking = false;

    const updateScroll = () => {
      const currentY = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const isNearBottom = currentY + winHeight >= docHeight - 40;
      const delta = currentY - lastScrollY.current;

      if (currentY <= 60 || isNearBottom) {
        setIsNavVisible((prev) => {
          if (!prev) {
            window.dispatchEvent(
              new CustomEvent("qissa-nav-visibility", { detail: { visible: true } })
            );
          }
          return true;
        });
        lastScrollY.current = currentY;
      } else if (Math.abs(delta) >= 10) {
        const nextVisible = delta < 0;
        setIsNavVisible((prev) => {
          if (prev !== nextVisible) {
            window.dispatchEvent(
              new CustomEvent("qissa-nav-visibility", {
                detail: { visible: nextVisible },
              })
            );
          }
          return nextVisible;
        });
        lastScrollY.current = currentY;
      }

      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Derive active tab from override, local interaction, or route path
  let currentTab: "home" | "menu" | "cart" | "account" = "home";

  if (activeTabOverride) {
    if (activeTabOverride === "timetable" || activeTabOverride === "dua") {
      currentTab = "menu";
    } else if (activeTabOverride === "orders" || activeTabOverride === "cart") {
      currentTab = "cart";
    } else {
      currentTab = activeTabOverride;
    }
  } else if (localActiveTab) {
    if (localActiveTab === "timetable" || localActiveTab === "dua") {
      currentTab = "menu";
    } else if (localActiveTab === "orders" || localActiveTab === "cart") {
      currentTab = "cart";
    } else {
      currentTab = localActiveTab;
    }
  } else if (pathname === "/menu" || pathname === "/timetable" || pathname === "/duas") {
    currentTab = "menu";
  } else if (pathname === "/orders") {
    currentTab = "cart";
  } else if (pathname === "/profile") {
    currentTab = "account";
  } else {
    currentTab = "home";
  }

  const handleTabClick = (tab: "home" | "menu" | "cart" | "account") => {
    setLocalActiveTab(tab);

    if (tab === "home") {
      if (pathname === "/") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        router.push("/");
      }
    } else if (tab === "menu") {
      if (pathname === "/menu") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        router.push("/menu");
      }
    } else if (tab === "cart") {
      if (pathname === "/orders") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        router.push("/orders");
      }
    } else if (tab === "account") {
      if (pathname === "/profile") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        router.push("/profile");
      }
    }
  };

  return (
    <>
      {/* Hidden Inline SVG Filter for True Curved-Lens iOS 26 Edge Displacement */}
      <svg
        className="hidden pointer-events-none absolute w-0 h-0 overflow-hidden"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter
            id="liquid-glass-lens"
            x="-5%"
            y="-5%"
            width="110%"
            height="110%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href="/coco-n-curry/images/liquid-glass-lens-map.png"
              result="lensMap"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="lensMap"
              scale="18"
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
          </filter>
        </defs>
      </svg>

      {/* ========================================================= */}
      {/* 1. AUTHENTIC iOS 26 LIQUID GLASS DOCK (363px × 75px)       */}
      {/* ========================================================= */}
      <nav
        aria-label="Bottom Navigation Dock"
        className={`fixed bottom-[calc(12px+env(safe-area-inset-bottom,0px))] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-32px)] sm:w-[calc(100%-40px)] max-w-[390px] h-[75px] select-none ${
          isNavVisible
            ? "translate-y-0 opacity-100 pointer-events-auto transition-all duration-[350ms] ease-[cubic-bezier(0.34,1.45,0.64,1)]"
            : "translate-y-[120%] opacity-0 pointer-events-none transition-all duration-300 ease-out"
        }`}
      >
        {/* Outer Capsule Container (Exact Figma Rectangle 34 CSS) */}
        <div
          className="relative w-full h-[75px] rounded-[25px] px-[10px] py-[12px] flex flex-row justify-between items-center isolate overflow-hidden"
          style={{
            background: "rgba(245, 245, 245, 0.22)",
            border: "1px solid #DDDADA",
            boxShadow:
              "0px 10px 25px rgba(0, 0, 0, 0.14), inset 0px 1.25px 0.25px rgba(40, 40, 40, 0.45), inset 0px -1.25px 0.25px rgba(40, 40, 40, 0.45), inset 0px 18px 10px -16px rgba(40, 40, 40, 0.35), inset 0px -18px 10px -16px rgba(40, 40, 40, 0.35)",
            backdropFilter: "url(#liquid-glass-lens) blur(0.6px) saturate(145%)",
            WebkitBackdropFilter: "blur(0.6px) saturate(145%)",
          }}
        >
          {/* ========================================================= */}
          {/* 2. FOUR 51px × 51px SQUIRCLE BUTTONS                     */}
          {/* ========================================================= */}
          <div className="relative z-10 w-full h-full flex items-center justify-between">
            {/* Tab 1 — Home (51px × 51px, rounded-[15px]) */}
            <button
              type="button"
              onClick={() => handleTabClick("home")}
              aria-label="Home"
              className="w-[51px] h-[51px] rounded-[15px] flex items-center justify-center cursor-pointer active:scale-90 transition-all duration-200"
              style={
                currentTab === "home"
                  ? {
                      background: "linear-gradient(180deg, #1BB29E 0%, #016766 100%)",
                      border: "0.5px solid rgba(255, 255, 255, 0.11)",
                      boxShadow: "inset 0px 2px 1.8px #71E1CC",
                    }
                  : {
                      background: "#A6A6A6",
                      border: "0.5px solid rgba(255, 255, 255, 0.11)",
                      boxShadow: "inset 0px 2px 1.8px #FFFFFF",
                    }
              }
            >
              <svg
                width="51"
                height="51"
                viewBox="0 0 51 51"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={
                  currentTab === "home"
                    ? "drop-shadow-[0px_1px_1.6px_rgba(0,0,0,0.25)]"
                    : ""
                }
                aria-hidden="true"
              >
                <path
                  d="M26.9467 13.3814C26.8233 13.2609 26.6768 13.1653 26.5155 13.1C26.3542 13.0348 26.1813 13.0012 26.0067 13.0012C25.8321 13.0012 25.6591 13.0348 25.4978 13.1C25.3365 13.1653 25.19 13.2609 25.0667 13.3814L14.3867 23.7801C14.2631 23.9015 14.1653 24.0456 14.099 24.204C14.0326 24.3623 13.999 24.5319 14 24.703V36.4015C14 37.8314 15.2 39.0012 16.6667 39.0012H20.6667C21.4 39.0012 22 38.4163 22 37.7014V28.6025H30V37.7014C30 38.4163 30.6 39.0012 31.3333 39.0012H35.3333C36.8 39.0012 38 37.8314 38 36.4015V24.703C38 24.352 37.8533 24.0271 37.6133 23.7801L26.9467 13.3814Z"
                  fill="white"
                />
              </svg>
            </button>

            {/* Tab 2 — Menu (51px × 51px, rounded-[15px]) */}
            <button
              type="button"
              onClick={() => handleTabClick("menu")}
              aria-label="Menu"
              className="w-[51px] h-[51px] rounded-[15px] flex items-center justify-center cursor-pointer active:scale-90 transition-all duration-200"
              style={
                currentTab === "menu"
                  ? {
                      background: "linear-gradient(180deg, #1BB29E 0%, #016766 100%)",
                      border: "0.5px solid rgba(255, 255, 255, 0.11)",
                      boxShadow: "inset 0px 2px 1.8px #71E1CC",
                    }
                  : {
                      background: "#A6A6A6",
                      border: "0.5px solid rgba(255, 255, 255, 0.11)",
                      boxShadow: "inset 0px 2px 1.8px #FFFFFF",
                    }
              }
            >
              <svg
                width="51"
                height="51"
                viewBox="0 0 51 51"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={
                  currentTab === "menu"
                    ? "drop-shadow-[0px_1px_1.6px_rgba(0,0,0,0.25)]"
                    : ""
                }
                aria-hidden="true"
              >
                <path
                  d="M14.2581 15.5012C13.5609 15.5012 13 16.0414 13 16.7128V19.1358C13 19.8072 13.5609 20.3474 14.2581 20.3474H16.7742C17.4714 20.3474 18.0323 19.8072 18.0323 19.1358V16.7128C18.0323 16.0414 17.4714 15.5012 16.7742 15.5012H14.2581ZM22.2258 16.3089C21.298 16.3089 20.5484 17.0308 20.5484 17.9243C20.5484 18.8178 21.298 19.5397 22.2258 19.5397H37.3226C38.2504 19.5397 39 18.8178 39 17.9243C39 17.0308 38.2504 16.3089 37.3226 16.3089H22.2258ZM22.2258 24.3858C21.298 24.3858 20.5484 25.1077 20.5484 26.0012C20.5484 26.8947 21.298 27.6166 22.2258 27.6166H37.3226C38.2504 27.6166 39 26.8947 39 26.0012C39 25.1077 38.2504 24.3858 37.3226 24.3858H22.2258ZM22.2258 32.4628C21.298 32.4628 20.5484 33.1846 20.5484 34.0781C20.5484 34.9717 21.298 35.6935 22.2258 35.6935H37.3226C38.2504 35.6935 39 34.9717 39 34.0781C39 33.1846 38.2504 32.4628 37.3226 32.4628H22.2258ZM13 24.7897V27.2128C13 27.8842 13.5609 28.4243 14.2581 28.4243H16.7742C17.4714 28.4243 18.0323 27.8842 18.0323 27.2128V24.7897C18.0323 24.1183 17.4714 23.5781 16.7742 23.5781H14.2581C13.5609 23.5781 13 24.1183 13 24.7897ZM14.2581 31.6551C13.5609 31.6551 13 32.1952 13 32.8666V35.2897C13 35.9611 13.5609 36.5012 14.2581 36.5012H16.7742C17.4714 36.5012 18.0323 35.9611 18.0323 35.2897V32.8666C18.0323 32.1952 17.4714 31.6551 16.7742 31.6551H14.2581Z"
                  fill="white"
                />
              </svg>
            </button>

            {/* Tab 3 — Order Summary (51px × 51px, rounded-[15px] relative) */}
            <button
              type="button"
              onClick={() => handleTabClick("cart")}
              aria-label="Order Summary"
              title="Order Summary"
              className="w-[51px] h-[51px] rounded-[15px] relative flex items-center justify-center cursor-pointer active:scale-90 transition-all duration-200"
              style={
                currentTab === "cart"
                  ? {
                      background: "linear-gradient(180deg, #1BB29E 0%, #016766 100%)",
                      border: "0.5px solid rgba(255, 255, 255, 0.11)",
                      boxShadow: "inset 0px 2px 1.8px #71E1CC",
                    }
                  : {
                      background: "#A6A6A6",
                      border: "0.5px solid rgba(255, 255, 255, 0.11)",
                      boxShadow: "inset 0px 2px 1.8px #FFFFFF",
                    }
              }
            >
              <svg
                width="51"
                height="51"
                viewBox="0 0 51 51"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={
                  currentTab === "cart"
                    ? "drop-shadow-[0px_1px_1.6px_rgba(0,0,0,0.25)]"
                    : ""
                }
                aria-hidden="true"
              >
                <path
                  d="M20.8889 13.0012H31.1111C32.8055 13.0012 34.4306 13.6861 35.6287 14.9051C36.8269 16.1241 37.5 17.7774 37.5 19.5014V37.7019C37.4999 37.9234 37.4441 38.1412 37.3381 38.3346C37.232 38.5281 37.0791 38.6907 36.8938 38.8072C36.7086 38.9236 36.4972 38.9899 36.2797 38.9999C36.0622 39.0099 35.8458 38.9631 35.6511 38.8641L31.1111 36.5553L26.5712 38.8641C26.3938 38.9543 26.1983 39.0012 26 39.0012C25.8017 39.0012 25.6062 38.9543 25.4288 38.8641L20.8889 36.5553L16.3489 38.8641C16.1542 38.9631 15.9378 39.0099 15.7203 38.9999C15.5028 38.9899 15.2914 38.9236 15.1062 38.8072C14.9209 38.6907 14.768 38.5281 14.662 38.3346C14.5559 38.1412 14.5001 37.9234 14.5 37.7019V19.5014C14.5 17.7774 15.1731 16.1241 16.3713 14.9051C17.5694 13.6861 19.1945 13.0012 20.8889 13.0012ZM20.8889 18.2014C20.55 18.2014 20.225 18.3383 19.9854 18.5821C19.7457 18.8259 19.6111 19.1566 19.6111 19.5014C19.6111 19.8462 19.7457 20.1769 19.9854 20.4207C20.225 20.6645 20.55 20.8014 20.8889 20.8014H31.1111C31.45 20.8014 31.775 20.6645 32.0146 20.4207C32.2543 20.1769 32.3889 19.8462 32.3889 19.5014C32.3889 19.1566 32.2543 18.8259 32.0146 18.5821C31.775 18.3383 31.45 18.2014 31.1111 18.2014H20.8889ZM20.8889 23.4015C20.55 23.4015 20.225 23.5385 19.9854 23.7823C19.7457 24.0261 19.6111 24.3567 19.6111 24.7015C19.6111 25.0463 19.7457 25.377 19.9854 25.6208C20.225 25.8646 20.55 26.0016 20.8889 26.0016H31.1111C31.45 26.0016 31.775 25.8646 32.0146 25.6208C32.2543 25.377 32.3889 25.0463 32.3889 24.7015C32.3889 24.3567 32.2543 24.0261 32.0146 23.7823C31.775 23.5385 31.45 23.4015 31.1111 23.4015H20.8889ZM20.8889 28.6016C20.55 28.6016 20.225 28.7386 19.9854 28.9824C19.7457 29.2262 19.6111 29.5569 19.6111 29.9017C19.6111 30.2465 19.7457 30.5771 19.9854 30.8209C20.225 31.0647 20.55 31.2017 20.8889 31.2017H26C26.3389 31.2017 26.6639 31.0647 26.9035 30.8209C27.1432 30.5771 27.2778 30.2465 27.2778 29.9017C27.2778 29.5569 27.1432 29.2262 26.9035 28.9824C26.6639 28.7386 26.3389 28.6016 26 28.6016H20.8889Z"
                  fill="white"
                />
              </svg>

              {/* Optional Subtle Cart Counter Badge */}
              {effectiveCartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#1BB29E] text-white text-[11px] font-bold flex items-center justify-center border-2 border-white shadow-sm">
                  {effectiveCartCount}
                </span>
              )}
            </button>

            {/* Tab 4 — Account (51px × 51px, rounded-[15px]) */}
            <button
              type="button"
              onClick={() => handleTabClick("account")}
              aria-label="Account Profile"
              className="w-[51px] h-[51px] rounded-[15px] flex items-center justify-center cursor-pointer active:scale-90 transition-all duration-200"
              style={
                currentTab === "account"
                  ? {
                      background: "linear-gradient(180deg, #1BB29E 0%, #016766 100%)",
                      border: "0.5px solid rgba(255, 255, 255, 0.11)",
                      boxShadow: "inset 0px 2px 1.8px #71E1CC",
                    }
                  : {
                      background: "#A6A6A6",
                      border: "0.5px solid rgba(255, 255, 255, 0.11)",
                      boxShadow: "inset 0px 2px 1.8px #FFFFFF",
                    }
              }
            >
              <svg
                width="51"
                height="51"
                viewBox="0 0 51 51"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={
                  currentTab === "account"
                    ? "drop-shadow-[0px_1px_1.6px_rgba(0,0,0,0.25)]"
                    : ""
                }
                aria-hidden="true"
              >
                <path
                  d="M26 13.0012C24.4087 13.0012 22.8826 13.6248 21.7574 14.7348C20.6321 15.8447 20 17.3502 20 18.9199C20 20.4896 20.6321 21.995 21.7574 23.105C22.8826 24.215 24.4087 24.8385 26 24.8385C27.5913 24.8385 29.1174 24.215 30.2426 23.105C31.3679 21.995 32 20.4896 32 18.9199C32 17.3502 31.3679 15.8447 30.2426 14.7348C29.1174 13.6248 27.5913 13.0012 26 13.0012ZM14 36.0419C14 33.6873 14.9482 31.4292 16.636 29.7642C18.3239 28.0993 20.6131 27.1639 23 27.1639H29C31.3869 27.1639 33.6761 28.0993 35.364 29.7642C37.0518 31.4292 38 33.6873 38 36.0419C38 36.8268 37.6839 37.5795 37.1213 38.1345C36.5587 38.6894 35.7957 39.0012 35 39.0012H17C16.2044 39.0012 15.4413 38.6894 14.8787 38.1345C14.3161 37.5795 14 36.8268 14 36.0419Z"
                  fill="white"
                />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* ========================================================= */}
      {/* 3. INTERACTIVE CART / ORDERS MODAL                        */}
      {/* ========================================================= */}
      {showCartModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setShowCartModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-[30px] p-6 text-[#1A3026] overflow-hidden"
            style={{
              background: "rgba(255, 255, 255, 0.92)",
              backdropFilter: "blur(20px) saturate(180%)",
              WebkitBackdropFilter: "blur(20px) saturate(180%)",
              border: "1px solid rgba(255, 255, 255, 0.8)",
              boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
            }}
          >
            <button
              onClick={() => setShowCartModal(false)}
              aria-label="Close cart dialog"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4 text-[#1A3026]" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <ShoppingBag className="w-5 h-5 text-[#165F52]" />
              <h3 className="text-xl font-bold font-serif text-[#094339]">
                Your Orders & Cart
              </h3>
            </div>

            <p className="text-[13px] text-[#32433B]/80 mb-5 leading-relaxed">
              Ready to enjoy our freshly prepared dishes? Place your order directly via WhatsApp or browse our full digital menu.
            </p>

            <div className="space-y-2.5">
              <button
                onClick={() => {
                  setShowCartModal(false);
                  router.push("/menu");
                }}
                className="w-full py-3 rounded-full bg-[#32433B] hover:bg-[#25322c] text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                Browse Full Menu
              </button>

              <a
                href={RESTAURANT_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-full bg-[#165F52] hover:bg-[#124e43] text-white text-[14px] font-medium flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>Order via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. INTERACTIVE ACCOUNT / RESTAURANT PROFILE MODAL          */}
      {/* ========================================================= */}
      {showAccountModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setShowAccountModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-[30px] p-6 text-[#1A3026] overflow-hidden"
            style={{
              background: "rgba(255, 255, 255, 0.92)",
              backdropFilter: "blur(20px) saturate(180%)",
              WebkitBackdropFilter: "blur(20px) saturate(180%)",
              border: "1px solid rgba(255, 255, 255, 0.8)",
              boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
            }}
          >
            <button
              onClick={() => setShowAccountModal(false)}
              aria-label="Close profile dialog"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4 text-[#1A3026]" />
            </button>

            <div className="mb-4">
              <span className="text-[11px] font-semibold tracking-widest text-[#B89223] uppercase">
                Restaurant & Grill
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#0B3B2B] mt-0.5">
                QïSSA
              </h3>
              <p className="text-[13px] text-[#32433B]/80 mt-1 leading-snug">
                {RESTAURANT_INFO.tagline}
              </p>
            </div>

            <div className="space-y-3 my-4 text-[13px] text-[#1A3026]/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#165F52] shrink-0 mt-0.5" />
                <span>{RESTAURANT_INFO.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#165F52] shrink-0" />
                <span>{RESTAURANT_INFO.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#165F52] shrink-0" />
                <span>Daily Service: 7:00 AM – 12:00 AM (Dine-in & 30-Min Delivery)</span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={RESTAURANT_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-full bg-[#165F52] hover:bg-[#124e43] text-white font-medium text-[13.5px] flex items-center justify-center gap-2 shadow-md transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>Contact via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingBottomNav;
