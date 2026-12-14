"use client";

import React, { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useStoreData } from "@/context/StoreDataContext";
import { resolveStoreImage } from "@/lib/api";
import { assetPath } from "@/utils/assetPath";
import { AddOrStepperButton } from "@/components/ui/AddOrStepperButton";
import { Check } from "lucide-react";

export default function MealTimingClient() {
  const router = useRouter();
  const params = useParams();
  const mealKey = ((params?.meal as string) || "breakfast").toLowerCase();

  const { mealSlots, dishes } = useStoreData();

  const slotConfig = useMemo(() => {
    const found = mealSlots.find(
      (s) => s.slug.toLowerCase() === mealKey
    );
    if (found) return found;
    return {
      slug: mealKey,
      title: mealKey.charAt(0).toUpperCase() + mealKey.slice(1),
      specialHeading: `${mealKey.charAt(0).toUpperCase() + mealKey.slice(1)} Special`,
      startTime: "",
      endTime: "",
    };
  }, [mealSlots, mealKey]);

  const slotDishes = useMemo(() => {
    return dishes.filter((d) =>
      (d.timeSlots || []).some(
        (ts) => ts.toLowerCase() === mealKey
      )
    );
  }, [dishes, mealKey]);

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
            title: `COCO N CURRY — ${slotConfig.title}`,
            text: `Check out ${slotConfig.specialHeading || slotConfig.title} at COCO N CURRY`,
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
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#165F52] text-white text-xs font-medium shadow-lg flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      <header
        className="w-full h-[82px] bg-[#32433B] px-[16px] flex flex-row justify-between items-center relative z-20 shrink-0"
        style={{
          backgroundImage: `url('${assetPath("/images/menu-bg.png")}')`,
          backgroundSize: "cover",
          backgroundPosition: "center right",
          backgroundRepeat: "no-repeat",
        }}
      >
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

        <h1 className="text-[26px] font-medium leading-[31px] text-[#FFFFFF] drop-shadow-sm">
          {slotConfig.title}
        </h1>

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

      <div className="w-full h-[5px] bg-[#A06D2A] relative z-20 shrink-0" />

      <section className="relative z-10 px-[16px] py-[15px] w-full min-h-[62px] flex justify-between items-center gap-2">
        <h2 className="text-[18px] sm:text-[21px] font-medium leading-[23px] sm:leading-[25px] text-[#000000]">
          {slotConfig.specialHeading || `${slotConfig.title} Special`}
        </h2>

        <div className="w-[136px] sm:w-[155px] h-[32px] p-[2px] rounded-[59px] bg-[#FFFFFF] flex items-center gap-[4px] shadow-sm relative isolate shrink-0">
          <div
            className="absolute top-[2px] bottom-[2px] w-[calc(50%-2px)] rounded-[1000px] bg-[#32433B] shadow-[0px_2px_20px_rgba(0,0,0,0.06)] pointer-events-none transition-transform duration-[380ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            style={{
              transform:
                viewMode === "grid"
                  ? "translateX(0px)"
                  : "translateX(calc(100%))",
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

      <main className="relative z-10 px-[16px] w-full flex flex-col gap-[12px]">
        {slotDishes.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <p className="text-[16px] font-medium text-[#021B17]">
              No dishes assigned to {slotConfig.title} yet
            </p>
            <button
              type="button"
              onClick={() => router.push("/menu")}
              className="mt-4 px-5 py-2 rounded-full bg-[#32433B] text-white text-xs font-medium"
            >
              Browse Complete Menu
            </button>
          </div>
        ) : viewMode === "rows" ? (
          <div className="flex flex-col gap-[12px] w-full">
            {slotDishes.map((dish, idx) => {
              const isUnavailable = !dish.isAvailable;
              const dishKey = dish.slug || dish._id;
              return (
                <div
                  key={`row-${dish._id}-${idx}`}
                  className={`ios-card-morph w-full h-auto min-h-[164px] sm:h-[187px] p-[10px] rounded-[25px] flex flex-col justify-center gap-[10px] box-border ${
                    isUnavailable ? "opacity-80" : ""
                  }`}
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
                  <div className="w-full min-h-[104px] sm:h-[125px] flex flex-row justify-between items-start gap-[10px]">
                    <div
                      onClick={() => router.push(`/dish/${dishKey}`)}
                      className="relative w-[104px] h-[104px] sm:w-[126px] sm:h-[125px] rounded-[20px] overflow-hidden bg-black/5 shrink-0 cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveStoreImage(dish.imageUrl)}
                        alt={dish.title}
                        className={`w-full h-full object-cover hover:scale-105 transition-transform duration-300 ${
                          isUnavailable ? "grayscale-[65%]" : ""
                        }`}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = assetPath(
                            "/images/chicken-biryani.jpg"
                          );
                        }}
                      />
                      {isUnavailable && (
                        <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-semibold">
                          Sold Out
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-h-[104px] sm:h-[125px] py-[2px] sm:py-[6px] flex flex-col justify-between items-start min-w-0 gap-[4px]">
                      <h3
                        onClick={() => router.push(`/dish/${dishKey}`)}
                        className="text-[16px] sm:text-[18px] font-medium leading-[20px] sm:leading-[22px] text-[#021B17] truncate w-full cursor-pointer"
                      >
                        {dish.title}
                      </h3>

                      <div className="w-full flex flex-row justify-between items-center gap-[6px]">
                        <div className="px-[7px] sm:px-[8px] h-[19px] rounded-[58px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center shrink min-w-0">
                          <span className="text-[11px] sm:text-[12px] italic text-[#0F493F] leading-none whitespace-nowrap truncate">
                            {dish.servings}
                          </span>
                        </div>

                        <div className="flex items-baseline gap-[2px] shrink-0">
                          <span className="text-[17px] sm:text-[20px] font-semibold leading-[22px] text-[#021B17]">
                            {dish.price}
                          </span>
                          <span className="text-[11px] sm:text-[12px] font-medium text-[#021B17]">
                            {dish.currency || "AED"}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11.5px] sm:text-[12px] italic leading-[15px] text-[rgba(0,0,0,0.63)] line-clamp-2">
                        {dish.description}
                      </p>
                    </div>
                  </div>

                  <div className="w-full h-[31px] flex flex-row items-center gap-[5px]">
                    <AddOrStepperButton
                      dishId={dishKey}
                      title={dish.title}
                      price={dish.price}
                      serves={dish.servings}
                      image={dish.imageUrl}
                      variant="row"
                      textSizeClass="text-[14px] sm:text-[16px]"
                      disabled={isUnavailable}
                      disabledLabel="Sold Out"
                    />
                    <button
                      type="button"
                      disabled={isUnavailable}
                      onClick={() => router.push(`/dish/${dishKey}`)}
                      className={`flex-1 h-[31px] rounded-[89px] border text-[14px] sm:text-[16px] font-normal flex items-center justify-center whitespace-nowrap ${
                        isUnavailable
                          ? "bg-[#D1D5DB] border-transparent text-[#6B7280] cursor-not-allowed"
                          : "bg-[#32433B] hover:bg-[#25322c] border-[rgba(103,103,103,0.34)] shadow-[inset_0px_1px_2.1px_rgba(255,255,255,0.49)] text-[#FFFFFF] cursor-pointer active:scale-95 transition-transform"
                      }`}
                    >
                      {isUnavailable ? "Unavailable" : "Order Now"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-[9px] w-full justify-items-center">
            {slotDishes.map((dish, idx) => {
              const isUnavailable = !dish.isAvailable;
              const dishKey = dish.slug || dish._id;
              return (
                <div
                  key={`grid-${dish._id}-${idx}`}
                  className={`ios-card-morph w-full max-w-[195px] h-auto min-h-[340px] sm:min-h-[376px] p-[10px] rounded-[25px] flex flex-col items-center gap-[8px] sm:gap-[10px] box-border ${
                    isUnavailable ? "opacity-80" : ""
                  }`}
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
                  <div
                    onClick={() => router.push(`/dish/${dishKey}`)}
                    className="relative w-full aspect-square sm:aspect-auto sm:h-[174px] rounded-[20px] overflow-hidden bg-black/5 shrink-0 cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveStoreImage(dish.imageUrl)}
                      alt={dish.title}
                      className={`w-full h-full rounded-[20px] object-cover hover:scale-105 transition-transform duration-300 ${
                        isUnavailable ? "grayscale-[65%]" : ""
                      }`}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = assetPath(
                          "/images/chicken-biryani.jpg"
                        );
                      }}
                    />
                    {isUnavailable && (
                      <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/75 text-white text-[10.5px] font-semibold">
                        Sold Out
                      </span>
                    )}
                  </div>

                  <div className="w-full flex-1 flex flex-col items-start gap-[6px] sm:gap-[7px] min-w-0">
                    <h3
                      onClick={() => router.push(`/dish/${dishKey}`)}
                      className="w-full min-h-[34px] text-[14px] sm:text-[15px] font-medium leading-[17px] sm:leading-[18px] text-[#021B17] line-clamp-2 cursor-pointer"
                    >
                      {dish.title}
                    </h3>

                    <div className="w-full min-h-[22px] flex flex-row justify-between items-center gap-[4px]">
                      <div className="px-[6px] sm:px-[8px] h-[19px] rounded-[58px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center shrink min-w-0">
                        <span className="text-[10.5px] sm:text-[11.5px] italic text-[#0F493F] leading-none whitespace-nowrap truncate">
                          {dish.servings}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-[2px] shrink-0">
                        <span className="text-[14px] sm:text-[17px] font-semibold text-[#021B17] leading-none">
                          {dish.price}
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-medium text-[#021B17] leading-none">
                          {dish.currency || "AED"}
                        </span>
                      </div>
                    </div>

                    <p className="w-full min-h-[42px] text-[11.5px] sm:text-[12px] italic font-normal leading-[14px] sm:leading-[15px] text-[rgba(0,0,0,0.63)] line-clamp-3">
                      {dish.description}
                    </p>

                    <div className="w-full flex flex-col gap-[5px] mt-auto pt-[2px]">
                      <AddOrStepperButton
                        dishId={dishKey}
                        title={dish.title}
                        price={dish.price}
                        serves={dish.servings}
                        image={dish.imageUrl}
                        variant="grid"
                        textSizeClass="text-[14px] sm:text-[15px]"
                        disabled={isUnavailable}
                        disabledLabel="Sold Out"
                      />
                      <button
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => router.push(`/dish/${dishKey}`)}
                        className={`w-full h-[31px] rounded-[89px] border text-[14px] sm:text-[15px] font-normal flex items-center justify-center whitespace-nowrap ${
                          isUnavailable
                            ? "bg-[#D1D5DB] border-transparent text-[#6B7280] cursor-not-allowed"
                            : "bg-[#32433B] hover:bg-[#25322c] border-[rgba(103,103,103,0.34)] shadow-[inset_0px_1px_2.1px_rgba(255,255,255,0.49)] text-[#FFFFFF] cursor-pointer active:scale-95 transition-transform"
                        }`}
                      >
                        {isUnavailable ? "Unavailable" : "Order Now"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
