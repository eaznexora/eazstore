"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

interface LocateQissaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onViewMenu?: () => void;
}

export const LocateQissaModal: React.FC<LocateQissaModalProps> = ({
  isOpen,
  onClose,
  onViewMenu,
}) => {
  const router = useRouter();
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [shouldRender, setShouldRender] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [imgError, setImgError] = useState<boolean>(false);

  useBodyScrollLock(shouldRender);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
    } else if (shouldRender) {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 190);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const mapUrl = "https://maps.google.com/?q=COCO+N+CURRY+Barsha+Heights+Dubai";

  const handleShare = () => {
    const text = `*COCO N CURRY - Barsha Heights Branch*\nAl Thanyah First - Barsha Heights - Dubai\n\nGoogle Maps Location:\n${mapUrl}`;
    if (navigator.share) {
      navigator.share({ title: "COCO N CURRY Location", text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(mapUrl);
      showToast("Location link copied to clipboard!");
    }
  };

  const handleOpenMaps = () => {
    window.open(mapUrl, "_blank");
  };

  const handleMenuClick = () => {
    handleClose();
    if (onViewMenu) {
      onViewMenu();
    } else {
      router.push("/menu");
    }
  };

  if (!shouldRender) return null;

  return (
    <>
      {/* 1. Backdrop Overlay */}
      <div
        onClick={handleClose}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-black/20 backdrop-blur-[2px] touch-none overscroll-contain transition-opacity duration-200 ${
          isClosing ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* 2. Vertically Centered Modal Container */}
      <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-[16px]">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Locate COCO N CURRY"
          className={`pointer-events-auto w-full max-w-[398px] max-h-[90vh] overflow-y-auto overscroll-contain touch-pan-y no-scrollbar py-[12px] px-[16px] rounded-[34px] flex flex-col relative isolate select-none figma-locate-qissa-glass ${
            isClosing ? "dua-modal-close" : "dua-modal-open"
          }`}
        >
          {/* Toast Notification */}
          {toastMessage && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-[#05352C] text-white text-[12px] font-medium py-1.5 px-4 rounded-full shadow-lg flex items-center gap-1.5 transition-all">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* 1. Top Header Row (h: 50px, flex row justify-between items-center) */}
          <div className="w-full h-[50px] flex flex-row justify-between items-center shrink-0">
            <span className="text-[19px] font-medium text-[#05352C] leading-[22px] tracking-[-0.43px]">
              Locate COCO N CURRY
            </span>

            {/* Right Action Circles (Share & Close) */}
            <div className="flex items-center gap-[10px]">
              {/* Share Button (50px x 50px rounded-full) */}
              <button
                onClick={handleShare}
                aria-label="Share location"
                className="w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                style={{
                  background: "rgba(109, 109, 119, 0.24)",
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1A1A1A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </button>

              {/* Close Button (50px x 50px rounded-full) */}
              <button
                onClick={handleClose}
                aria-label="Close dialog"
                className="w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                style={{
                  background: "rgba(109, 109, 119, 0.3)",
                }}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 17 17"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M12.75 4.25L4.25 12.75M4.25 4.25L12.75 12.75"
                    stroke="#1A1A1A"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* 2. Divider Line */}
          <div className="my-[10px] w-full h-[1px] bg-[#E6E6E6]" />

          {/* 3. Branch Name & Address Block */}
          <div className="w-full flex flex-col gap-[6px] mt-[2px]">
            {/* Branch Title Row */}
            <div className="flex items-center gap-[8px]">
              <div className="w-[18px] h-[22px] flex items-center justify-center shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/coco-n-curry/icons/location.svg"
                  alt=""
                  className="w-[16px] h-[20px] object-contain"
                  aria-hidden="true"
                />
              </div>
              <span className="text-[17px] font-normal leading-[22px] tracking-[-0.43px] text-[#1A1A1A]">
                Barsha Heights Branch
              </span>
            </div>

            {/* Full Street Address */}
            <p className="text-[13.5px] font-normal leading-[18px] text-[#2C2C2C] pl-[26px]">
              Al Thanyah First - Barsha Heights - Dubai
            </p>
          </div>

          {/* 4. Map Preview Card (h: 168px, rounded-[22px]) */}
          <div
            onClick={handleOpenMaps}
            className="mt-[12px] w-full h-[168px] rounded-[22px] overflow-hidden relative border border-black/5 cursor-pointer group shadow-sm"
          >
            {/* Exported Image if present */}
            {!imgError && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src="/coco-n-curry/images/qissa-map.png"
                alt="Qissa Restaurant Google Map Location"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={() => setImgError(true)}
              />
            )}

            {/* Realistic Google Maps Graphic Fallback matching screenshot */}
            {imgError && (
              <div className="w-full h-full relative bg-[#F4F3F0] overflow-hidden">
                {/* Map Grid & Road Canvas */}
                <svg
                  className="w-full h-full"
                  viewBox="0 0 366 168"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Building shapes */}
                  <rect x="20" y="30" width="70" height="50" rx="6" fill="#FBF6EA" stroke="#E5DEC9" strokeWidth="0.8" />
                  <rect x="110" y="20" width="60" height="40" rx="6" fill="#FBF6EA" stroke="#E5DEC9" strokeWidth="0.8" />
                  <rect x="230" y="24" width="75" height="55" rx="6" fill="#FBF6EA" stroke="#E5DEC9" strokeWidth="0.8" />
                  <rect x="18" y="100" width="80" height="50" rx="6" fill="#FBF6EA" stroke="#E5DEC9" strokeWidth="0.8" />
                  <rect x="190" y="105" width="85" height="50" rx="6" fill="#FBF6EA" stroke="#E5DEC9" strokeWidth="0.8" />

                  {/* Curving Highway / Roads */}
                  <path
                    d="M-10 90 C 80 85, 120 70, 160 50 C 200 30, 240 60, 280 110 C 320 160, 350 170, 380 170"
                    stroke="#D8D7D3"
                    strokeWidth="24"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <path
                    d="M-10 90 C 80 85, 120 70, 160 50 C 200 30, 240 60, 280 110 C 320 160, 350 170, 380 170"
                    stroke="#FFFFFF"
                    strokeWidth="18"
                    fill="none"
                    strokeLinecap="round"
                  />

                  {/* Secondary Cross Street (Al Khareef 2 St) */}
                  <path
                    d="M 260 0 L 250 170"
                    stroke="#D8D7D3"
                    strokeWidth="16"
                    fill="none"
                  />
                  <path
                    d="M 260 0 L 250 170"
                    stroke="#FFFFFF"
                    strokeWidth="12"
                    fill="none"
                  />

                  {/* Roundabouts */}
                  <circle cx="165" cy="50" r="14" fill="#F4F3F0" stroke="#D8D7D3" strokeWidth="3" />
                  <circle cx="140" cy="118" r="12" fill="#F4F3F0" stroke="#D8D7D3" strokeWidth="3" />

                  {/* Metro / Transit blue pills */}
                  <circle cx="190" cy="85" r="4.5" fill="#3B82F6" />
                  <circle cx="205" cy="85" r="4.5" fill="#3B82F6" />
                  <circle cx="295" cy="72" r="6" fill="#3B82F6" />

                  {/* Landmarks Text */}
                  <text x="24" y="80" fill="#71717A" fontSize="9" fontWeight="500" fontFamily="sans-serif">
                    t Heights
                  </text>
                  <text x="306" y="75" fill="#71717A" fontSize="9" fontWeight="500" fontFamily="sans-serif">
                    I Rise Tower
                  </text>
                  <text
                    x="256"
                    y="70"
                    fill="#71717A"
                    fontSize="8.5"
                    fontWeight="500"
                    fontFamily="sans-serif"
                    transform="rotate(82 256 70)"
                  >
                    Al Khareef 2 St
                  </text>
                </svg>

                {/* Pin Marker + Qissa Restaurant Badge */}
                <div className="absolute top-[88px] left-[165px] -translate-x-1/2 -translate-y-full flex items-center gap-1.5 pointer-events-none drop-shadow-md">
                  {/* Red Location Pin SVG */}
                  <div className="w-[26px] h-[34px] relative shrink-0 animate-bounce">
                    <svg viewBox="0 0 24 32" fill="none" className="w-full h-full drop-shadow">
                      <path
                        d="M12 0C5.37258 0 0 5.37258 0 12C0 19.5 12 32 12 32C12 32 24 19.5 24 12C24 5.37258 18.6274 0 12 0Z"
                        fill="#EA4335"
                      />
                      <circle cx="12" cy="11" r="5" fill="#B31412" />
                    </svg>
                  </div>
                  <span className="bg-white/95 px-2 py-0.5 rounded-md text-[11px] font-bold text-[#EA4335] shadow-sm whitespace-nowrap border border-black/5">
                    COCO N CURRY
                  </span>
                </div>

                {/* Subtle Google Maps Branding Badge */}
                <div className="absolute bottom-1 right-2 bg-white/80 backdrop-blur-xs px-1.5 py-0.5 rounded text-[8px] text-gray-600 font-sans">
                  Google Maps
                </div>
              </div>
            )}
          </div>

          {/* 5. Bottom Dual Action Buttons Row (h: 40px, gap: 10px) */}
          <div className="mt-[14px] w-full flex flex-row items-center gap-[10px]">
            {/* Left Button (View Menu) */}
            <button
              onClick={handleMenuClick}
              className="flex-1 h-[40px] rounded-[20px] bg-[#E3E1E1] hover:bg-[#d8d6d6] text-[#165F52] text-[16px] font-normal flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            >
              View Menu
            </button>

            {/* Right Button (View in Maps) */}
            <button
              onClick={handleOpenMaps}
              className="flex-1 h-[40px] rounded-[20px] text-[#FFFFFF] text-[16px] font-normal flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              style={{
                background: "linear-gradient(180deg, #32433B 0%, #2D483B 100%)",
                boxShadow: "inset 0px 4px 4px #63766D",
              }}
            >
              View in Maps
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default LocateQissaModal;
