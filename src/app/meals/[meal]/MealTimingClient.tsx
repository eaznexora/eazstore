"use client";

import React, { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { DISHES_MAP, DishDetail } from "@/data/dishesData";
import { assetPath } from "@/utils/assetPath";
import { AddOrStepperButton } from "@/components/ui/AddOrStepperButton";
import { Check } from "lucide-react";

interface MealConfig {
  title: string;
  specialHeading: string;
  dishIds: string[];
}

const MEAL_CONFIGS: Record<string, MealConfig> = {
  breakfast: {
    title: "Break Fast",
    specialHeading: "Break Fast Special",
    dishIds: [
      "payam-pori",
      "parotta",
      "egg-masala",
      "Tea",
      "Coffee",
      "cheese-cake",
    ],
  },
  lunch: {
    title: "Lunch",
    specialHeading: "Lunch Special",
    dishIds: [
      "chicken-dum-biryani",
      "hyderabadi-biryani",
      "kerala-special-biryani",
      "chicken-mandi",
      "chicken-pulao",
      "prawns-pulao",
    ],
  },
  snacks: {
    title: "Snacks",
    specialHeading: "Snacks Special",
    dishIds: [
      "shawarma-chicken",
      "mutton-shawarma",
      "onion-bhajiye",
      "payam-pori",
      "Tea",
      "chocolate-pastry",
    ],
  },
  dinner: {
    title: "Dinner",
    specialHeading: "Dinner Special",
    dishIds: [
      "mutton-mandi",
      "majboos",
      "keema",
      "schezwan-friedrice",
      "schezwan-noodles",
      "manchurian-gravy",
    ],
  },
};

export default function MealTimingClient() {
  const router = useRouter();
  const params = useParams();
  const mealKey = ((params?.meal as string) || "breakfast").toLowerCase();

  const config = MEAL_CONFIGS[mealKey] || MEAL_CONFIGS.breakfast;

  const dishes: DishDetail[] = useMemo(() => {
    return config.dishIds
      .map((id) => DISHES_MAP[id])
      .filter((d): d is DishDetail => Boolean(d));
  }, [config]);

  const [viewMode, setViewMode] = useState<"grid" | "rows">("rows");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const handleShare = async () => {
    if (typeof window !== "undefined") {
      if (navigator.share) {
        try {
          await navigator.share({
            title: `Qissa — ${config.title}`,
            text: `Check out ${config.specialHeading} at Qissa Restaurant & Grill`,
            url: window.location.href,
          });
          return;
        } catch {
          // Fallback
        }
      }
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Link copied to clipboard!");
      } catch {
        showToast("Sharing meal menu...");
      }
    }
  };

  return (
    <div className="w-full sm:max-w-[430px] sm:mx-auto min-h-screen bg-[#F4F6F3] relative pb-[36px] select-none flex flex-col overflow-x-clip">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#165F52] text-white text-xs font-medium shadow-lg flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. TOP EMERALD HEADER BAR (h-[82px]) + GOLD DIVIDER (5px) */}
      {/* ========================================================= */}
      <header
        className="w-full h-[82px] bg-[#32433B] px-[16px] flex flex-row justify-between items-center relative z-20 shrink-0"
        style={{
          backgroundImage: `url('${assetPath("/images/menu-bg.png")}')`,
          backgroundSize: "cover",
          backgroundPosition: "center right",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Left Back Button (50px × 50px, rounded-[36px]) */}
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="w-[50px] h-[50px] rounded-[36px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform shrink-0"
          style={{
            background: "rgba(190, 190, 190, 0.55)",
            border: "0.36px solid rgba(200, 200, 200, 0.84)",
            boxShadow:
              "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px -3px 4px rgba(255, 255, 255, 0.46), inset 0px 6px 3.7px rgba(255, 255, 255, 0.32), inset 0px 1px 0.72px #FFFFFF",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
        >
          <svg
            width="10"
            height="18"
            viewBox="0 0 10 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M8.5 1.5L1.5 9L8.5 16.5"
              stroke="rgba(0,0,0,0.63)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Center Title (26px, font-medium, leading-[31px], #FFFFFF) */}
        <h1 className="text-[26px] font-medium leading-[31px] text-[#FFFFFF] drop-shadow-sm">
          {config.title}
        </h1>

        {/* Right Share Button (50px × 50px, rounded-[36px]) */}
        <button
          type="button"
          onClick={handleShare}
          aria-label="Share meal menu"
          className="w-[50px] h-[50px] rounded-[36px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform shrink-0"
          style={{
            background: "rgba(190, 190, 190, 0.55)",
            border: "0.36px solid rgba(200, 200, 200, 0.84)",
            boxShadow:
              "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px -3px 4px rgba(255, 255, 255, 0.46), inset 0px 6px 3.7px rgba(255, 255, 255, 0.32), inset 0px 1px 0.72px #FFFFFF",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="rgba(0,0,0,0.63)"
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
      </header>

      {/* Gold Divider Bar (5px) */}
      <div className="w-full h-[5px] bg-[#A06D2A] relative z-20 shrink-0" />

      {/* ========================================================= */}
      {/* 3. SECTION HEADER & GRID/ROWS SPRING TOGGLE               */}
      {/* ========================================================= */}
      <section className="relative z-10 px-[16px] py-[15px] w-full min-h-[62px] flex justify-between items-center gap-2">
        <h2 className="text-[18px] sm:text-[21px] font-medium leading-[23px] sm:leading-[25px] text-[#000000]">
          {config.specialHeading}
        </h2>

        {/* Segmented Toggle (w-[136px] sm:w-[155px] h-[32px] p-[2px] rounded-[59px] bg-[#FFFFFF]) */}
        <div className="w-[136px] sm:w-[155px] h-[32px] p-[2px] rounded-[59px] bg-[#FFFFFF] flex items-center gap-[4px] shadow-sm relative isolate shrink-0">
          {/* Sliding Spring Pill */}
          <div
            className="absolute top-[2px] bottom-[2px] w-[calc(50%-2px)] rounded-[1000px] bg-[#32433B] shadow-[0px_2px_20px_rgba(0,0,0,0.06)] pointer-events-none transition-transform duration-[380ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            style={{
              transform:
                viewMode === "grid" ? "translateX(0px)" : "translateX(calc(100%))",
              left: "2px",
            }}
          />

          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`relative z-10 h-[28px] flex-1 rounded-[1000px] text-[13.33px] font-medium tracking-[-0.08px] transition-colors duration-200 cursor-pointer flex items-center justify-center ${
              viewMode === "grid" ? "text-[#FFFFFF]" : "text-[#000000]"
            }`}
          >
            Grid
          </button>

          <button
            type="button"
            onClick={() => setViewMode("rows")}
            className={`relative z-10 h-[28px] flex-1 rounded-[1000px] text-[13.33px] font-medium tracking-[-0.08px] transition-colors duration-200 cursor-pointer flex items-center justify-center ${
              viewMode === "rows" ? "text-[#FFFFFF]" : "text-[#000000]"
            }`}
          >
            Rows
          </button>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. DISHES LIST (ROWS OR GRID WITH SPRING MORPH)           */}
      {/* ========================================================= */}
      <main className="relative z-10 px-[16px] w-full flex flex-col gap-[12px]">
        {viewMode === "rows" ? (
          /* Horizontal Row Cards */
          <div className="flex flex-col gap-[12px] w-full">
            {dishes.map((dish, idx) => (
              <div
                key={`row-${dish.id}-${idx}`}
                className="ios-card-morph w-full h-auto min-h-[164px] sm:h-[187px] p-[10px] rounded-[25px] flex flex-col justify-center gap-[10px] box-border"
                style={{
                  animationDelay: `${idx * 40}ms`,
                  background:
                    "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 29.33%, rgba(255, 255, 255, 0.72) 100%)",
                  border: "0.5px solid rgba(255, 255, 255, 0.2)",
                  boxShadow:
                    "0px 5px 5px rgba(0, 0, 0, 0.12), inset 0px 1px 2px #FFFFFF",
                  backdropFilter: "blur(9.35px)",
                  WebkitBackdropFilter: "blur(9.35px)",
                }}
              >
                {/* Top Content Row */}
                <div className="w-full min-h-[104px] sm:h-[125px] flex flex-row justify-between items-start gap-[10px]">
                  {/* Left Square Image */}
                  <div
                    onClick={() => router.push(`/dish/${dish.id}`)}
                    className="w-[104px] h-[104px] sm:w-[126px] sm:h-[125px] rounded-[20px] overflow-hidden bg-black/5 shrink-0 cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={assetPath(dish.image)}
                      alt={dish.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = assetPath("/images/chicken-biryani.jpg");
                      }}
                    />
                  </div>

                  {/* Right Info Stack */}
                  <div className="flex-1 min-h-[104px] sm:h-[125px] py-[2px] sm:py-[6px] flex flex-col justify-between items-start min-w-0 gap-[4px]">
                    {/* Dish Title */}
                    <h3
                      onClick={() => router.push(`/dish/${dish.id}`)}
                      className="text-[16px] sm:text-[18px] font-medium leading-[20px] sm:leading-[22px] text-[#021B17] truncate w-full cursor-pointer"
                    >
                      {dish.title}
                    </h3>

                    {/* Servings Badge + Price */}
                    <div className="w-full flex flex-row justify-between items-center gap-[6px]">
                      <div className="px-[7px] sm:px-[8px] h-[19px] rounded-[58px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center shrink min-w-0">
                        <span className="text-[11px] sm:text-[12px] italic text-[#0F493F] leading-none whitespace-nowrap truncate">
                          {dish.serves}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-[2px] shrink-0">
                        <span className="text-[17px] sm:text-[20px] font-semibold leading-[22px] text-[#021B17]">
                          {dish.price}
                        </span>
                        <span className="text-[11px] sm:text-[12px] font-medium text-[#021B17]">
                          {dish.currency}
                        </span>
                      </div>
                    </div>

                    {/* Italic Description */}
                    <p className="text-[11.5px] sm:text-[12px] italic leading-[15px] text-[rgba(0,0,0,0.63)] line-clamp-2">
                      {dish.desc}
                    </p>
                  </div>
                </div>

                {/* Bottom Side-by-Side Buttons (h-[31px], gap-[5px]) */}
                <div className="w-full h-[31px] flex flex-row items-center gap-[5px]">
                  <AddOrStepperButton
                    dishId={dish.id}
                    title={dish.title}
                    price={dish.price}
                    serves={dish.serves}
                    image={dish.image}
                    variant="row"
                    textSizeClass="text-[14px] sm:text-[16px]"
                  />
                  <button
                    type="button"
                    onClick={() => router.push(`/dish/${dish.id}`)}
                    className="flex-1 h-[31px] rounded-[89px] bg-[#32433B] border border-[rgba(103,103,103,0.34)] shadow-[inset_0px_1px_2.1px_rgba(255,255,255,0.49)] text-[#FFFFFF] text-[14px] sm:text-[16px] font-normal flex items-center justify-center cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
                  >
                    Order Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* 2-Column Vertical Grid View */
          <div className="grid grid-cols-2 gap-[9px] w-full justify-items-center">
            {dishes.map((dish, idx) => (
              <div
                key={`grid-${dish.id}-${idx}`}
                className="ios-card-morph w-full max-w-[195px] h-auto min-h-[340px] sm:min-h-[376px] p-[10px] rounded-[25px] flex flex-col items-center gap-[8px] sm:gap-[10px] box-border"
                style={{
                  animationDelay: `${idx * 40}ms`,
                  background:
                    "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 29.33%, rgba(255, 255, 255, 0.72) 100%)",
                  border: "0.5px solid rgba(255, 255, 255, 0.2)",
                  boxShadow:
                    "0px 5px 5px rgba(0, 0, 0, 0.12), inset 0px 1px 2px #FFFFFF",
                  backdropFilter: "blur(9.35px)",
                  WebkitBackdropFilter: "blur(9.35px)",
                }}
              >
                {/* Image */}
                <div
                  onClick={() => router.push(`/dish/${dish.id}`)}
                  className="w-full aspect-square sm:aspect-auto sm:h-[174px] rounded-[20px] overflow-hidden bg-black/5 shrink-0 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={assetPath(dish.image)}
                    alt={dish.title}
                    className="w-full h-full rounded-[20px] object-cover hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = assetPath("/images/chicken-biryani.jpg");
                    }}
                  />
                </div>

                {/* Content & Actions */}
                <div className="w-full flex-1 flex flex-col items-start gap-[6px] sm:gap-[7px] min-w-0">
                  <h3
                    onClick={() => router.push(`/dish/${dish.id}`)}
                    className="w-full min-h-[34px] text-[14px] sm:text-[15px] font-medium leading-[17px] sm:leading-[18px] text-[#021B17] line-clamp-2 cursor-pointer"
                  >
                    {dish.title}
                  </h3>

                  <div className="w-full min-h-[22px] flex flex-row justify-between items-center gap-[4px]">
                    <div className="px-[6px] sm:px-[8px] h-[19px] rounded-[58px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center shrink min-w-0">
                      <span className="text-[10.5px] sm:text-[11.5px] italic text-[#0F493F] leading-none whitespace-nowrap truncate">
                        {dish.serves}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-[2px] shrink-0">
                      <span className="text-[14px] sm:text-[17px] font-semibold text-[#021B17] leading-none">
                        {dish.price}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-medium text-[#021B17] leading-none">
                        {dish.currency}
                      </span>
                    </div>
                  </div>

                  <p className="w-full min-h-[42px] text-[11.5px] sm:text-[12px] italic font-normal leading-[14px] sm:leading-[15px] text-[rgba(0,0,0,0.63)] line-clamp-3">
                    {dish.desc}
                  </p>

                  <div className="w-full flex flex-col gap-[5px] mt-auto pt-[2px]">
                    <AddOrStepperButton
                      dishId={dish.id}
                      title={dish.title}
                      price={dish.price}
                      serves={dish.serves}
                      image={dish.image}
                      variant="grid"
                      textSizeClass="text-[14px] sm:text-[15px]"
                    />
                    <button
                      type="button"
                      onClick={() => router.push(`/dish/${dish.id}`)}
                      className="w-full h-[31px] rounded-[89px] bg-[#32433B] border border-[rgba(103,103,103,0.34)] shadow-[inset_0px_1px_2.1px_rgba(255,255,255,0.49)] text-[#FFFFFF] text-[14px] sm:text-[15px] font-normal flex items-center justify-center cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
                    >
                      Order Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
