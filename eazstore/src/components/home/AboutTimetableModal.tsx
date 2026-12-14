"use client";

import React, { useState, useEffect } from "react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

interface AboutTimetableModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutTimetableModal: React.FC<AboutTimetableModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [shouldRender, setShouldRender] = useState<boolean>(false);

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

  return (
    <>
      {/* 1. Backdrop Overlay (click outside closes) */}
      <div
        onClick={handleClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/15 backdrop-blur-[1px] touch-none overscroll-contain transition-opacity duration-200 ${
          isClosing ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* 2. Popover Container Anchored inside the Timetable Section */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="About Timetable"
        className={`pointer-events-auto absolute top-[-7px] left-[8px] z-50 w-[314px] h-[331px] py-[10px] rounded-[34px] flex flex-col isolate select-none figma-about-timetable-glass ${
          isClosing ? "about-timetable-popover-close" : "about-timetable-popover-open"
        }`}
      >
        {/* Top Header Row (w-full h-[50px] pr-[16px] flex flex-row items-center justify-between) */}
        <div className="w-full h-[50px] pr-[16px] flex flex-row items-center justify-between shrink-0">
          <span className="text-[19px] font-medium text-[#05352C] leading-[22px] tracking-[-0.43px] px-[16px]">
            About Timetable
          </span>

          {/* Right Close Circle (50px x 50px circular pill) */}
          <button
            onClick={handleClose}
            aria-label="Close dialog"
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

        {/* Divider Line */}
        <div className="w-full px-[16px]">
          <div className="my-[10px] mx-[8px] h-[1px] bg-[#E6E6E6]" />
        </div>

        {/* 4 Metadata Rows (w-full px-[16px] flex flex-col) */}
        <div className="w-full px-[16px] flex flex-col">
          {/* Row 1: Location */}
          <div className="h-[60px] pl-[6px] pr-[8px] flex flex-row items-center gap-[8px]">
            <div className="w-[24px] flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/coco-n-curry/icons/location.svg"
                alt=""
                className="w-[16px] h-[20px] object-contain"
                aria-hidden="true"
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-[13px] font-normal leading-[18px] text-[#727272]">
                Location
              </span>
              <span className="text-[16px] font-normal leading-[20px] tracking-[-0.43px] text-[#1A1A1A]">
                Dubai, United Arab Emirates
              </span>
            </div>
          </div>

          {/* Row 2: Timetable Source */}
          <div className="h-[60px] pl-[6px] pr-[8px] flex flex-row items-center gap-[8px]">
            <div className="w-[24px] flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/coco-n-curry/icons/data.svg"
                alt=""
                className="w-[16px] h-[20px] object-contain"
                aria-hidden="true"
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-[13px] font-normal leading-[18px] text-[#727272]">
                Timetable Source
              </span>
              <span className="text-[16px] font-normal leading-[20px] tracking-[-0.43px] text-[#1A1A1A]">
                Aladhan Prayer Times API
              </span>
            </div>
          </div>

          {/* Row 3: Ramadan Year */}
          <div className="h-[60px] pl-[6px] pr-[8px] flex flex-row items-center gap-[8px]">
            <div className="w-[24px] flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/coco-n-curry/icons/calendar.svg"
                alt=""
                className="w-[16px] h-[16px] object-contain"
                aria-hidden="true"
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-[13px] font-normal leading-[18px] text-[#727272]">
                Ramadan
              </span>
              <span className="text-[16px] font-normal leading-[20px] tracking-[-0.43px] text-[#1A1A1A]">
                1448 AH · 2027
              </span>
            </div>
          </div>

          {/* Row 4: Time Zone */}
          <div className="h-[60px] pl-[6px] pr-[8px] flex flex-row items-center gap-[8px]">
            <div className="w-[24px] flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/coco-n-curry/icons/clock.svg"
                alt=""
                className="w-[16px] h-[16px] object-contain"
                aria-hidden="true"
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-[13px] font-normal leading-[18px] text-[#727272]">
                Time Zone
              </span>
              <span className="text-[16px] font-normal leading-[20px] tracking-[-0.43px] text-[#1A1A1A]">
                GST · UTC+4
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AboutTimetableModal;
