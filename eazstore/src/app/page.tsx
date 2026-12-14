"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useOrder } from "@/context/OrderContext";
import { useStoreData, StoreDish } from "@/context/StoreDataContext";
import { resolveStoreImage } from "@/lib/api";
import { assetPath } from "@/utils/assetPath";
import { AddOrStepperButton } from "@/components/ui/AddOrStepperButton";
import FloatingBottomNav from "@/components/ui/FloatingBottomNav";
import HamburgerMenuModal from "@/components/home/HamburgerMenuModal";
import LocateQissaModal from "@/components/home/LocateQissaModal";
import ContactUsModal from "@/components/home/ContactUsModal";
import ProductDetailsModal, {
  ProductDetailsItem,
} from "@/components/home/ProductDetailsModal";
import { Check } from "lucide-react";

function toProductDetailsItem(dish: StoreDish): ProductDetailsItem {
  return {
    id: dish.slug || dish._id,
    title: dish.title,
    desc: dish.description,
    price: `${dish.price} ${dish.currency || "AED"}`,
    serves: dish.servings || "2 People",
    image: dish.imageUrl,
    includedItems: (dish.whatsIncluded || [])
      .filter((i) => i.checked !== false)
      .map((i) => i.label),
  };
}

export default function HomePage() {
  const router = useRouter();
  const { storeSettings, mealSlots, dishes, bannerMap, getBannerImage } =
    useStoreData();
  const { addItem } = useOrder();

  // Modals State
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLocateOpen, setIsLocateOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] =
    useState<ProductDetailsItem | null>(null);

  // Featured Carousel State
  const [currentSlide, setCurrentSlide] = useState(0);

  // Suggestions Toggle State (grid | rows)
  const [viewMode, setViewMode] = useState<"grid" | "rows">("grid");

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const heroBanner = bannerMap["home_hero"];
  const offerBanner = bannerMap["home_offer"];
  const featuredBgUrl = getBannerImage(
    "home_featured_bg",
    "/images/ramadan-special-bg.png"
  );

  const whatsappDigits = (
    storeSettings.contact?.whatsapp || "971544243690"
  ).replace(/[^0-9]/g, "");

  const featuredSlides = useMemo(() => {
    const featured = dishes.filter((d) => d.isFeatured);
    const source = featured.length > 0 ? featured : dishes.slice(0, 6);
    const slides: { card1: StoreDish; card2: StoreDish }[] = [];
    for (let i = 0; i < source.length; i += 2) {
      if (source[i] && source[i + 1]) {
        slides.push({ card1: source[i], card2: source[i + 1] });
      }
    }
    if (slides.length === 0 && source[0]) {
      slides.push({ card1: source[0], card2: source[0] });
    }
    return slides;
  }, [dishes]);

  const suggestionDishes = useMemo(() => {
    const suggestions = dishes.filter((d) => d.isSuggestion);
    return suggestions.length > 0 ? suggestions : dishes.slice(0, 6);
  }, [dishes]);

  const safeSlideIndex =
    featuredSlides.length > 0 ? currentSlide % featuredSlides.length : 0;

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: `${storeSettings.storeName} — Digital Menu`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast("Page link copied to clipboard!");
    }
  };

  const handleAddToCart = (product: ProductDetailsItem) => {
    addItem({
      dishId: product.id,
      title: product.title,
      price: product.price,
      serves: product.serves,
      image: product.image,
      quantity: 1,
    });
  };

  const handleOpenDetails = (dish: StoreDish) => {
    router.push(`/dish/${dish.slug || dish._id}`);
  };

  const handleNextSlide = () => {
    if (featuredSlides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % featuredSlides.length);
  };

  const handlePrevSlide = () => {
    if (featuredSlides.length === 0) return;
    setCurrentSlide(
      (prev) => (prev - 1 + featuredSlides.length) % featuredSlides.length
    );
  };

  return (
    <div className="relative w-full flex-1 flex flex-col bg-[#F4F6F3] min-h-screen">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-full bg-[#165F52] text-white text-[13px] font-medium shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <Check className="w-4 h-4 stroke-[2.5]" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="relative z-10 flex flex-col pb-[calc(105px+env(safe-area-inset-bottom,0px))]">
        {/* SECTION 1: HERO SECTION */}
        <section className="relative w-full min-h-[277px] overflow-hidden select-none flex flex-col justify-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveStoreImage(
              heroBanner?.imageUrl || "/images/hero-bg.png",
              "/images/hero-bg.png"
            )}
            alt="COCO N CURRY Hero Background"
            className="w-full h-full object-cover object-center pointer-events-none absolute inset-0"
            onError={(e) => {
              (e.target as HTMLElement).style.display = "none";
            }}
          />

          {/* Top-Right Action Circles */}
          <div className="absolute top-[17px] right-[16px] flex items-center gap-[12px] sm:gap-[15px] z-20">
            <button
              onClick={handleShare}
              aria-label="Share"
              className="w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              style={{
                background:
                  "linear-gradient(180deg, rgba(229, 229, 229, 0.13) 0%, rgba(238, 239, 237, 0.13) 65%, rgba(255, 255, 255, 0.13) 100%)",
                border: "0.5px solid rgba(0, 0, 0, 0.07)",
                boxShadow:
                  "0px 0px 2.1px rgba(0, 0, 0, 0.09), inset 0px 1px 1px #FFFFFF",
                backdropFilter: "blur(2px)",
                WebkitBackdropFilter: "blur(2px)",
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FFFFFF"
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

            <button
              onClick={() => setIsMenuOpen(true)}
              aria-label="Menu"
              className="w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              style={{
                background:
                  "linear-gradient(180deg, rgba(229, 229, 229, 0.13) 0%, rgba(238, 239, 237, 0.13) 65%, rgba(255, 255, 255, 0.13) 100%)",
                border: "0.5px solid rgba(0, 0, 0, 0.07)",
                boxShadow:
                  "0px 0px 2.1px rgba(0, 0, 0, 0.09), inset 0px 1px 1px #FFFFFF",
                backdropFilter: "blur(2px)",
                WebkitBackdropFilter: "blur(2px)",
              }}
            >
              <svg
                width="20"
                height="16"
                viewBox="0 0 20 16"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="2" y1="2" x2="18" y2="2" />
                <line x1="2" y1="8" x2="18" y2="8" />
                <line x1="2" y1="14" x2="18" y2="14" />
              </svg>
            </button>
          </div>

          {/* Left Hero Content Stack */}
          <div className="relative pt-[32px] pb-[20px] pl-[16px] pr-[12px] w-full max-w-[66%] sm:max-w-[245px] flex flex-col items-start gap-[9px] sm:gap-[10px] z-20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolveStoreImage(
                storeSettings.logoUrl || "/images/logo-text.png",
                "/images/logo-text.png"
              )}
              alt="COCO N CURRY"
              className="w-[146px] sm:w-[161px] h-[58px] sm:h-[64px] object-contain object-left"
              onError={(e) => {
                (e.target as HTMLElement).style.display = "none";
              }}
            />

            <h1 className="text-[20px] sm:text-[22px] font-medium leading-[25px] sm:leading-[27px] text-[#FFFFFF] tracking-tight">
              {heroBanner?.title || "A Taste Worth Coming Back For."}
            </h1>

            <p className="text-[11.5px] sm:text-[12px] font-normal leading-[15px] text-[#FFFFFF]">
              {heroBanner?.subtitle ||
                "Enjoy Indian, Arabic, Indo-Chinese & Continental favourites, freshly prepared for you"}
            </p>

            <a
              href={heroBanner?.ctaLink || `https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full max-w-[227px] h-[32px] rounded-[89px] px-[12px] py-[5px] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              style={{
                background: "#165F52",
                boxShadow: "inset 0px 1px 2.1px rgba(255, 255, 255, 0.49)",
              }}
            >
              <span className="text-[12px] font-normal text-[#FFFFFF] leading-none text-center whitespace-nowrap">
                {heroBanner?.ctaText || "Enquire on WhatsApp"}
              </span>
            </a>
          </div>
        </section>

        {/* SECTION 2: MEAL TIMING 2x2 GRID */}
        <section className="mt-[11px] px-[15.5px] grid grid-cols-2 gap-[10px] select-none">
          {mealSlots
            .filter((slot) => slot.isActive !== false)
            .map((meal) => (
              <div
                key={meal.slug}
                onClick={() => router.push(`/meals/${meal.slug}`)}
                className="w-full h-[104px] sm:h-[110px] rounded-[20px] py-[10px] px-[12px] sm:px-[15px] flex flex-col justify-between items-start relative overflow-hidden cursor-pointer active:scale-[0.98] transition-transform group"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.65) 100%)",
                  boxShadow:
                    "0px 3px 4px rgba(0, 0, 0, 0.18), inset 0px 2px 3.1px #FFFFFF",
                  backdropFilter: "blur(1.75px)",
                  WebkitBackdropFilter: "blur(1.75px)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveStoreImage(
                    meal.imageUrl,
                    `/images/${meal.slug}.png`
                  )}
                  alt={meal.title}
                  className="w-full h-full object-cover absolute inset-0 pointer-events-none transition-transform duration-500 group-hover:scale-105"
                />

                <div className="relative z-10 flex flex-col justify-between h-full pointer-events-none">
                  <h3 className="text-[15px] font-medium leading-none text-[#394B43]">
                    {meal.title}
                  </h3>

                  <div className="text-[12px] font-medium leading-[130%] text-[#394B43] flex flex-col">
                    {meal.timingLabel && meal.timingLabel.includes("-") ? (
                      <>
                        <span>{meal.timingLabel.split("-")[0].trim()}</span>
                        <span>{meal.timingLabel.split("-")[1].trim()}</span>
                      </>
                    ) : (
                      <>
                        <span>{meal.startTime}</span>
                        <span>{meal.endTime}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
        </section>

        {/* SECTION 3: FEATURED DISHES CAROUSEL */}
        {featuredSlides.length > 0 && (
          <section
            className="mt-[11px] w-full min-h-[468px] p-[15px] flex flex-col justify-center gap-[16px] relative overflow-hidden bg-[#0B3529] select-none"
            style={{
              backgroundImage: `url('${featuredBgUrl}')`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(ellipse at 50% -10%, rgba(212, 175, 55, 0.45) 0%, transparent 60%)",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 w-full h-[32px] flex justify-between items-center">
              <h2 className="text-[20px] font-medium leading-[22px] tracking-[-0.43px] text-[#FFFFFF]">
                Featured Dishes
              </h2>

              <button
                onClick={() => router.push("/menu")}
                className="w-[84px] h-[32px] rounded-[49px] bg-[#41615B] hover:bg-[#34514b] text-[#FFFFFF] text-[15px] font-medium flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              >
                View All
              </button>
            </div>

            <div className="relative z-10 w-full grid grid-cols-2 gap-[10px] sm:gap-[20px]">
              {[
                featuredSlides[safeSlideIndex].card1,
                featuredSlides[safeSlideIndex].card2,
              ].map((dish, cardIdx) => {
                const isUnavailable = !dish.isAvailable;
                return (
                  <div
                    key={`${dish._id}-${cardIdx}`}
                    className={`w-full h-auto min-h-[300px] sm:min-h-[338px] p-[10px] rounded-[25px] flex flex-col justify-between gap-[8px] ${
                      isUnavailable ? "opacity-80" : ""
                    }`}
                    style={{
                      background:
                        "linear-gradient(180deg, #1D4C3D 0%, #205B4A 100%)",
                      border: "0.5px solid rgba(255, 255, 255, 0.48)",
                      boxShadow:
                        "0px 5px 8.3px rgba(0, 0, 0, 0.17), inset 0px 3px 5.5px rgba(255, 255, 255, 0.35), inset 0px -4px 5.5px rgba(255, 255, 255, 0.22)",
                      backdropFilter: "blur(5.85px)",
                      WebkitBackdropFilter: "blur(5.85px)",
                    }}
                  >
                    <div className="relative w-full aspect-square sm:aspect-auto sm:h-[169px] rounded-[20px] overflow-hidden bg-black/20 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveStoreImage(dish.imageUrl)}
                        alt={dish.title}
                        className={`w-full h-full object-cover object-center ${
                          isUnavailable ? "grayscale-[60%]" : ""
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

                    <div className="flex flex-col gap-[7px] w-full pt-[2px]">
                      <div>
                        <h3 className="text-[14px] sm:text-[15px] font-medium leading-[18px] text-[#FFFFFF] line-clamp-1">
                          {dish.title}
                        </h3>
                        <p className="text-[11.5px] sm:text-[12px] italic font-normal leading-[15px] text-[#FFFFFF] mt-[1px] line-clamp-2 min-h-[30px]">
                          {dish.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => handleOpenDetails(dish)}
                        className={`w-full h-[36px] rounded-[89px] text-[15px] sm:text-[18px] font-medium flex items-center justify-center transition-all ${
                          isUnavailable
                            ? "bg-white/25 text-white/75 cursor-not-allowed"
                            : "bg-[#F0DAA6] hover:bg-[#fae7ba] active:scale-95 text-[#094339] cursor-pointer"
                        }`}
                        style={
                          isUnavailable
                            ? undefined
                            : { boxShadow: "inset 0px 3px 5.5px #FDF4DD" }
                        }
                      >
                        {isUnavailable ? "Sold Out" : "Order"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenDetails(dish)}
                        className="w-full h-[33px] rounded-[49px] bg-[rgba(9,67,57,0.34)] hover:bg-[rgba(9,67,57,0.5)] active:scale-95 transition-all border border-[rgba(255,255,255,0.31)] text-[#FFFFFF] text-[15px] sm:text-[18px] font-medium flex items-center justify-center cursor-pointer"
                      >
                        View
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Carousel Controls */}
            <div className="relative z-10 w-full h-[36px] flex justify-between items-center px-[5px]">
              <button
                onClick={handlePrevSlide}
                aria-label="Previous slide"
                className="w-[36px] h-[36px] rounded-full flex items-center justify-center bg-[rgba(255,255,255,0.18)] hover:bg-[rgba(255,255,255,0.28)] border border-[rgba(255,255,255,0.25)] text-white cursor-pointer active:scale-90 transition-all"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <div className="flex items-center gap-[6px]">
                {featuredSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`rounded-full transition-all cursor-pointer ${
                      safeSlideIndex === idx
                        ? "w-[8px] h-[8px] bg-[#FFFFFF]"
                        : "w-[6px] h-[6px] bg-[rgba(255,255,255,0.3)] hover:bg-[rgba(255,255,255,0.5)]"
                    }`}
                  />
                ))}
              </div>

              <button
                onClick={handleNextSlide}
                aria-label="Next slide"
                className="w-[36px] h-[36px] rounded-full flex items-center justify-center bg-[rgba(255,255,255,0.18)] hover:bg-[rgba(255,255,255,0.28)] border border-[rgba(255,255,255,0.25)] text-white cursor-pointer active:scale-90 transition-all"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </section>
        )}

        {/* SECTION 4: SPECIAL OFFERS & SUGGESTIONS FOR YOU */}
        <section className="mt-[16px] px-[15.5px] flex flex-col select-none">
          <a
            href={
              offerBanner?.ctaLink ||
              `https://wa.me/${whatsappDigits}?text=Assalam%20Alaikum%2C%20I%20would%20like%20to%20know%20more%20about%20COCO%20N%20CURRY%20Special%20Dining%20Offers`
            }
            target="_blank"
            rel="noopener noreferrer"
            aria-label={offerBanner?.title || "COCO N CURRY Special Dining Offers"}
            className="w-full h-[188px] rounded-[25px] overflow-hidden relative block shadow-sm cursor-pointer group active:scale-[0.99] transition-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolveStoreImage(
                offerBanner?.imageUrl || "/images/special-dining-offers.png",
                "/images/special-dining-offers.png"
              )}
              alt={offerBanner?.title || "COCO N CURRY — Special Dining Offers"}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                const img = e.target as HTMLImageElement;
                if (!img.src.includes("special-offers-banner.png")) {
                  img.src = assetPath("/images/special-offers-banner.png");
                }
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-r from-[#062A1F] via-[#0B3B2B] to-[#124E3B] p-5 flex flex-col justify-between text-white -z-10">
              <div>
                <p className="text-[10px] tracking-[0.2em] font-semibold text-[#E5C16C] uppercase">
                  {storeSettings.storeName}
                </p>
                <h3 className="text-xl font-bold font-serif text-white mt-1">
                  {offerBanner?.title || "Special Dining Offers"}
                </h3>
                <p className="text-[11.5px] text-white/80 max-w-[240px] mt-1 leading-snug">
                  {offerBanner?.subtitle ||
                    "Enjoy our signature dishes at exclusive offers, only at COCO N CURRY."}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#165F52] text-white text-[11px] font-medium border border-white/20">
                  {offerBanner?.ctaText || "Order Now on WhatsApp"}
                </span>
              </div>
            </div>
          </a>

          {/* Suggestions Header & Toggle */}
          <div className="py-[15px] w-full min-h-[62px] flex justify-between items-center gap-2">
            <h2 className="text-[18.5px] sm:text-[21px] font-medium leading-[24px] text-[#000000]">
              Suggestions for you
            </h2>

            <div className="w-[136px] sm:w-[155px] h-[32px] p-[2px] rounded-[59px] bg-[#FFFFFF] flex items-center shadow-sm relative isolate shrink-0">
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
          </div>

          {/* Suggestions Grid or Rows */}
          {viewMode === "grid" ? (
            <div className="grid grid-cols-2 gap-[9px] w-full justify-items-center">
              {suggestionDishes.map((dish, idx) => {
                const isUnavailable = !dish.isAvailable;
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
                      onClick={() => handleOpenDetails(dish)}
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
                        onClick={() => handleOpenDetails(dish)}
                        className="w-full min-h-[34px] text-[14px] sm:text-[15px] font-medium leading-[17px] sm:leading-[18px] text-[#021B17] line-clamp-2 cursor-pointer hover:underline"
                      >
                        {dish.title}
                      </h3>

                      <div className="w-full min-h-[22px] flex flex-row justify-between items-center gap-[4px]">
                        <div className="px-[6px] sm:px-[8px] h-[19px] rounded-[58px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center shrink min-w-0">
                          <span className="text-[10.5px] sm:text-[11.5px] italic font-normal leading-none text-[#0F493F] whitespace-nowrap truncate">
                            {dish.servings}
                          </span>
                        </div>

                        <span className="text-[14px] sm:text-[17px] font-semibold leading-[20px] text-right text-[#021B17] whitespace-nowrap shrink-0">
                          {dish.price} {dish.currency || "AED"}
                        </span>
                      </div>

                      <p className="w-full min-h-[42px] text-[11.5px] sm:text-[12px] italic font-normal leading-[14px] sm:leading-[15px] text-[rgba(0,0,0,0.63)] line-clamp-3">
                        {dish.description}
                      </p>

                      <div className="w-full flex flex-col items-start gap-[5px] mt-auto pt-[2px]">
                        <AddOrStepperButton
                          dishId={dish.slug || dish._id}
                          title={dish.title}
                          price={dish.price}
                          serves={dish.servings}
                          image={dish.imageUrl}
                          variant="grid"
                          textSizeClass="text-[14px] sm:text-[16px]"
                          disabled={isUnavailable}
                          disabledLabel="Sold Out"
                        />

                        <button
                          type="button"
                          disabled={isUnavailable}
                          onClick={() => handleOpenDetails(dish)}
                          className={`w-full h-[31px] py-[5px] px-[12px] rounded-[89px] border flex items-center justify-center text-[14px] sm:text-[16px] font-normal leading-[19px] whitespace-nowrap ${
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
          ) : (
            <div className="flex flex-col gap-[12px] w-full">
              {suggestionDishes.map((dish, idx) => {
                const isUnavailable = !dish.isAvailable;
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
                        onClick={() => handleOpenDetails(dish)}
                        className="relative w-[104px] h-[104px] sm:w-[126px] sm:h-[125px] rounded-[20px] overflow-hidden bg-black/5 shrink-0 cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveStoreImage(dish.imageUrl)}
                          alt={dish.title}
                          className={`w-full h-full object-cover object-center hover:scale-105 transition-transform duration-300 ${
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
                          onClick={() => handleOpenDetails(dish)}
                          className="text-[16px] sm:text-[18px] font-medium leading-[20px] sm:leading-[22px] text-[#021B17] truncate w-full cursor-pointer"
                        >
                          {dish.title}
                        </h3>

                        <div className="w-full flex flex-row justify-between items-center gap-[6px]">
                          <div className="px-[7px] sm:px-[8px] h-[19px] rounded-[58px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center shrink min-w-0">
                            <span className="text-[11px] sm:text-[12px] italic font-normal leading-none text-[#0F493F] whitespace-nowrap truncate">
                              {dish.servings}
                            </span>
                          </div>
                          <span className="text-[17px] sm:text-[20px] font-semibold leading-[22px] text-[#021B17] whitespace-nowrap shrink-0">
                            {dish.price} {dish.currency || "AED"}
                          </span>
                        </div>

                        <p className="text-[11.5px] sm:text-[12px] italic font-normal leading-[15px] text-[rgba(0,0,0,0.63)] line-clamp-2">
                          {dish.description}
                        </p>
                      </div>
                    </div>

                    <div className="w-full h-[31px] flex flex-row items-center gap-[5px]">
                      <AddOrStepperButton
                        dishId={dish.slug || dish._id}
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
                        onClick={() => handleOpenDetails(dish)}
                        className={`flex-1 h-[31px] rounded-[89px] border flex items-center justify-center text-[14px] sm:text-[16px] font-normal whitespace-nowrap ${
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
          )}

          <div className="py-[15px] w-full">
            <button
              onClick={() => router.push("/menu")}
              className="w-full h-[39px] rounded-[20px] bg-[#32433B] hover:bg-[#25322c] active:scale-95 transition-all text-[#FFFFFF] text-[16px] font-medium flex items-center justify-center cursor-pointer"
              style={{
                boxShadow: "inset 0px 4px 4px rgba(255, 255, 255, 0.24)",
              }}
            >
              View Our Complete Menu
            </button>
          </div>
        </section>
      </div>

      <FloatingBottomNav />

      <HamburgerMenuModal
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onLocateClick={() => setIsLocateOpen(true)}
        onContactClick={() => setIsContactOpen(true)}
      />

      <LocateQissaModal
        isOpen={isLocateOpen}
        onClose={() => setIsLocateOpen(false)}
      />

      <ContactUsModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
      />

      <ProductDetailsModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
        onAddToCart={(product) => {
          handleAddToCart(product);
        }}
      />
    </div>
  );
}
