"use client";

import { useState, useCallback } from "react";
import MobileHeader from "@/components/layout/MobileHeader";
import StatusHeader from "@/components/layout/StatusHeader";
import OverviewStats from "@/components/dashboard/OverviewStats";
import QuickActions from "@/components/dashboard/QuickActions";
import MealSlotsGrid from "@/components/dashboard/MealSlotsGrid";
import RecentOrdersFeed from "@/components/dashboard/RecentOrdersFeed";

export default function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleDataChange = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return (
    <main className="min-h-screen md:min-h-0 bg-[#F4F6F3]">
      <div className="w-full max-md:max-w-[430px] max-md:mx-auto md:max-w-[1223px] md:mx-auto px-[16px] md:px-0 pt-[17px] md:pt-0 pb-[110px] md:pb-0">
        <MobileHeader />
        <StatusHeader />

        {/* Mobile/Tablet (< xl): single stack | Desktop (xl+): 2-column workspace */}
        <div className="md:mt-[10px] flex flex-col xl:flex-row xl:items-start gap-4 xl:gap-[26px]">
          {/* Left Column */}
          <div className="w-full xl:w-[658px] xl:shrink-0 md:p-[10px] md:flex md:flex-col md:gap-[12px] md:bg-[#F6F5F5] md:rounded-[25px]">
            <OverviewStats refreshKey={refreshKey} />
            <QuickActions onDataChange={handleDataChange} />
            <MealSlotsGrid refreshKey={refreshKey} />
          </div>

          {/* Right Column — Recent Orders Panel */}
          <div className="w-full xl:flex-1 xl:min-w-0 xl:max-w-[539px] md:p-[10px] md:bg-[#F6F5F5] md:rounded-[25px]">
            <RecentOrdersFeed onDataChange={handleDataChange} />
          </div>
        </div>
      </div>
    </main>
  );
}
