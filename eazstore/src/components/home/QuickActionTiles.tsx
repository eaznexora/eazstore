"use client";

import React from "react";
import { useRouter } from "next/navigation";

interface QuickActionTilesProps {
  onTileClick?: (tileId: string) => void;
}

export const QuickActionTiles: React.FC<QuickActionTilesProps> = ({ onTileClick }) => {
  const router = useRouter();

  const handleScrollToTimetable = () => {
    const el = document.getElementById("timetable-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const tiles = [
    {
      id: "timetable",
      label: "View Timetable",
      onClick: () => {
        if (onTileClick) onTileClick("timetable");
        router.push("/timetable");
      },
      icon: (
        <svg
          className="w-[35px] h-[35px] stroke-[#165F52] fill-none"
          viewBox="0 0 24 24"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="4" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      id: "daily-duas",
      label: "Daily Duas",
      onClick: () => {
        if (onTileClick) onTileClick("daily-duas");
        router.push("/duas");
      },
      icon: (
        <svg
          className="w-[35px] h-[35px] stroke-[#165F52] fill-none"
          viewBox="0 0 32 32"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="16" cy="13" r="8" strokeDasharray="1.5 2.5" strokeWidth="2.5" />
          <circle cx="16" cy="22" r="1.5" fill="#165F52" />
          <path d="M16 23.5 L16 28 M14 28 L18 28 M14.5 28.5 L13 31 M16 28.5 L16 31.5 M17.5 28.5 L19 31" strokeWidth="1.2" />
        </svg>
      ),
    },
    {
      id: "ashrahs-1",
      label: "Duas of Ashrahs",
      onClick: () => {
        if (onTileClick) onTileClick("ashrahs");
        handleScrollToTimetable();
      },
      icon: (
        <svg
          className="w-[35px] h-[35px] stroke-[#165F52] fill-none"
          viewBox="0 0 32 32"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="16" cy="13" r="8" strokeDasharray="1.5 2.5" strokeWidth="2.5" />
          <circle cx="16" cy="22" r="1.5" fill="#165F52" />
          <path d="M16 23.5 L16 28 M14 28 L18 28 M14.5 28.5 L13 31 M16 28.5 L16 31.5 M17.5 28.5 L19 31" strokeWidth="1.2" />
        </svg>
      ),
    },
    {
      id: "ashrahs-2",
      label: "Duas of Ashrahs",
      onClick: () => {
        if (onTileClick) onTileClick("ashrahs");
        handleScrollToTimetable();
      },
      icon: (
        <svg
          className="w-[35px] h-[35px] stroke-[#165F52] fill-none"
          viewBox="0 0 32 32"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="16" cy="13" r="8" strokeDasharray="1.5 2.5" strokeWidth="2.5" />
          <circle cx="16" cy="22" r="1.5" fill="#165F52" />
          <path d="M16 23.5 L16 28 M14 28 L18 28 M14.5 28.5 L13 31 M16 28.5 L16 31.5 M17.5 28.5 L19 31" strokeWidth="1.2" />
        </svg>
      ),
    },
  ];

  return (
    <div className="mt-[16px] px-[15px] select-none">
      <div className="grid grid-cols-4 gap-[10px] w-full">
        {tiles.map((tile, idx) => (
          <button
            key={idx}
            onClick={tile.onClick}
            className="w-full h-[92.25px] p-[10px] rounded-[20px] flex flex-col items-center justify-center cursor-pointer transition-transform active:scale-95"
            style={{
              background:
                "linear-gradient(180deg, rgba(220, 240, 238, 0.28) 0%, rgba(255, 255, 255, 0.28) 100%)",
              boxShadow:
                "0px 3px 4px rgba(0, 0, 0, 0.18), inset 0px 2px 3.1px #FFFFFF",
              backdropFilter: "blur(2px)",
              WebkitBackdropFilter: "blur(2px)",
              borderRadius: "20px",
            }}
          >
            {/* 35x35 Icon */}
            <div className="w-[35px] h-[35px] flex items-center justify-center shrink-0 mb-[6px]">
              {tile.icon}
            </div>

            {/* 12px Label */}
            <span className="text-[12px] font-normal leading-[100%] text-center text-[#000000] tracking-tight">
              {tile.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActionTiles;
