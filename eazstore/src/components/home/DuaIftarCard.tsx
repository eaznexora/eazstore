"use client";

import React from "react";
import { COUNTDOWN_DATA } from "@/data/ramadanData";

export const DuaIftarCard: React.FC = () => {
  return (
    <div
      id="dua-section"
      className="mt-[10px] mx-[16px] p-[10px] flex flex-col gap-[7px] relative select-none"
      style={{
        background:
          "linear-gradient(0deg, rgba(170, 192, 186, 0.21) 0%, rgba(255, 255, 255, 0.21) 100%)",
        border: "1px solid #FFFFFF",
        boxShadow: "0px 3px 4px rgba(0, 0, 0, 0.25), inset 0px 4px 3px #FFFFFF",
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
        borderRadius: "30px",
      }}
    >
      {/* 3. Title: "Dua Before Ramadan" */}
      <h2 className="text-[16px] font-normal text-[#32433B] text-center leading-none pt-[4px]">
        Dua Before Ramadan
      </h2>

      {/* Pre-Ramadan Supplication: Arabic Verse & Transliteration */}
      <div className="py-[5px] flex flex-col items-center text-center">
        <p className="font-arabic text-[24px] font-bold text-[#525223] leading-snug tracking-wide">
          اللَّهُمَّ بَلِّغْنَا رَمَضَانَ
        </p>
        <p className="text-[12px] text-[rgba(0,0,0,0.63)] font-normal mt-[2px]">
          (Allāhumma ballighnā Ramaḍān)
        </p>
      </div>

      {/* Bottom 3-Part Row (Sehri Pill | Progress Bar | Iftar Pill - Untouched) */}
      <div className="flex items-center justify-between gap-[12px] pt-[2px]">
        {/* Left Pill (Sehri) */}
        <div
          className="w-[118px] h-[59px] rounded-[20px] flex flex-col items-center justify-center shrink-0"
          style={{
            background: "rgba(208, 219, 217, 0.43)",
            boxShadow: "inset 0px 2px 4px #D4E5DC",
          }}
        >
          <span className="text-[14px] text-[#32433B] font-normal leading-tight">
            Sehri
          </span>
          <span className="text-[18px] font-medium text-[#32433B] leading-tight mt-[1px]">
            {COUNTDOWN_DATA.sehriTime}
          </span>
        </div>

        {/* Center Progress Track */}
        <div className="flex-1 h-[15px] bg-[#DCDCDC] rounded-[62px] overflow-hidden p-[1px] relative flex items-center">
          <div className="w-[25%] h-full bg-[#32433B] rounded-[27px] transition-all duration-500" />
        </div>

        {/* Right Pill (Iftar) */}
        <div
          className="w-[117px] h-[59px] rounded-[20px] flex flex-col items-center justify-center shrink-0"
          style={{
            background: "rgba(208, 219, 217, 0.43)",
            boxShadow: "inset 0px 2px 4px #D4E5DC",
          }}
        >
          <span className="text-[14px] text-[#32433B] font-normal leading-tight">
            Iftar
          </span>
          <span className="text-[18px] font-medium text-[#32433B] leading-tight mt-[1px]">
            {COUNTDOWN_DATA.iftarTime}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DuaIftarCard;
