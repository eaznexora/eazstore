"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getDishById } from "@/data/dishesData";
import { useOrder } from "@/context/OrderContext";
import { useStoreData, StoreDish } from "@/context/StoreDataContext";
import { resolveStoreImage, storeFetch } from "@/lib/api";
import { assetPath } from "@/utils/assetPath";
import { Check, Users, Clock, Flame, Ban } from "lucide-react";

export default function DishDetailsClient() {
  const router = useRouter();
  const params = useParams();
  const dishId = (params?.id as string) || "chicken-dum-biryani";

  const { storeSettings, getDishBySlugOrId } = useStoreData();
  const [liveDish, setLiveDish] = useState<StoreDish | null>(null);

  useEffect(() => {
    let active = true;
    storeFetch<{ item?: StoreDish }>(`/menu/${encodeURIComponent(dishId)}`)
      .then((res) => {
        if (active && res.item) {
          setLiveDish(res.item);
        }
      })
      .catch(() => {
        // Fallback to StoreDataContext / static dishesData
      });
    return () => {
      active = false;
    };
  }, [dishId]);

  const dish = useMemo(() => {
    const found = liveDish || getDishBySlugOrId(dishId);
    if (found) {
      return {
        id: found.slug || found._id,
        mongoId: found._id,
        title: found.title,
        desc: found.description,
        price: found.price,
        currency: found.currency || "AED",
        serves: found.servings || "2 People",
        prepTime: found.prepTime || "15-20 Mins",
        spiceLevel: found.spiceLevel || "Medium",
        image: found.imageUrl,
        isAvailable: found.isAvailable !== false,
        whatsIncluded: (found.whatsIncluded || [])
          .filter((i) => i.checked !== false)
          .map((i) => i.label),
        addons: (found.addons || [])
          .filter((a) => a.isAvailable !== false)
          .map((a, idx) => ({
            id: `${found.slug || found._id}-addon-${idx}`,
            name: a.title,
            price: a.price,
            image: a.imageUrl || "/images/parotta.jpg",
          })),
      };
    }

    const fallback = getDishById(dishId);
    return {
      ...fallback,
      mongoId: fallback.id,
      isAvailable: true,
    };
  }, [liveDish, getDishBySlugOrId, dishId]);

  const { addItem } = useOrder();
  const [quantity, setQuantity] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isUnavailable = !dish.isAvailable;
  const isStoreClosed = storeSettings.isOpen === false;

  const handleToggleAddon = (addonId: string) => {
    if (isUnavailable) return;
    setSelectedAddons((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId]
    );
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleIncrement = () => {
    setQuantity((prev) => prev + 1);
  };

  const addonsTotal = useMemo(() => {
    return dish.addons
      .filter((a) => selectedAddons.includes(a.id))
      .reduce((sum, a) => sum + a.price, 0);
  }, [dish.addons, selectedAddons]);

  const grandTotal = useMemo(() => {
    return (dish.price + addonsTotal) * quantity;
  }, [dish.price, quantity, addonsTotal]);

  const totalItemsCount = useMemo(() => {
    return quantity + selectedAddons.length;
  }, [quantity, selectedAddons.length]);

  const handleShare = async () => {
    if (typeof window !== "undefined") {
      if (navigator.share) {
        try {
          await navigator.share({
            title: dish.title,
            text: dish.desc,
            url: window.location.href,
          });
          return;
        } catch {
          // Fallback to clipboard
        }
      }
      try {
        await navigator.clipboard.writeText(window.location.href);
        setToastMessage("Link copied to clipboard!");
        setTimeout(() => setToastMessage(null), 2000);
      } catch {
        setToastMessage("Sharing dish link...");
        setTimeout(() => setToastMessage(null), 2000);
      }
    }
  };

  const handleAddToOrder = () => {
    if (isUnavailable) return;
    const chosenAddons = dish.addons
      .filter((a) => selectedAddons.includes(a.id))
      .map((a) => ({ id: a.id, name: a.name, price: a.price }));

    addItem({
      id: dish.id,
      dishId: dish.id,
      title: dish.title,
      price: dish.price,
      serves: dish.serves,
      image: dish.image,
      quantity,
      selectedAddons: chosenAddons,
    });
  };

  const handleOrderNow = () => {
    if (isUnavailable || isStoreClosed) return;
    const chosenAddons = dish.addons
      .filter((a) => selectedAddons.includes(a.id))
      .map((a) => ({ id: a.id, name: a.name, price: a.price }));

    addItem(
      {
        id: dish.id,
        dishId: dish.id,
        title: dish.title,
        price: dish.price,
        serves: dish.serves,
        image: dish.image,
        quantity,
        selectedAddons: chosenAddons,
      },
      { silent: true }
    );
    router.push("/orders");
  };

  return (
    <div className="w-full sm:max-w-[430px] sm:mx-auto min-h-screen bg-[#F4F6F3] relative pb-[110px] select-none flex flex-col overflow-x-clip">
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#165F52] text-white text-xs font-medium shadow-lg flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. FULL-BLEED SQUARE DISH HERO */}
      <section className="w-full aspect-square max-h-[430px] relative overflow-hidden shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolveStoreImage(dish.image)}
          alt={dish.title}
          className={`w-full h-full object-cover ${
            isUnavailable ? "grayscale-[65%]" : ""
          }`}
          onError={(e) => {
            (e.target as HTMLImageElement).src = assetPath(
              "/images/chicken-biryani.jpg"
            );
          }}
        />

        {isUnavailable && (
          <div className="absolute bottom-9 left-4 z-20 px-3.5 py-1.5 rounded-full bg-black/80 text-white text-[12px] font-semibold flex items-center gap-1.5 shadow-md">
            <Ban className="w-3.5 h-3.5 text-red-400" />
            <span>Currently Unavailable / Sold Out</span>
          </div>
        )}

        {/* Floating Top Action Buttons Bar */}
        <div className="w-full h-[82px] p-[16px] flex flex-row justify-between items-center absolute top-0 left-0 z-20 bg-[rgba(255,255,255,0.01)] backdrop-blur-[1px]">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Back"
            className="w-[50px] h-[50px] rounded-[36px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
            style={{
              background: "rgba(190, 190, 190, 0.55)",
              border: "0.36px solid rgba(200, 200, 200, 0.84)",
              boxShadow:
                "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px -3px 4px rgba(255, 255, 255, 0.46), inset 0px 6px 3.7px rgba(255, 255, 255, 0.32), inset 0px 1px 0.72px #FFFFFF",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
          >
            <svg width="10" height="18" viewBox="0 0 10 18" fill="none" aria-hidden="true">
              <path
                d="M8.5 1.5L1.5 9L8.5 16.5"
                stroke="#021B17"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share dish"
            className="w-[50px] h-[50px] rounded-[36px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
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
              stroke="#021B17"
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
        </div>
      </section>

      {/* 2. DISH INFO & QUANTITY CARD */}
      <section className="px-[16px] -mt-[24px] relative z-20 flex flex-col gap-[16px]">
        <div
          className="w-full p-[16px] rounded-[25px] flex flex-col gap-[12px]"
          style={{
            background:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.96) 100%)",
            border: "0.5px solid rgba(255, 255, 255, 0.5)",
            boxShadow: "0px 8px 20px rgba(0, 0, 0, 0.08), inset 0px 1px 2px #FFFFFF",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
          }}
        >
          <div className="flex items-start justify-between gap-[10px]">
            <h1 className="text-[22px] font-semibold leading-[26px] text-[#021B17]">
              {dish.title}
            </h1>
            <div className="flex items-baseline gap-[3px] shrink-0">
              <span className="text-[22px] font-bold text-[#021B17] leading-none">
                {dish.price}
              </span>
              <span className="text-[12px] font-medium text-[#021B17]">
                {dish.currency}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-[8px]">
            <span className="px-[10px] py-[4px] rounded-[58px] bg-[rgba(112,171,144,0.22)] text-[#0F493F] text-[12px] font-medium flex items-center gap-[5px]">
              <Users className="w-[13px] h-[13px]" />
              {dish.serves}
            </span>
            <span className="px-[10px] py-[4px] rounded-[58px] bg-[rgba(112,171,144,0.22)] text-[#0F493F] text-[12px] font-medium flex items-center gap-[5px]">
              <Clock className="w-[13px] h-[13px]" />
              {dish.prepTime}
            </span>
            <span className="px-[10px] py-[4px] rounded-[58px] bg-[rgba(112,171,144,0.22)] text-[#0F493F] text-[12px] font-medium flex items-center gap-[5px]">
              <Flame className="w-[13px] h-[13px]" />
              {dish.spiceLevel}
            </span>
          </div>

          <p className="text-[13.5px] italic leading-[19px] text-[rgba(0,0,0,0.68)]">
            {dish.desc}
          </p>

          <div className="pt-[4px] flex items-center justify-between">
            <span className="text-[14px] font-medium text-[#32433B]">Quantity</span>
            <div className="h-[34px] w-[124px] rounded-[89px] bg-[#CCD9D3] flex items-center justify-between overflow-hidden">
              <button
                type="button"
                disabled={isUnavailable}
                onClick={handleDecrement}
                aria-label="Decrease quantity"
                className="flex-1 h-full flex items-center justify-center text-[#32433B] text-[18px] font-medium active:bg-black/10 cursor-pointer select-none disabled:opacity-50"
              >
                -
              </button>
              <span className="w-[1px] h-[18px] bg-[#32433B]/20" />
              <span className="px-[12px] text-[#021B17] text-[15px] font-semibold tabular-nums">
                {quantity}
              </span>
              <span className="w-[1px] h-[18px] bg-[#32433B]/20" />
              <button
                type="button"
                disabled={isUnavailable}
                onClick={handleIncrement}
                aria-label="Increase quantity"
                className="flex-1 h-full flex items-center justify-center text-[#32433B] text-[18px] font-medium active:bg-black/10 cursor-pointer select-none disabled:opacity-50"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* 3. WHAT'S INCLUDED */}
        {dish.whatsIncluded && dish.whatsIncluded.length > 0 && (
          <div className="w-full p-[16px] rounded-[22px] bg-white/80 border border-white/60 shadow-sm flex flex-col gap-[10px]">
            <h2 className="text-[16px] font-semibold text-[#021B17]">What&apos;s Included</h2>
            <ul className="grid grid-cols-1 gap-[6px]">
              {dish.whatsIncluded.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-[8px] text-[13px] text-[#32433B]"
                >
                  <span className="w-[18px] h-[18px] rounded-full bg-[#CCD9D3] flex items-center justify-center shrink-0">
                    <Check className="w-[11px] h-[11px] text-[#0F493F]" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 4. RECOMMENDED ADD-ONS */}
        {dish.addons && dish.addons.length > 0 && (
          <div className="flex flex-col gap-[10px]">
            <h2 className="text-[16px] font-semibold text-[#021B17] px-[2px]">
              Recommended Add-ons
            </h2>
            <div className="grid grid-cols-2 gap-[8px] sm:gap-[10px]">
              {dish.addons.map((addon) => {
                const isSelected = selectedAddons.includes(addon.id);
                return (
                  <div
                    key={addon.id}
                    onClick={() => handleToggleAddon(addon.id)}
                    className={`p-[8px] sm:p-[10px] rounded-[20px] flex flex-row items-center gap-[6px] sm:gap-[10px] transition-all min-w-0 ${
                      isUnavailable
                        ? "opacity-60 cursor-not-allowed"
                        : "cursor-pointer active:scale-95"
                    } ${isSelected ? "ring-2 ring-[#165F52]" : ""}`}
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(255, 255, 255, 0.55) 29.33%, rgba(255, 255, 255, 0.85) 100%)",
                      border: "0.5px solid rgba(255, 255, 255, 0.3)",
                      boxShadow:
                        "0px 4px 8px rgba(0, 0, 0, 0.08), inset 0px 1px 2px #FFFFFF",
                      backdropFilter: "blur(9.35px)",
                      WebkitBackdropFilter: "blur(9.35px)",
                    }}
                  >
                    <div className="w-[50px] h-[54px] sm:w-[66px] sm:h-[68px] rounded-[10px] overflow-hidden bg-black/5 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveStoreImage(addon.image)}
                        alt={addon.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = assetPath(
                            "/images/chicken-biryani.jpg"
                          );
                        }}
                      />
                    </div>

                    <div className="flex-1 min-h-[54px] sm:min-h-[68px] flex flex-col justify-between items-start py-0.5 min-w-0">
                      <span className="text-[12px] sm:text-[13.5px] font-medium leading-[15px] sm:leading-[16px] text-[#021B17] line-clamp-2 break-words w-full">
                        {addon.name}
                      </span>

                      <div className="w-full flex flex-row justify-between items-center mt-1 gap-1">
                        <div className="flex items-baseline gap-[2px] shrink-0">
                          <span className="text-[13px] sm:text-[15px] font-semibold text-[#021B17] leading-none">
                            +{addon.price}
                          </span>
                          <span className="text-[9px] sm:text-[10px] font-normal text-[#021B17] leading-none">
                            AED
                          </span>
                        </div>

                        <div
                          className="w-[26px] h-[26px] sm:w-[32px] sm:h-[32px] rounded-full flex items-center justify-center transition-all shrink-0"
                          style={
                            isSelected
                              ? {
                                  background:
                                    "linear-gradient(180deg, #1BB29E 0%, #016766 100%)",
                                  color: "#FFFFFF",
                                }
                              : {
                                  background: "#CCD9D3",
                                  color: "#32433B",
                                }
                          }
                        >
                          {isSelected ? (
                            <Check className="w-[16px] h-[16px]" />
                          ) : (
                            <span className="text-[18px] font-medium leading-none">+</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 5. STICKY BOTTOM ACTION BAR */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full sm:max-w-[430px] z-30 px-[16px] pt-[14px] pb-[calc(14px+env(safe-area-inset-bottom,0px))] bg-white/85 backdrop-blur-md border-t border-black/5 flex items-center gap-[10px]">
        <button
          type="button"
          disabled={isUnavailable}
          onClick={handleAddToOrder}
          className={`flex-1 h-[46px] px-2 rounded-[89px] text-[13.5px] sm:text-[15px] font-medium flex items-center justify-center whitespace-nowrap ${
            isUnavailable
              ? "bg-[#E5E7EB] text-[#6B7280] cursor-not-allowed"
              : "bg-[#CCD9D3] hover:bg-[#bccac3] text-[#32433B] cursor-pointer active:scale-95 transition-transform"
          }`}
        >
          {isUnavailable ? "Sold Out" : `Add (${totalItemsCount}) · ${grandTotal} AED`}
        </button>

        <button
          type="button"
          disabled={isUnavailable || isStoreClosed}
          onClick={handleOrderNow}
          className={`flex-1 h-[46px] rounded-[89px] text-[14px] sm:text-[15px] font-medium flex items-center justify-center whitespace-nowrap ${
            isUnavailable || isStoreClosed
              ? "bg-[#D1D5DB] text-[#6B7280] cursor-not-allowed"
              : "bg-[#32433B] hover:bg-[#25322c] text-[#FFFFFF] cursor-pointer active:scale-95 transition-transform shadow-md"
          }`}
        >
          {isStoreClosed ? "Store Closed" : isUnavailable ? "Unavailable" : "Order Now"}
        </button>
      </div>
    </div>
  );
}
