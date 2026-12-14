"use client";

import React from "react";
import { Clock } from "lucide-react";
import { useStoreData } from "@/context/StoreDataContext";

export const StoreClosedBanner: React.FC = () => {
  const { storeSettings, isLoading } = useStoreData();

  if (isLoading || storeSettings.isOpen !== false) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-[#7C2D12] text-white px-4 py-2.5 flex items-center justify-center gap-2 text-center border-b border-amber-300/30 shadow-sm z-30"
    >
      <Clock className="w-4 h-4 text-amber-300 shrink-0" />
      <span className="text-[12.5px] font-medium tracking-tight">
        Store is Currently Closed — Ordering Paused
      </span>
    </div>
  );
};

export default StoreClosedBanner;
