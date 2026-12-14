"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { adminAssetPath, apiFetch } from "@/lib/api";

const LOCAL_SLOT_IMAGE_FALLBACK = {
  breakfast: adminAssetPath("/images/meal-breakfast.jpg"),
  lunch: adminAssetPath("/images/meal-lunch.jpg"),
  snacks: adminAssetPath("/images/snacks.png"),
  dinner: adminAssetPath("/images/dinner.png"),
};

const DEFAULT_SLOTS_SKELETON = [
  { slug: "breakfast", title: "Breakfast", startTime: "7:00 AM", endTime: "12:00 PM", itemCount: 0 },
  { slug: "lunch", title: "Lunch", startTime: "12:00 PM", endTime: "4:00 PM", itemCount: 0 },
  { slug: "snacks", title: "Snacks", startTime: "4:00 PM", endTime: "7:00 PM", itemCount: 0 },
  { slug: "dinner", title: "Dinner", startTime: "7:00 PM", endTime: "12:00 AM", itemCount: 0 },
];

export default function MealSlotsGrid({ refreshKey = 0 }) {
  const [mealSlots, setMealSlots] = useState(DEFAULT_SLOTS_SKELETON);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    apiFetch("/meal-slots")
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.mealSlots) && data.mealSlots.length > 0) {
          setMealSlots(data.mealSlots);
        }
      })
      .catch(() => {
        // Keep fallback cards on transient error
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <section className="mt-[10.5px] md:mt-0 w-full grid grid-cols-2 gap-[10px]">
      {mealSlots.map((slot) => {
        const bgImage =
          LOCAL_SLOT_IMAGE_FALLBACK[slot.slug] ||
          slot.imageUrl ||
          adminAssetPath("/images/meal-lunch.jpg");
        const count = slot.availableItemCount ?? slot.itemCount ?? 0;

        return (
          <Link
            key={slot._id || slot.slug}
            href={`/menu?slot=${encodeURIComponent(slot.slug)}`}
            style={{
              backgroundImage: `url('${bgImage}')`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              boxShadow:
                "0px 3px 4px rgba(0, 0, 0, 0.18), inset 0px 2px 3.1px #FFFFFF",
            }}
            className="box-border w-full h-[110px] px-[15px] py-[10px] gap-[10px] flex flex-col items-start rounded-[20px] overflow-hidden hover:scale-[1.01] active:scale-[0.98] transition-transform"
          >
            <h3 className="font-medium text-[15px] leading-none text-[#394B43]">
              {slot.title}
            </h3>

            <p className="min-w-[60px] h-[32px] font-medium text-[12px] leading-[130%] text-[#394B43]">
              <span className="block">{slot.startTime}-</span>
              <span className="block">{slot.endTime}</span>
            </p>

            <div className="min-w-[70px] h-[26px] px-[10px] py-[5px] bg-white rounded-[49px] flex justify-center items-center">
              <span className="font-medium text-[12px] leading-[130%] text-[#394B43] whitespace-nowrap">
                {isLoading ? "..." : `${count} ${count === 1 ? "Item" : "Items"}`}
              </span>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
