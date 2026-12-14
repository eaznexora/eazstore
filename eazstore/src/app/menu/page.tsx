"use client";

import React, { useState, useMemo, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useStoreData, StoreDish } from "@/context/StoreDataContext";
import { resolveStoreImage } from "@/lib/api";
import { assetPath } from "@/utils/assetPath";
import { AddOrStepperButton } from "@/components/ui/AddOrStepperButton";
import FloatingBottomNav from "@/components/ui/FloatingBottomNav";
import ProductDetailsModal, {
  ProductDetailsItem,
} from "@/components/home/ProductDetailsModal";
import HamburgerMenuModal from "@/components/home/HamburgerMenuModal";
import MenuFilterModal, {
  applyMenuFilters,
  countActiveFilters,
  DEFAULT_MENU_FILTERS,
  MenuFilters,
} from "@/components/menu/MenuFilterModal";
import { smartSearchDishes } from "@/lib/smartSearch";
import { LayoutGrid, X } from "lucide-react";

const SMART_SEARCH_CHIPS = [
  "Biryani",
  "Under 20 AED",
  "Spicy",
  "Breakfast",
];

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F6F3]" />}>
      <MenuPageContent />
    </Suspense>
  );
}

function getDishCategoryKey(dish: StoreDish): { id: string; name: string } {
  if (typeof dish.categoryId === "object" && dish.categoryId !== null) {
    return {
      id: dish.categoryId._id || "",
      name: dish.categoryId.name || "",
    };
  }
  return { id: String(dish.categoryId || ""), name: "" };
}

function MenuPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { categories, dishes, getBannerImage } = useStoreData();
  const menuTopBannerUrl = getBannerImage(
    "menu_top_banner",
    "/images/menu-bg.png"
  );
  const popularBgUrl = getBannerImage(
    "menu_popular_bg",
    "/images/ramadan-special-bg.png"
  );

  // State management
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filters, setFilters] = useState<MenuFilters>(DEFAULT_MENU_FILTERS);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "rows">("grid");
  const [currentSlide, setCurrentSlide] = useState(0);

  const rotatingPlaceholders = useMemo(() => {
    const firstDish = dishes[0]?.title || "Chicken Dum Biryani";
    const secondDish =
      dishes.find((d) => /tea|chai|coffee|kunafa/i.test(d.title))?.title ||
      "Karak Tea";
    return [
      `Try "${firstDish}"...`,
      'Try "Under 20 AED"...',
      'Try "Spicy Mandi"...',
      `Try "${secondDish}"...`,
    ];
  }, [dishes]);

  useEffect(() => {
    if (searchQuery) return;
    const timer = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % rotatingPlaceholders.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [searchQuery, rotatingPlaceholders.length]);

  // Modals state
  const [selectedProduct, setSelectedProduct] =
    useState<ProductDetailsItem | null>(null);
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);

  // Sticky Category Pill Bar State & Refs
  const originalCategoryStripRef = useRef<HTMLDivElement>(null);
  const stickyPillsRowRef = useRef<HTMLDivElement>(null);
  const [isStickyVisible, setIsStickyVisible] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>(
    categories[0]?.name || "Biryani & Pulao"
  );

  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0].name);
    }
  }, [categories, activeCategory]);

  const popularSlides = useMemo(() => {
    const popular = dishes.filter((d) => d.isTodaysSpecial);
    const featuredFallback = dishes.filter((d) => d.isFeatured);
    const source =
      popular.length > 0
        ? popular
        : featuredFallback.length > 0
          ? featuredFallback
          : dishes.slice(0, 6);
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

  const safeSlideIdx =
    popularSlides.length > 0 ? currentSlide % popularSlides.length : 0;

  // Scroll listener for sticky visibility and live scroll-spy
  useEffect(() => {
    const handleScroll = () => {
      if (originalCategoryStripRef.current) {
        const stripRect =
          originalCategoryStripRef.current.getBoundingClientRect();
        setIsStickyVisible(stripRect.bottom <= 0);
      }

      const sections = categories.map((cat) => ({
        name: cat.name,
        id: cat._id,
        el: document.getElementById(`category-section-${cat._id}`),
      }));

      for (let i = sections.length - 1; i >= 0; i--) {
        const sec = sections[i];
        if (sec.el) {
          const rect = sec.el.getBoundingClientRect();
          if (rect.top <= 140) {
            setActiveCategory(sec.name);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [categories]);

  // Auto-scroll sticky pill row horizontally ONLY
  useEffect(() => {
    const container = stickyPillsRowRef.current;
    if (!container || !isStickyVisible) return;
    const activePill = container.querySelector(
      `[data-category="${CSS.escape(activeCategory)}"]`
    ) as HTMLElement | null;

    if (activePill) {
      const targetLeft =
        activePill.offsetLeft -
        container.clientWidth / 2 +
        activePill.clientWidth / 2;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: "smooth",
      });
    }
  }, [activeCategory, isStickyVisible]);

  // Smooth scroll to category section
  const scrollToCategory = (categoryName: string, categoryId: string) => {
    setActiveCategory(categoryName);
    if (searchQuery) setSearchQuery("");
    if (selectedCategory) setSelectedCategory(null);

    setTimeout(() => {
      const el = document.getElementById(`category-section-${categoryId}`);
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollTop =
          window.pageYOffset || document.documentElement.scrollTop;
        const targetY = rect.top + scrollTop - 75;
        window.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });
      }
    }, 40);
  };

  const handleSelectAllCategories = () => {
    setSelectedCategory(null);
    setActiveCategory("All");
    setTimeout(() => {
      const el = document.getElementById("complete-menu-heading");
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollTop =
          window.pageYOffset || document.documentElement.scrollTop;
        window.scrollTo({
          top: Math.max(0, rect.top + scrollTop - 75),
          behavior: "smooth",
        });
      }
    }, 40);
  };

  // Sync category from URL param if present
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) {
      const match = categories.find(
        (c) =>
          c.name.toLowerCase() === cat.toLowerCase() ||
          c.slug.toLowerCase() === cat.toLowerCase()
      );
      if (match) {
        setSelectedCategory(match.name);
      }
    }
  }, [searchParams, categories]);

  const handleOpenDetails = (dish: StoreDish) => {
    router.push(`/dish/${dish.slug || dish._id}`);
  };

  const handlePrevSlide = () => {
    if (popularSlides.length === 0) return;
    setCurrentSlide((prev) =>
      prev === 0 ? popularSlides.length - 1 : prev - 1
    );
  };

  const handleNextSlide = () => {
    if (popularSlides.length === 0) return;
    setCurrentSlide((prev) =>
      prev === popularSlides.length - 1 ? 0 : prev + 1
    );
  };

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => {
      map.set(cat._id, cat.name);
    });
    return map;
  }, [categories]);

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters]
  );

  // Dynamic smart search + drawer filtering
  const filteredDishes = useMemo(() => {
    let base = dishes;

    if (selectedCategory) {
      base = base.filter((item) => {
        const catInfo = getDishCategoryKey(item);
        const catName =
          catInfo.name || categoryNameById.get(catInfo.id) || "";
        return catName.toLowerCase() === selectedCategory.toLowerCase();
      });
    }

    const afterSearch = searchQuery.trim()
      ? smartSearchDishes(base, categoryNameById, searchQuery).dishes
      : base;

    return applyMenuFilters(afterSearch, filters);
  }, [dishes, selectedCategory, categoryNameById, searchQuery, filters]);

  const useFlatSortedResults =
    Boolean(searchQuery.trim()) || filters.sortBy !== "recommended";

  const filteredCategories = useMemo(() => {
    const allowedIds = new Set(filteredDishes.map((d) => d._id));

    return categories
      .map((cat) => {
        const items = filteredDishes.filter((item) => {
          if (!allowedIds.has(item._id)) return false;
          const catInfo = getDishCategoryKey(item);
          return (
            catInfo.id === cat._id ||
            (catInfo.name &&
              catInfo.name.toLowerCase() === cat.name.toLowerCase())
          );
        });

        return {
          ...cat,
          items,
        };
      })
      .filter((cat) => {
        if (selectedCategory && cat.name !== selectedCategory) {
          return false;
        }
        return cat.items.length > 0;
      });
  }, [categories, filteredDishes, selectedCategory]);

  const renderDishesList = (dishList: StoreDish[], keyPrefix: string) =>
    viewMode === "grid" ? (
      <div className="grid grid-cols-2 gap-[9px] w-full justify-items-center">
        {dishList.map((dish, idx) => {
          const isUnavailable = !dish.isAvailable;
          return (
            <div
              key={`${keyPrefix}-grid-${dish._id}-${idx}`}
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
                      "/images/chicken-biryani.png"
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
                <h4
                  onClick={() => handleOpenDetails(dish)}
                  className="w-full min-h-[34px] text-[14px] sm:text-[15px] font-medium leading-[17px] sm:leading-[18px] text-[#021B17] line-clamp-2 cursor-pointer hover:underline"
                >
                  {dish.title}
                </h4>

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
        {dishList.map((dish, idx) => {
          const isUnavailable = !dish.isAvailable;
          return (
            <div
              key={`${keyPrefix}-row-${dish._id}-${idx}`}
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
                  <h4
                    onClick={() => handleOpenDetails(dish)}
                    className="text-[16px] sm:text-[18px] font-medium leading-[20px] sm:leading-[22px] text-[#021B17] truncate w-full cursor-pointer hover:underline"
                  >
                    {dish.title}
                  </h4>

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
    );

  return (
    <div className="w-full sm:max-w-[430px] sm:mx-auto min-h-screen bg-[#F4F6F3] relative pb-[calc(115px+env(safe-area-inset-bottom,0px))] select-none flex flex-col overflow-x-clip">
      {/* STICKY COMPACT CATEGORY PILL BAR */}
      <div className="fixed top-0 left-0 right-0 flex justify-center z-30 pointer-events-none select-none">
        <div
          className={`w-full sm:max-w-[430px] transition-[transform,opacity] duration-250 ease-out ${
            isStickyVisible
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 -translate-y-full pointer-events-none"
          }`}
        >
          <div className="w-full bg-[#F4F6F3]/95 backdrop-blur-md border-t-[5px] border-t-[#A06D2A] shadow-[0px_4px_14px_rgba(0,0,0,0.06)] py-[10px] px-[16px]">
            <div
              ref={stickyPillsRowRef}
              className="flex flex-row items-center gap-[10px] overflow-x-auto no-scrollbar"
            >
              <button
                data-category="All"
                type="button"
                onClick={handleSelectAllCategories}
                className="h-[44px] px-[20px] rounded-[16px] text-[16px] font-medium whitespace-nowrap shrink-0 flex items-center justify-center transition-colors duration-200 ease-out cursor-pointer active:scale-95"
                style={
                  !selectedCategory && activeCategory === "All"
                    ? {
                        background:
                          "linear-gradient(180deg, #32433B 0%, #24352D 100%)",
                        boxShadow:
                          "inset 0px 2px 3px rgba(255, 255, 255, 0.25), 0px 2px 6px rgba(50, 67, 59, 0.22)",
                        color: "#FFFFFF",
                      }
                    : {
                        backgroundColor: "rgba(255, 255, 255, 0.85)",
                        color: "#32433B",
                        border: "0.5px solid rgba(0, 0, 0, 0.08)",
                      }
                }
              >
                All
              </button>

              {categories.map((cat) => {
                const isActive =
                  selectedCategory === cat.name ||
                  (!selectedCategory &&
                    (activeCategory || categories[0]?.name) === cat.name);

                return (
                  <button
                    key={`sticky-${cat._id}`}
                    data-category={cat.name}
                    type="button"
                    onClick={() => scrollToCategory(cat.name, cat._id)}
                    className="h-[44px] px-[22px] rounded-[16px] text-[16px] font-medium whitespace-nowrap shrink-0 flex items-center justify-center transition-colors duration-200 ease-out cursor-pointer active:scale-95"
                    style={
                      isActive
                        ? {
                            background:
                              "linear-gradient(180deg, #32433B 0%, #24352D 100%)",
                            boxShadow:
                              "inset 0px 2px 3px rgba(255, 255, 255, 0.25), 0px 2px 6px rgba(50, 67, 59, 0.22)",
                            color: "#FFFFFF",
                          }
                        : {
                            background:
                              "linear-gradient(180deg, #ECECEC 0%, #FFFFFF 100%)",
                            border: "0.8px solid #DCDCDC",
                            boxShadow:
                              "inset 0px 3px 3px #FFFFFF, 0px 2px 5px rgba(0, 0, 0, 0.04)",
                            color: "#26352E",
                          }
                    }
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* TOP EMERALD HEADER + GOLD STRIP */}
      <header
        className="w-full h-[188px] relative z-20 overflow-hidden flex flex-col justify-between"
        style={{
          backgroundColor: "#32433B",
          backgroundImage: `url('${menuTopBannerUrl}')`,
          backgroundSize: "cover",
          backgroundPosition: "center right",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="pt-[18px] px-[16px] w-full flex justify-between items-center">
          <Link
            href="/"
            className="w-[151px] h-[54px] block transition-transform active:scale-95"
            aria-label="COCO N CURRY Home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetPath("/images/logo-text.png")}
              alt="COCO N CURRY"
              className="w-[151px] h-[54px] object-contain"
            />
          </Link>
        </div>

        <div className="px-[16px]">
          <h1 className="text-[26px] font-medium leading-[31px] text-[#FFFFFF] drop-shadow-sm">
            Explore Our Menu
          </h1>
        </div>

        <div className="px-[16px] pb-[10px] w-full flex items-center gap-[12px] sm:gap-[20px]">
          <div
            className="flex-1 h-[48px] rounded-[1000px] px-[14px] flex items-center gap-[10px] relative transition-all"
            style={{
              background:
                "linear-gradient(0deg, rgba(68, 68, 68, 0.6), rgba(68, 68, 68, 0.6)), linear-gradient(0deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.25)), rgba(0, 0, 0, 0.25)",
              backgroundBlendMode: "plus-lighter, normal, normal",
              boxShadow:
                "1.25px 0px 0px -0.75px #D0D0D0, -1.25px 0px 0px -0.75px #D0D0D0, 0px 0px 0px 0.5px #E8E8E8, 0px 8px 15px rgba(0, 0, 0, 0.02)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
            }}
          >
            <svg
              className="w-[21px] h-[21px] text-white shrink-0 stroke-current fill-none"
              viewBox="0 0 24 24"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>

            <input
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                rotatingPlaceholders[
                  placeholderIndex % rotatingPlaceholders.length
                ]
              }
              aria-label="Search menu dishes"
              className="w-full bg-transparent text-[#FFFFFF] placeholder:text-white/85 text-[16px] outline-none select-text relative z-10 pointer-events-auto"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="w-6 h-6 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer active:scale-90 shrink-0"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFilterOpen(true)}
            aria-label="Open menu filters"
            title="Filter & Sort Menu"
            className="w-[50px] h-[50px] rounded-[50px] shrink-0 flex items-center justify-center cursor-pointer active:scale-90 transition-transform relative"
            style={{
              background:
                "linear-gradient(180deg, rgba(229, 229, 229, 0.3) 0%, rgba(238, 239, 237, 0.3) 65%, rgba(255, 255, 255, 0.3) 100%)",
              border: "0.5px solid rgba(0, 0, 0, 0.07)",
              boxShadow:
                "0px 0px 2.1px rgba(0, 0, 0, 0.09), inset 0px 1px 1px #FFFFFF",
              backdropFilter: "blur(2px)",
              WebkitBackdropFilter: "blur(2px)",
            }}
          >
            <svg
              className="w-[17px] h-[12px] text-white stroke-current fill-none"
              viewBox="0 0 17 12"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="1" y1="1" x2="16" y2="1" />
              <line x1="3.5" y1="6" x2="13.5" y2="6" />
              <line x1="6" y1="11" x2="11" y2="11" />
            </svg>
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#1BB29E] text-white text-[10.5px] font-bold flex items-center justify-center shadow-sm">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="w-full h-[5px] bg-[#A06D2A] shrink-0 z-20" />

      {/* SMART SEARCH QUICK CHIPS */}
      {(isSearchFocused || !searchQuery) && (
        <div className="mt-[10px] px-[16px] flex items-center gap-[7px] overflow-x-auto no-scrollbar relative z-10 shrink-0">
          {SMART_SEARCH_CHIPS.map((chip) => {
            const isChipActive =
              searchQuery.trim().toLowerCase() === chip.toLowerCase();
            return (
              <button
                key={chip}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  setSearchQuery((prev) =>
                    prev.trim().toLowerCase() === chip.toLowerCase() ? "" : chip
                  )
                }
                className={`h-[30px] px-3 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isChipActive
                    ? "bg-[#32433B] text-white"
                    : "bg-white/85 text-[#32433B] border border-black/10 hover:bg-white"
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>
      )}

      {/* HORIZONTAL CATEGORY CARDS STRIP (hidden during active search/filter so results sit immediately below search) */}
      {!useFlatSortedResults && activeFilterCount === 0 && (
        <section
          ref={originalCategoryStripRef}
          className="mt-[11px] pl-[16px] pr-[16px] flex flex-row items-center gap-[8px] overflow-x-auto no-scrollbar relative z-10 shrink-0"
        >
        <button
          type="button"
          onClick={handleSelectAllCategories}
          className={`min-w-[92px] h-[138px] p-[8px] rounded-[15px] shrink-0 flex flex-col items-center justify-between cursor-pointer transition-transform active:scale-95 ${
            !selectedCategory ? "ring-2 ring-[#32433B]" : ""
          }`}
          style={{
            background: "linear-gradient(180deg, #ECECEC 0%, #FFFFFF 100%)",
            border: !selectedCategory
              ? "1px solid #32433B"
              : "1px solid #D0D0D0",
            boxShadow: "inset 0px 4px 3.4px #FFFFFF",
          }}
        >
          <div className="w-[80px] h-[80px] rounded-[10px] bg-[#32433B]/10 flex items-center justify-center shrink-0">
            <LayoutGrid className="w-8 h-8 text-[#32433B]" />
          </div>
          <span className="text-[13px] font-medium text-[#021B17]">All</span>
        </button>

        {categories.map((cat) => {
          const isActive =
            selectedCategory === cat.name ||
            (!selectedCategory && activeCategory === cat.name);

          return (
            <div
              key={cat._id}
              onClick={() => scrollToCategory(cat.name, cat._id)}
              className={`min-w-[102px] max-w-[115px] h-[138px] p-[8px] rounded-[15px] shrink-0 flex flex-col items-center justify-between cursor-pointer transition-transform active:scale-95 ${
                isActive ? "ring-2 ring-[#32433B]" : ""
              }`}
              style={{
                background: "linear-gradient(180deg, #ECECEC 0%, #FFFFFF 100%)",
                border: isActive ? "1px solid #32433B" : "1px solid #D0D0D0",
                boxShadow: "inset 0px 4px 3.4px #FFFFFF",
              }}
            >
              <div className="w-[80px] h-[80px] rounded-[10px] overflow-hidden bg-black/5 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveStoreImage(
                    cat.imageUrl,
                    "/images/cat-biryani-real.png"
                  )}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = assetPath(
                      "/images/chicken-biryani.jpg"
                    );
                  }}
                />
              </div>

              <span className="text-[13px] font-medium leading-[15px] text-[#32433B] text-center line-clamp-2 px-0.5">
                {cat.name}
              </span>
            </div>
          );
        })}
        </section>
      )}

      {/* POPULAR PICKS DARK EMERALD CAROUSEL */}
      {!useFlatSortedResults &&
        activeFilterCount === 0 &&
        popularSlides.length > 0 && (
          <section
          className="mt-[18px] w-full min-h-[453px] py-[20px] px-[15px] flex flex-col justify-center gap-[16px] relative overflow-hidden bg-[#0B3529] select-none z-10"
          style={{
            backgroundImage: `url('${popularBgUrl}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="h-[22px] w-full flex justify-between items-center">
            <h2 className="text-[20px] font-medium leading-[22px] tracking-[-0.43px] text-[#FFFFFF]">
              Popular Picks
            </h2>
          </div>

          <div className="w-full grid grid-cols-2 gap-[10px] sm:gap-[20px]">
            {[
              popularSlides[safeSlideIdx].card1,
              popularSlides[safeSlideIdx].card2,
            ].map((dish, cardIdx) => {
              const isUnavailable = !dish.isAvailable;
              return (
                <div
                  key={`${dish._id}-${cardIdx}`}
                  className={`h-auto min-h-[296px] sm:min-h-[323px] p-[10px] rounded-[25px] flex flex-col items-center justify-between gap-[8px] box-border text-center ${
                    isUnavailable ? "opacity-80" : ""
                  }`}
                  style={{
                    background:
                      "linear-gradient(180deg, #1D4C3D 0%, #205B4A 100%)",
                    border: "0.5px solid rgba(255, 255, 255, 0.48)",
                    boxShadow:
                      "0px 5px 8.3px rgba(0, 0, 0, 0.17), inset 0px 3px 5.5px rgba(255, 255, 255, 0.35), inset 0px -4px 5.5px rgba(255, 255, 255, 0.22)",
                  }}
                >
                  <div className="relative w-full aspect-square sm:aspect-auto sm:h-[169px] rounded-[20px] overflow-hidden bg-black/10 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveStoreImage(dish.imageUrl)}
                      alt={dish.title}
                      className={`w-full h-full object-cover ${
                        isUnavailable ? "grayscale-[60%]" : ""
                      }`}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = assetPath(
                          "/images/chicken-biryani.png"
                        );
                      }}
                    />
                    {isUnavailable && (
                      <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/75 text-white text-[10.5px] font-semibold">
                        Sold Out
                      </span>
                    )}
                  </div>

                  <div className="w-full flex flex-col items-center gap-[4px] px-1">
                    <h3 className="text-[14px] sm:text-[15px] font-medium leading-tight text-[#FFFFFF] line-clamp-1 w-full">
                      {dish.title}
                    </h3>
                    <p className="text-[11.5px] sm:text-[12px] font-normal leading-snug text-[#FFFFFF]/85 line-clamp-2">
                      {dish.description}
                    </p>
                  </div>

                  <div className="w-full flex flex-col items-center gap-[6px]">
                    <button
                      type="button"
                      disabled={isUnavailable}
                      onClick={() => handleOpenDetails(dish)}
                      className={`w-full h-[29px] rounded-[89px] text-[14.5px] sm:text-[16px] font-medium flex items-center justify-center transition-transform ${
                        isUnavailable
                          ? "bg-white/25 text-white/75 cursor-not-allowed"
                          : "bg-[#F0DAA6] shadow-[inset_0px_3px_5.5px_#FDF4DD] text-[#094339] cursor-pointer active:scale-95"
                      }`}
                    >
                      {isUnavailable ? "Sold Out" : "Order"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenDetails(dish)}
                      className="w-full h-[25px] rounded-[49px] bg-[rgba(9,67,57,0.34)] border border-[rgba(255,255,255,0.31)] text-[#FFFFFF] text-[12px] font-medium flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                    >
                      View
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="h-[36px] w-full flex justify-between items-center px-2">
            <button
              type="button"
              onClick={handlePrevSlide}
              aria-label="Previous slide"
              className="w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform text-white"
              style={{
                background:
                  "linear-gradient(180deg, rgba(229, 229, 229, 0.25) 0%, rgba(255, 255, 255, 0.25) 100%)",
                border: "0.5px solid rgba(255, 255, 255, 0.3)",
                boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09)",
                backdropFilter: "blur(2px)",
              }}
            >
              <svg
                className="w-4 h-4 text-white stroke-current fill-none"
                viewBox="0 0 24 24"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <div className="flex items-center gap-[6px]">
              {popularSlides.map((_, i) => (
                <span
                  key={i}
                  className={`rounded-full transition-all duration-300 ${
                    safeSlideIdx === i
                      ? "w-[8px] h-[8px] bg-[#FFFFFF]"
                      : "w-[6px] h-[6px] bg-[rgba(255,255,255,0.3)]"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNextSlide}
              aria-label="Next slide"
              className="w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform text-white"
              style={{
                background:
                  "linear-gradient(180deg, rgba(229, 229, 229, 0.25) 0%, rgba(255, 255, 255, 0.25) 100%)",
                border: "0.5px solid rgba(255, 255, 255, 0.3)",
                boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09)",
                backdropFilter: "blur(2px)",
              }}
            >
              <svg
                className="w-4 h-4 text-white stroke-current fill-none"
                viewBox="0 0 24 24"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </section>
      )}

      {/* COMPLETE MENU SECTION */}
      <section className="px-[16px] relative z-10">
        <div
          id="complete-menu-heading"
          className="py-[15px] w-full min-h-[62px] flex justify-between items-center gap-2"
        >
          <h2 className="text-[20px] sm:text-[24px] font-medium leading-[26px] sm:leading-[29px] text-[#000000]">
            Complete Menu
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

        {(useFlatSortedResults ? filteredDishes.length === 0 : filteredCategories.length === 0) ? (
          <div className="py-12 text-center text-gray-500">
            <p className="text-lg font-medium">No dishes found</p>
            <p className="text-sm mt-1">
              Try searching for something else or clearing filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory(null);
                setFilters(DEFAULT_MENU_FILTERS);
              }}
              className="mt-4 px-4 py-2 rounded-full bg-[#32433B] text-white text-xs font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : useFlatSortedResults ? (
          <div className="flex flex-col gap-3 mb-6">
            <div className="flex items-center justify-between px-1">
              <span className="text-[13px] font-medium text-[#32433B]">
                Showing {filteredDishes.length}{" "}
                {filteredDishes.length === 1 ? "dish" : "dishes"}
              </span>
              {(searchQuery || activeFilterCount > 0 || selectedCategory) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory(null);
                    setFilters(DEFAULT_MENU_FILTERS);
                  }}
                  className="text-[12.5px] font-semibold text-[#016766] cursor-pointer hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            {renderDishesList(filteredDishes, "flat")}
          </div>
        ) : (
          filteredCategories.map((category) => (
            <div
              key={category._id}
              id={`category-section-${category._id}`}
              style={{ scrollMarginTop: "75px" }}
              className="mb-[24px] flex flex-col gap-[9px]"
            >
              <div className="w-full min-h-[97px] py-[13px] px-[16px] rounded-[22px] bg-[#FFFFFF] flex flex-col items-start gap-[8px] shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
                <h3 className="text-[24px] font-medium leading-[26px] tracking-[-0.43px] text-[#32433B]">
                  {category.name}
                </h3>
                <p className="text-[14px] italic font-normal leading-[17px] text-[rgba(0,0,0,0.63)]">
                  {category.description}
                </p>
              </div>

              {renderDishesList(category.items, category._id)}
            </div>
          ))
        )}
      </section>

      {/* FLOATING BOTTOM DOCK (synced directly with OrderContext totalItemsCount) */}
      <FloatingBottomNav activeTabOverride="menu" />

      <ProductDetailsModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
      />

      <HamburgerMenuModal
        isOpen={isHamburgerOpen}
        onClose={() => setIsHamburgerOpen(false)}
      />

      <MenuFilterModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        initialFilters={filters}
        dishes={dishes}
        onApply={(nextFilters) => setFilters(nextFilters)}
      />
    </div>
  );
}
