"use client";

import React, { useState, useEffect, useMemo } from "react";
import { SlidersHorizontal, X, RotateCcw } from "lucide-react";
import { StoreDish } from "@/context/StoreDataContext";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

export type MealSlotFilter =
  | "all"
  | "Breakfast"
  | "Lunch"
  | "Snacks"
  | "Dinner";
export type SpiceLevelFilter = "all" | "Mild" | "Medium" | "Spicy";
export type SortByOption =
  | "recommended"
  | "price_asc"
  | "price_desc"
  | "name_asc";

export interface MenuFilters {
  mealSlot: MealSlotFilter;
  spiceLevel: SpiceLevelFilter;
  maxPrice: number | null;
  inStockOnly: boolean;
  sortBy: SortByOption;
}

export const DEFAULT_MENU_FILTERS: MenuFilters = {
  mealSlot: "all",
  spiceLevel: "all",
  maxPrice: null,
  inStockOnly: false,
  sortBy: "recommended",
};

export function countActiveFilters(filters: MenuFilters): number {
  let count = 0;
  if (filters.mealSlot !== "all") count++;
  if (filters.spiceLevel !== "all") count++;
  if (filters.maxPrice !== null) count++;
  if (filters.inStockOnly) count++;
  if (filters.sortBy !== "recommended") count++;
  return count;
}

export function applyMenuFilters(
  dishes: StoreDish[],
  filters: MenuFilters
): StoreDish[] {
  const filtered = dishes.filter((dish) => {
    if (filters.inStockOnly && !dish.isAvailable) {
      return false;
    }

    if (filters.mealSlot !== "all") {
      const slots = (dish.timeSlots || []).map((s) => s.toLowerCase());
      if (!slots.includes(filters.mealSlot.toLowerCase())) {
        return false;
      }
    }

    if (filters.spiceLevel !== "all") {
      const dishSpice = (dish.spiceLevel || "").toLowerCase();
      if (!dishSpice.includes(filters.spiceLevel.toLowerCase())) {
        return false;
      }
    }

    if (filters.maxPrice !== null && Number(dish.price || 0) > filters.maxPrice) {
      return false;
    }

    return true;
  });

  if (filters.sortBy === "price_asc") {
    return [...filtered].sort(
      (a, b) => Number(a.price || 0) - Number(b.price || 0)
    );
  }
  if (filters.sortBy === "price_desc") {
    return [...filtered].sort(
      (a, b) => Number(b.price || 0) - Number(a.price || 0)
    );
  }
  if (filters.sortBy === "name_asc") {
    return [...filtered].sort((a, b) =>
      String(a.title || "").localeCompare(String(b.title || ""))
    );
  }

  return filtered;
}

interface MenuFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFilters: MenuFilters;
  dishes: StoreDish[];
  onApply: (filters: MenuFilters) => void;
}

const MEAL_SLOT_OPTIONS: MealSlotFilter[] = [
  "all",
  "Breakfast",
  "Lunch",
  "Snacks",
  "Dinner",
];

const SPICE_OPTIONS: SpiceLevelFilter[] = ["all", "Mild", "Medium", "Spicy"];

const PRICE_QUICK_PILLS: { label: string; value: number | null }[] = [
  { label: "All", value: null },
  { label: "Under 15 AED", value: 15 },
  { label: "Under 25 AED", value: 25 },
  { label: "Under 40 AED", value: 40 },
];

const SORT_OPTIONS: { value: SortByOption; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A-Z" },
];

export default function MenuFilterModal({
  isOpen,
  onClose,
  initialFilters,
  dishes,
  onApply,
}: MenuFilterModalProps) {
  const [draft, setDraft] = useState<MenuFilters>(initialFilters);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setDraft(initialFilters);
    }
  }, [isOpen, initialFilters]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  const matchingCount = useMemo(
    () => applyMenuFilters(dishes, draft).length,
    [dishes, draft]
  );

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Filter Menu Dishes"
        className="w-full sm:max-w-[430px] bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between bg-[#F4F6F3]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#32433B]" />
            <h2 className="text-[17px] font-semibold text-[#021B17]">
              Filter &amp; Sort Menu
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close filter drawer"
            className="w-8 h-8 rounded-full bg-white border border-black/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 text-[#021B17]" />
          </button>
        </div>

        {/* Scrollable Filter Sections */}
        <div className="p-5 overflow-y-auto space-y-5 text-[#021B17]">
          {/* 1. Meal Time Slot */}
          <div className="space-y-2">
            <p className="text-[13px] font-semibold text-[#32433B]">
              Meal Time Slot
            </p>
            <div className="flex flex-wrap gap-2">
              {MEAL_SLOT_OPTIONS.map((slot) => {
                const active = draft.mealSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, mealSlot: slot }))}
                    className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer transition-colors ${
                      active
                        ? "bg-[#32433B] text-white"
                        : "bg-[#F4F6F3] text-[#32433B] hover:bg-[#E7ECE8]"
                    }`}
                  >
                    {slot === "all" ? "All Slots" : slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Spice Level */}
          <div className="space-y-2">
            <p className="text-[13px] font-semibold text-[#32433B]">
              Spice Level
            </p>
            <div className="flex flex-wrap gap-2">
              {SPICE_OPTIONS.map((spice) => {
                const active = draft.spiceLevel === spice;
                return (
                  <button
                    key={spice}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, spiceLevel: spice }))
                    }
                    className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold cursor-pointer transition-colors ${
                      active
                        ? "bg-[#016766] text-white"
                        : "bg-[#F4F6F3] text-[#32433B] hover:bg-[#E7ECE8]"
                    }`}
                  >
                    {spice === "all" ? "All Levels" : spice}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Max Price Slider & Quick Pills */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-[#32433B]">
                Max Price
              </p>
              <span className="text-[12.5px] font-semibold text-[#016766]">
                {draft.maxPrice === null ? "Any Price" : `Up to ${draft.maxPrice} AED`}
              </span>
            </div>

            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={draft.maxPrice ?? 100}
              onChange={(e) => {
                const val = Number(e.target.value);
                setDraft((prev) => ({
                  ...prev,
                  maxPrice: val >= 100 ? null : val,
                }));
              }}
              className="w-full accent-[#016766] cursor-pointer"
            />

            <div className="flex flex-wrap gap-2">
              {PRICE_QUICK_PILLS.map((pill) => {
                const active = draft.maxPrice === pill.value;
                return (
                  <button
                    key={pill.label}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, maxPrice: pill.value }))
                    }
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
                      active
                        ? "bg-[#32433B] text-white"
                        : "bg-[#F4F6F3] text-[#32433B] hover:bg-[#E7ECE8]"
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. In Stock Only Toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={draft.inStockOnly}
            onClick={() =>
              setDraft((prev) => ({ ...prev, inStockOnly: !prev.inStockOnly }))
            }
            className="w-full px-4 py-3 rounded-[16px] bg-[#F4F6F3] flex items-center justify-between cursor-pointer"
          >
            <div className="text-left">
              <p className="text-[13.5px] font-semibold text-[#021B17]">
                In Stock Only
              </p>
              <p className="text-[11.5px] text-[#021B17]/60">
                Hide currently sold out dishes
              </p>
            </div>
            <span
              className={`relative inline-flex h-[22px] w-[40px] shrink-0 items-center rounded-full transition-colors ${
                draft.inStockOnly ? "bg-[#016766]" : "bg-[#CBD5E1]"
              }`}
            >
              <span
                className={`inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow transition-transform ${
                  draft.inStockOnly ? "translate-x-[20px]" : "translate-x-[2px]"
                }`}
              />
            </span>
          </button>

          {/* 5. Sort By */}
          <div className="space-y-2">
            <p className="text-[13px] font-semibold text-[#32433B]">Sort By</p>
            <div className="grid grid-cols-2 gap-2">
              {SORT_OPTIONS.map((opt) => {
                const active = draft.sortBy === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, sortBy: opt.value }))
                    }
                    className={`px-3 py-2.5 rounded-[14px] text-[12.5px] font-semibold text-center cursor-pointer transition-colors ${
                      active
                        ? "bg-[#32433B] text-white"
                        : "bg-[#F4F6F3] text-[#32433B] hover:bg-[#E7ECE8]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-black/10 bg-white flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_MENU_FILTERS)}
            className="h-[44px] px-4 rounded-full bg-[#F4F6F3] text-[#32433B] text-[13.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
            className="flex-1 h-[44px] rounded-full bg-[#32433B] text-white text-[14px] font-semibold flex items-center justify-center cursor-pointer active:scale-95 transition-transform shadow-sm"
          >
            Apply Filters ({matchingCount}{" "}
            {matchingCount === 1 ? "dish" : "dishes"})
          </button>
        </div>
      </div>
    </div>
  );
}
