"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { RESTAURANT_INFO } from "@/data/ramadanData";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

interface HamburgerMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLocateClick?: () => void;
  onContactClick?: () => void;
}

export const HamburgerMenuModal: React.FC<HamburgerMenuModalProps> = ({
  isOpen,
  onClose,
  onLocateClick,
  onContactClick,
}) => {
  const router = useRouter();
  const [isClosing, setIsClosing] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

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

  if (!shouldRender) return null;

  const handleLocate = () => {
    handleClose();
    if (onLocateClick) {
      onLocateClick();
    } else {
      window.open(
        "https://maps.google.com/?q=Qissa+Restaurant+Barsha+Heights+Dubai",
        "_blank"
      );
    }
  };

  const handleViewMenu = () => {
    handleClose();
    router.push("/menu");
  };

  const handleContact = () => {
    handleClose();
    if (onContactClick) {
      onContactClick();
    } else {
      window.open(RESTAURANT_INFO.whatsappUrl, "_blank");
    }
  };

  const handleInstagram = () => {
    handleClose();
    window.open("https://www.instagram.com/qissarestaurant/", "_blank");
  };

  const handleFacebook = () => {
    handleClose();
    window.open("https://www.facebook.com/qissarestaurant/", "_blank");
  };

  return (
    <>
      {/* 1. Transparent Click-Outside Backdrop */}
      <div
        onClick={handleClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/15 backdrop-blur-[1px] touch-none overscroll-contain transition-opacity duration-200 ${
          isClosing ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* 2. Popover Container Anchored Inside the 430px Frame */}
      <div className="fixed inset-0 z-50 pointer-events-none flex justify-center">
        <div className="max-w-[430px] w-full relative pointer-events-none">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Menu"
            className={`pointer-events-auto absolute top-[12px] right-[12px] z-50 w-[min(314px,calc(100%-24px))] h-[326px] py-[10px] rounded-[34px] flex flex-col isolate select-none figma-hamburger-glass ${
              isClosing ? "ios-popover-close" : "ios-popover-open"
            }`}
          >
            {/* Content Layer */}
            <div className="relative z-10 w-full h-full flex flex-col justify-between">
              {/* 3. Top Header Row (px-[16px], h-[64px], flex row justify-between items-center) */}
              <div className="px-[16px] h-[64px] w-full flex items-center justify-between shrink-0">
                {/* Left Brand Logo */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/coco-n-curry/images/logo-text.png"
                  alt="COCO N CURRY"
                  className="w-[161px] h-[64px] object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                />

                {/* Right Close Button (50px x 50px circular pill) */}
                <button
                  onClick={handleClose}
                  aria-label="Close menu"
                  className="w-[50px] h-[50px] rounded-[48px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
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

              {/* 4. Menu Items & Dividers (px-[16px], w-full, flex-col) */}
              <div className="px-[16px] w-full flex flex-col">
                {/* Top Divider */}
                <div className="my-[10px] mx-[8px] h-[1px] bg-[#E6E6E6]" />

                {/* Group 1: 3 Items */}
                <div className="flex flex-col">
                  {/* 1. Locate QISSA */}
                  <button
                    onClick={handleLocate}
                    className="ios-menu-item-1 w-full h-[40px] pl-[6px] pr-[8px] rounded-[12px] hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-[10px]">
                      <div className="w-[20px] h-[20px] flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/coco-n-curry/icons/location.svg"
                          alt=""
                          className="w-[16px] h-[20px] object-contain"
                          aria-hidden="true"
                        />
                      </div>
                      <span className="text-[17px] font-normal tracking-[-0.43px] text-[#1A1A1A]">
                        Locate COCO N CURRY
                      </span>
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
                  </button>

                  {/* 2. View Menu */}
                  <button
                    onClick={handleViewMenu}
                    className="ios-menu-item-2 w-full h-[40px] pl-[6px] pr-[8px] rounded-[12px] hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-[10px]">
                      <div className="w-[20px] h-[20px] flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/coco-n-curry/icons/Menu.svg"
                          alt=""
                          className="w-[17px] h-[14px] object-contain"
                          aria-hidden="true"
                        />
                      </div>
                      <span className="text-[16px] font-normal tracking-[-0.43px] text-[#1A1A1A]">
                        View Menu
                      </span>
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
                  </button>

                  {/* 3. Contact Us */}
                  <button
                    onClick={handleContact}
                    className="ios-menu-item-3 w-full h-[40px] pl-[6px] pr-[8px] rounded-[12px] hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-[10px]">
                      <div className="w-[20px] h-[20px] flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/coco-n-curry/icons/call.svg"
                          alt=""
                          className="w-[15px] h-[17px] object-contain"
                          aria-hidden="true"
                        />
                      </div>
                      <span className="text-[17px] font-normal tracking-[-0.43px] text-[#1A1A1A]">
                        Contact Us
                      </span>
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
                  </button>
                </div>

                {/* Middle Divider */}
                <div className="my-[10px] mx-[8px] h-[1px] bg-[#E6E6E6]" />

                {/* Group 2: 2 Social Items */}
                <div className="flex flex-col pb-[4px]">
                  {/* 4. Follow us on Instagram */}
                  <button
                    onClick={handleInstagram}
                    className="ios-menu-item-4 w-full h-[40px] pl-[6px] pr-[8px] rounded-[12px] hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-[10px]">
                      <div className="w-[20px] h-[20px] flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/coco-n-curry/icons/instagram.svg"
                          alt=""
                          className="w-[16px] h-[16px] object-contain"
                          aria-hidden="true"
                        />
                      </div>
                      <span className="text-[17px] font-normal tracking-[-0.43px] text-[#1A1A1A]">
                        Follow us on Instagram
                      </span>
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
                  </button>

                  {/* 5. Connect on Facebook */}
                  <button
                    onClick={handleFacebook}
                    className="ios-menu-item-5 w-full h-[40px] pl-[6px] pr-[8px] rounded-[12px] hover:bg-black/5 active:bg-black/10 transition-colors cursor-pointer flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-[10px]">
                      <div className="w-[20px] h-[20px] flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/coco-n-curry/icons/facebook.svg"
                          alt=""
                          className="w-[16px] h-[16px] object-contain"
                          aria-hidden="true"
                        />
                      </div>
                      <span className="text-[17px] font-normal tracking-[-0.43px] text-[#1A1A1A]">
                        Connect on Facebook
                      </span>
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
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default HamburgerMenuModal;
