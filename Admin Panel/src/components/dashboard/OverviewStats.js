"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import CustomSelect from "@/components/ui/CustomSelect";
import RevenueChart from "@/components/dashboard/RevenueChart";
import { apiFetch } from "@/lib/api";

const springPhysics = {
  type: "spring",
  stiffness: 500,
  damping: 18,
  mass: 0.8,
};

const RANGE_OPTIONS = [
  { id: "today", label: "Today", ordersLabel: "Today\u2019s Orders" },
  { id: "7d", label: "Last 7 Days", ordersLabel: "7-Day Orders" },
  { id: "30d", label: "Last 30 Days", ordersLabel: "30-Day Orders" },
];

export default function OverviewStats({ refreshKey = 0 }) {
  const [selectedRange, setSelectedRange] = useState("today");
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    activeDishesCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const currentOption =
    RANGE_OPTIONS.find((opt) => opt.id === selectedRange) || RANGE_OPTIONS[0];

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    apiFetch(`/analytics/overview?range=${encodeURIComponent(selectedRange)}`)
      .then((data) => {
        if (!active) return;
        setStats({
          totalOrders: data.totalOrders ?? 0,
          totalRevenue: data.totalRevenue ?? 0,
          activeDishesCount: data.activeDishesCount ?? 0,
        });
      })
      .catch(() => {
        // Retain last stats on transient error
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedRange, refreshKey]);

  return (
    <section
      style={{
        background:
          "linear-gradient(180deg, #FFFFFF 0%, rgba(240, 240, 240, 0.14) 100%)",
      }}
      className="mt-[11px] md:mt-0 w-full rounded-[25px] p-[10px] flex flex-col gap-[10px] md:h-[393px] md:bg-[#FFFFFF]"
    >
      {/* Top Header Row */}
      <div className="flex items-center justify-between w-full h-[34px] px-1 relative">
        <h2 className="font-medium text-[18px] leading-[22px] text-black">
          Overview
        </h2>

        <CustomSelect
          value={selectedRange}
          onChange={(val) => setSelectedRange(val)}
          align="right"
          ariaLabel="Select overview date range"
          triggerClassName="h-[34px] px-[12px] py-[6px] rounded-[100px] bg-[rgba(118,118,128,0.12)] hover:bg-[rgba(118,118,128,0.18)] flex items-center justify-center gap-[5px] text-[15px] leading-[20px] tracking-[-0.3px] text-black cursor-pointer outline-none transition-colors"
          options={RANGE_OPTIONS.map((opt) => ({
            value: opt.id,
            label: opt.label,
          }))}
        />
      </div>

      {/* 3 Metric Cards Row */}
      <div className="grid grid-cols-3 gap-[7px] w-full h-[90px]">
        {/* Card 1: Orders */}
        <motion.div
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          transition={springPhysics}
          style={{
            background:
              "linear-gradient(180deg, rgba(139, 224, 113, 0.6) 0.96%, rgba(148, 212, 129, 0.6) 100%), #FFFFFF",
          }}
          className="h-[90px] rounded-[20px] p-[10px] flex flex-col justify-between items-center cursor-pointer"
        >
          <div className="w-full flex items-center justify-center pt-[3px]">
            <span className="font-medium text-[28px] leading-[34px] text-black tabular-nums">
              {isLoading ? "—" : stats.totalOrders.toLocaleString()}
            </span>
          </div>
          <span className="font-medium text-[12px] leading-[15px] text-black text-center whitespace-nowrap">
            {currentOption.ordersLabel}
          </span>
        </motion.div>

        {/* Card 2: Total Revenue */}
        <motion.div
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          transition={springPhysics}
          style={{
            background:
              "linear-gradient(180deg, #F7EB90 0%, #E3D255 100%), #FFFFFF",
          }}
          className="h-[90px] rounded-[20px] p-[10px] flex flex-col justify-between items-center cursor-pointer"
        >
          <div className="pt-[3px] flex items-baseline gap-1">
            <span className="font-medium text-[26px] leading-[34px] text-black text-center tabular-nums">
              {isLoading ? "—" : stats.totalRevenue.toLocaleString()}
            </span>
            {!isLoading && (
              <span className="text-[11px] font-semibold text-black/75">
                AED
              </span>
            )}
          </div>
          <span className="font-medium text-[12px] leading-[15px] text-black text-center whitespace-nowrap">
            Total Revenue
          </span>
        </motion.div>

        {/* Card 3: Active Menu Items */}
        <motion.div
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          transition={springPhysics}
          style={{
            background: "linear-gradient(180deg, #EFEBEB 0%, #CFC9C9 100%)",
          }}
          className="h-[90px] rounded-[20px] p-[10px] flex flex-col justify-between items-center cursor-pointer"
        >
          <div className="pt-[3px]">
            <span className="font-medium text-[28px] leading-[34px] text-black text-center tabular-nums">
              {isLoading ? "—" : stats.activeDishesCount.toLocaleString()}
            </span>
          </div>
          <span className="font-medium text-[12px] leading-[15px] text-black text-center whitespace-nowrap">
            Active Menu Items
          </span>
        </motion.div>
      </div>

      {/* Bottom Chart Container */}
      <RevenueChart range={selectedRange} refreshKey={refreshKey} />
    </section>
  );
}
