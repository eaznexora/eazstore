"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

interface ContactUsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onViewMenu?: () => void;
}

export const ContactUsModal: React.FC<ContactUsModalProps> = ({
  isOpen,
  onClose,
  onViewMenu,
}) => {
  const router = useRouter();
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [shouldRender, setShouldRender] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  const handleShare = () => {
    const text = `*COCO N CURRY - Barsha Heights Branch*\nPhone: +971 55 618 2340\nWhatsApp: https://wa.me/971556182340\nAddress: Al Thanyah First - Barsha Heights - Dubai`;
    if (navigator.share) {
      navigator.share({ title: "COCO N CURRY Contact", text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      showToast("Contact details copied to clipboard!");
    }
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
          aria-label="Contact Us"
          className={`pointer-events-auto w-full max-w-[398px] max-h-[90vh] overflow-y-auto overscroll-contain touch-pan-y no-scrollbar py-[10px] rounded-[34px] flex flex-col relative isolate select-none figma-locate-qissa-glass ${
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

          {/* 1. Top Header Row (h: 50px, px: 16px, flex row justify-between items-center) */}
          <div className="w-full h-[50px] px-[16px] flex flex-row justify-between items-center shrink-0">
            <span className="text-[19px] font-medium text-[#05352C] leading-[22px] tracking-[-0.43px]">
              Contact Us
            </span>

            {/* Right Action Circles (Share & Close) */}
            <div className="flex items-center gap-[10px]">
              {/* Share Button (50px x 50px rounded-full) */}
              <button
                onClick={handleShare}
                aria-label="Share contact"
                className="w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                style={{
                  background: "rgba(109, 109, 119, 0.3)",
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

          {/* 2. Top Divider Line */}
          <div className="my-[10px] mx-[16px] h-[1px] bg-[#E6E6E6]" />

          {/* 3. Branch Info Block */}
          <div className="px-[16px] flex flex-col gap-[2px]">
            {/* Branch Title Row */}
            <div className="h-[40px] pl-[6px] pr-[8px] flex items-center gap-[8px]">
              <div className="w-[18px] h-[22px] flex items-center justify-center shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/coco-n-curry/icons/location.svg"
                  alt=""
                  className="w-[16px] h-[20px] object-contain"
                  aria-hidden="true"
                />
              </div>
              <span className="text-[17px] font-normal leading-[20px] tracking-[-0.43px] text-[#1A1A1A]">
                Barsha Heights Branch
              </span>
            </div>

            {/* Branch Sub-line */}
            <p className="text-[14px] font-normal leading-[20px] tracking-[-0.43px] text-[#1A1A1A] pl-[32px]">
              Barsha Heights Branch
            </p>
          </div>

          {/* 4. Middle Divider Line */}
          <div className="my-[10px] mx-[16px] h-[1px] bg-[#E6E6E6]" />

          {/* 5. Interactive Contact Rows & Bottom Button */}
          <div className="px-[16px] flex flex-col gap-[10px]">
            {/* Row 1 — Call Us */}
            <a
              href="tel:+971556182340"
              className="h-[40px] pl-[6px] pr-[8px] rounded-[12px] hover:bg-black/5 active:bg-black/10 transition-colors flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-[8px]">
                <div className="w-[18px] h-[22px] flex items-center justify-center shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/coco-n-curry/icons/call.svg"
                    alt=""
                    className="w-[14px] h-[17px] object-contain"
                    aria-hidden="true"
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <span className="text-[13px] font-normal leading-tight text-[#727272]">
                    Call Us
                  </span>
                  <span className="text-[16px] font-normal leading-tight text-[#1A1A1A]">
                    +971 55618 2340
                  </span>
                </div>
              </div>
              <svg
                width="8"
                height="13"
                viewBox="0 0 8 13"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M1.5 1.5L6.5 6.5L1.5 11.5"
                  stroke="#1A1A1A"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>

            {/* Row 2 — Order on Whatsapp */}
            <a
              href="https://wa.me/971556182340"
              target="_blank"
              rel="noopener noreferrer"
              className="h-[40px] pl-[6px] pr-[8px] rounded-[12px] hover:bg-black/5 active:bg-black/10 transition-colors flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-[8px]">
                <div className="w-[18px] h-[22px] flex items-center justify-center shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/coco-n-curry/icons/call.svg"
                    alt=""
                    className="w-[14px] h-[17px] object-contain"
                    aria-hidden="true"
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <span className="text-[13px] font-normal leading-tight text-[#727272]">
                    Order on Whatsapp
                  </span>
                  <span className="text-[16px] font-normal leading-tight text-[#1A1A1A]">
                    +971 55618 2340
                  </span>
                </div>
              </div>
              <svg
                width="8"
                height="13"
                viewBox="0 0 8 13"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M1.5 1.5L6.5 6.5L1.5 11.5"
                  stroke="#1A1A1A"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>

            {/* Bottom Full-Width Button (View Menu) */}
            <button
              onClick={handleMenuClick}
              className="mt-[2px] w-full h-[39px] rounded-[41px] p-[10px] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              style={{
                background: "rgba(184, 171, 171, 0.25)",
              }}
            >
              <span className="text-[16px] font-normal text-[#165F52] leading-none">
                View Menu
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactUsModal;
