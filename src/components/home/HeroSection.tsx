"use client";

import React, { useState } from "react";
import { RESTAURANT_INFO } from "@/data/ramadanData";

interface HeroSectionProps {
  onMenuClick?: () => void;
  onShareClick?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onMenuClick, onShareClick }) => {
  const [logoError, setLogoError] = useState(false);

  const handleShare = () => {
    if (onShareClick) {
      onShareClick();
      return;
    }
    if (navigator.share) {
      navigator.share({
        title: "Qissa Restaurant & Grill — Ramadan Timetable",
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Page link copied to clipboard!");
    }
  };

  return (
    <section className="relative w-full h-[277px] overflow-hidden bg-gradient-to-r from-[#0A2E24] to-[#124838] select-none">
      {/* Background Graphic Slot: Exported Figma hero-bg.png with fallback styling */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/qissa/images/hero-bg.png"
        alt="Qissa Ramadan Feast Background"
        className="absolute inset-0 w-full h-[277px] object-cover pointer-events-none"
        onError={(e) => {
          (e.target as HTMLElement).style.display = "none";
        }}
      />

      {/* Top Floating Header Bar */}
      <div className="absolute top-[18px] inset-x-0 px-[16px] h-[50px] flex items-center justify-between z-20">
        {/* Left Location Pill (Fixed: fits complete text "Dubai, United Arab Emirates" without truncation) */}
        <div
          className="w-[227px] h-[50px] rounded-[50px] px-[12px] flex items-center gap-[7px] figma-glass-nav-pill shrink-0 cursor-default"
          style={{
            background:
              "linear-gradient(180deg, rgba(229, 229, 229, 0.13) 0%, rgba(238, 239, 237, 0.13) 65%, rgba(255, 255, 255, 0.13) 100%)",
            border: "0.5px solid rgba(255, 255, 255, 0.22)",
            boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09), inset 0px 1px 1px #FFFFFF",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
        >
          {/* Location Pin Icon */}
          <svg
            className="w-[17px] h-[17px] text-white shrink-0 stroke-current fill-none"
            viewBox="0 0 24 24"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span className="text-[12px] text-white font-normal tracking-tight whitespace-nowrap">
            Dubai, United Arab Emirates
          </span>
        </div>

        {/* Right Action Circles (Share & Hamburger) */}
        <div className="flex items-center gap-[15px]">
          {/* Share Button */}
          <button
            onClick={handleShare}
            aria-label="Share"
            className="w-[50px] h-[50px] rounded-full flex items-center justify-center figma-glass-nav-pill active:scale-95 transition-transform"
            style={{
              background:
                "linear-gradient(180deg, rgba(229, 229, 229, 0.13) 0%, rgba(238, 239, 237, 0.13) 65%, rgba(255, 255, 255, 0.13) 100%)",
              border: "0.5px solid rgba(255, 255, 255, 0.22)",
              boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09), inset 0px 1px 1px #FFFFFF",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
          >
            <svg
              className="w-[20px] h-[20px] text-white stroke-current fill-none"
              viewBox="0 0 24 24"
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

          {/* Hamburger Menu Button */}
          <button
            onClick={onMenuClick}
            aria-label="Menu"
            className="w-[50px] h-[50px] rounded-full flex items-center justify-center figma-glass-nav-pill active:scale-95 transition-transform"
            style={{
              background:
                "linear-gradient(180deg, rgba(229, 229, 229, 0.13) 0%, rgba(238, 239, 237, 0.13) 65%, rgba(255, 255, 255, 0.13) 100%)",
              border: "0.5px solid rgba(255, 255, 255, 0.22)",
              boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09), inset 0px 1px 1px #FFFFFF",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
          >
            <svg
              className="w-[20px] h-[20px] text-white stroke-current"
              viewBox="0 0 24 24"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Left-Aligned Hero Content */}
      <div className="absolute top-[77px] left-[22px] w-[216px] flex flex-col gap-[7px] z-20">
        {/* Brand Logo (width: 177px, height: 64px) */}
        <div className="w-[177px] h-[64px] flex items-center overflow-hidden">
          {!logoError ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src="/qissa/images/qissa-logo.png"
              alt="QISSA — RESTAURANT & GRILL"
              className="w-[177px] h-[64px] object-contain object-left"
              onError={() => setLogoError(true)}
            />
          ) : (
            <div className="flex flex-col justify-center">
              <span className="font-serif text-[32px] font-bold text-[#E5C16C] tracking-wide leading-none">
                QïSSA
              </span>
              <span className="text-[7.5px] font-sans font-semibold tracking-[0.28em] text-[#E5C16C] uppercase mt-1">
                — RESTAURANT & GRILL —
              </span>
            </div>
          )}
        </div>

        {/* Heading */}
        <h1 className="text-[22px] font-medium leading-[27px] text-white tracking-tight">
          Ramadan Mubarak
        </h1>

        {/* Subtext */}
        <p className="w-[196px] text-[12px] leading-[15px] text-[rgba(255,255,255,0.63)] font-normal">
          Explore our exclusive Ramadan collection and let us help you make this season more special.
        </p>

        {/* CTA Button */}
        <a
          href={RESTAURANT_INFO.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-[196px] h-[25px] rounded-[89px] flex items-center justify-center bg-[#165F52] hover:bg-[#1b7363] active:scale-[0.98] transition-all"
          style={{
            boxShadow: "inset 0px 1px 2.1px rgba(255, 255, 255, 0.49)",
          }}
        >
          <span className="text-[12px] text-white font-normal leading-none">
            Enquire on WhatsApp
          </span>
        </a>
      </div>
    </section>
  );
};

export default HeroSection;
