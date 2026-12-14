"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Search, Sparkles, Star } from "lucide-react";
import CustomSelect from "@/components/ui/CustomSelect";
import {
  adminAssetPath,
  apiFetch,
  DISH_PLACEHOLDER_DATA_URI,
  resolveImageUrl,
} from "@/lib/api";

export default function SpecialItemsPage() {
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filterMode, setFilterMode] = useState("all");
  const [savingMap, setSavingMap] = useState({});

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [menuRes, catRes] = await Promise.all([
        apiFetch("/menu"),
        apiFetch("/categories"),
      ]);
      setDishes(Array.isArray(menuRes.items) ? menuRes.items : []);
      setCategories(Array.isArray(catRes.categories) ? catRes.categories : []);
    } catch (err) {
      setError(err.message || "Failed to load menu items.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleToggleFlag = async (dish, field) => {
    const key = `${dish._id}:${field}`;
    const nextValue = !dish[field];
    setSavingMap((prev) => ({ ...prev, [key]: true }));
    setError("");

    setDishes((prev) =>
      prev.map((d) => (d._id === dish._id ? { ...d, [field]: nextValue } : d))
    );

    try {
      const res = await apiFetch(`/menu/${dish._id}`, {
        method: "PUT",
        body: JSON.stringify({ [field]: nextValue }),
      });

      const updatedDish = res.item || { ...dish, [field]: nextValue };
      setDishes((prev) =>
        prev.map((d) => (d._id === dish._id ? updatedDish : d))
      );

      const label =
        field === "isFeatured" ? "Featured Dishes" : "Popular Picks";
      showToast(
        `${dish.title} ${nextValue ? "enabled in" : "removed from"} ${label}.`
      );
    } catch (err) {
      setDishes((prev) =>
        prev.map((d) =>
          d._id === dish._id ? { ...d, [field]: !nextValue } : d
        )
      );
      setError(err.message || "Failed to update dish.");
    } finally {
      setSavingMap((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const stats = useMemo(
    () => ({
      featuredCount: dishes.filter((d) => d.isFeatured).length,
      popularCount: dishes.filter((d) => d.isTodaysSpecial).length,
    }),
    [dishes]
  );

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dishes.filter((dish) => {
      const catId =
        typeof dish.categoryId === "object" && dish.categoryId !== null
          ? dish.categoryId._id
          : dish.categoryId;

      if (selectedCategory !== "all" && catId !== selectedCategory) {
        return false;
      }

      if (filterMode === "featured" && !dish.isFeatured) return false;
      if (filterMode === "popular" && !dish.isTodaysSpecial) return false;

      if (!q) return true;
      return (
        String(dish.title || "")
          .toLowerCase()
          .includes(q) ||
        String(dish.description || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [dishes, selectedCategory, filterMode, searchQuery]);

  return (
    <main className="min-h-screen md:min-h-0 bg-[#F4F6F3] pb-28 md:pb-12">
      {toast && (
        <div className="fixed top-5 right-5 z-50 px-4 py-2.5 rounded-full bg-[#32433B] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#71E1CC] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="w-full max-w-[1223px] mx-auto px-4 md:px-0 pt-3 md:pt-1 space-y-5">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <Link
              href="/"
              aria-label="Back to Dashboard"
              className="w-[46px] h-[46px] rounded-full bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] backdrop-blur-sm flex items-center justify-center shrink-0"
            >
              <img
                src={adminAssetPath("/icons/buttons/back.svg")}
                alt="Back"
                className="w-[17px] h-[17px] object-contain"
              />
            </Link>
            <div>
              <h1 className="text-[22px] font-medium text-black leading-tight">
                Featured &amp; Popular Picks
              </h1>
              <p className="text-[13px] text-[#606060]">
                Control which dishes appear in Home Featured Dishes and Menu
                Popular Picks carousels
              </p>
            </div>
          </div>

          <Link
            href="/menu"
            className="hidden sm:inline-flex px-4 h-[40px] rounded-full bg-[#32433B] text-white text-[13.5px] font-medium items-center justify-center hover:bg-[#27352e] transition-colors shrink-0"
          >
            Manage Full Menu
          </Link>
        </header>

        {/* 2 Summary Filter KPI Cards */}
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          <button
            type="button"
            onClick={() =>
              setFilterMode((prev) =>
                prev === "featured" ? "all" : "featured"
              )
            }
            className={`rounded-[20px] p-4 bg-white text-left border transition-all cursor-pointer ${
              filterMode === "featured"
                ? "border-[#0088FF] ring-2 ring-[#0088FF]/20"
                : "border-black/5"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#606060]">
                Home: Featured Dishes
              </span>
              <Star className="w-4 h-4 text-[#0088FF]" />
            </div>
            <p className="text-[28px] font-semibold text-[#021B17] mt-1 leading-none">
              {stats.featuredCount}
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              setFilterMode((prev) => (prev === "popular" ? "all" : "popular"))
            }
            className={`rounded-[20px] p-4 bg-white text-left border transition-all cursor-pointer ${
              filterMode === "popular"
                ? "border-[#D97706] ring-2 ring-[#F59E0B]/20"
                : "border-black/5"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#606060]">
                Menu: Popular Picks
              </span>
              <Sparkles className="w-4 h-4 text-[#D97706]" />
            </div>
            <p className="text-[28px] font-semibold text-[#021B17] mt-1 leading-none">
              {stats.popularCount}
            </p>
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 h-[48px] rounded-full px-4 bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] flex items-center gap-2.5">
            <Search className="w-4 h-4 text-black/60 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes by name or description..."
              className="w-full bg-transparent outline-none text-[15px] text-black placeholder:text-black/60"
            />
          </div>

          <CustomSelect
            value={selectedCategory}
            onChange={(val) => setSelectedCategory(val)}
            searchable
            searchPlaceholder="Search category..."
            placeholder="All Categories"
            className="w-full md:w-[210px]"
            triggerClassName="w-full h-[48px] px-4 rounded-full bg-white border border-black/10 text-[14px] font-medium text-[#021B17] flex items-center justify-between gap-2 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0088FF]/25"
            options={[
              { value: "all", label: "All Categories" },
              ...categories.map((cat) => ({
                value: cat._id,
                label: cat.name,
              })),
            ]}
          />

          <CustomSelect
            value={filterMode}
            onChange={(val) => setFilterMode(val)}
            placeholder="All Dishes"
            className="w-full md:w-[210px]"
            triggerClassName="w-full h-[48px] px-4 rounded-full bg-white border border-black/10 text-[14px] font-medium text-[#021B17] flex items-center justify-between gap-2 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0088FF]/25"
            options={[
              { value: "all", label: "All Dishes" },
              { value: "featured", label: "Featured Dishes Only" },
              { value: "popular", label: "Popular Picks Only" },
            ]}
          />
        </div>

        {error && (
          <div className="px-4 py-3 rounded-[14px] bg-red-50 border border-red-200 text-red-700 text-[13.5px]">
            {error}
          </div>
        )}

        {/* Dishes List with 2 Clean Toggle Switches */}
        {isLoading ? (
          <div className="py-16 bg-white rounded-[22px] flex flex-col items-center justify-center gap-2 text-[#606060]">
            <Loader2 className="w-6 h-6 text-[#0088FF] animate-spin" />
            <span className="text-[13.5px]">Loading menu items...</span>
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="py-14 bg-white rounded-[22px] text-center text-[#606060] text-[14px]">
            No dishes match your current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredDishes.map((dish) => {
              const catName =
                typeof dish.categoryId === "object" && dish.categoryId !== null
                  ? dish.categoryId.name
                  : "";
              const featuredBusy = Boolean(savingMap[`${dish._id}:isFeatured`]);
              const popularBusy = Boolean(
                savingMap[`${dish._id}:isTodaysSpecial`]
              );

              return (
                <article
                  key={dish._id}
                  className="bg-white rounded-[20px] p-4 border border-black/5 shadow-xs flex flex-col gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-[70px] h-[70px] rounded-[14px] overflow-hidden bg-[#F2F4F2] shrink-0">
                      <img
                        src={resolveImageUrl(dish.imageUrl)}
                        alt={dish.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DISH_PLACEHOLDER_DATA_URI;
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[16px] font-semibold text-[#021B17] truncate">
                          {dish.title}
                        </h3>
                        <span className="text-[15px] font-bold text-[#021B17] shrink-0">
                          {dish.price} AED
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {catName && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F4F6F3] text-[#32433B] text-[11.5px] font-medium">
                            {catName}
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            dish.isAvailable
                              ? "bg-[#DCFCE7] text-[#166534]"
                              : "bg-[#FEE2E2] text-[#991B1B]"
                          }`}
                        >
                          {dish.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </div>

                      {dish.description && (
                        <p className="text-[12.5px] text-[#606060] line-clamp-1 mt-1">
                          {dish.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Exactly 2 Clean Toggle Switches */}
                  <div className="pt-3 border-t border-black/5 grid grid-cols-2 gap-3">
                    {/* Toggle 1: Featured Dishes (isFeatured) */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(dish.isFeatured)}
                      disabled={featuredBusy}
                      onClick={() => handleToggleFlag(dish, "isFeatured")}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-[14px] bg-[#F8FAF8] hover:bg-[#F1F5F2] border border-black/5 cursor-pointer transition-colors"
                    >
                      <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#021B17] truncate">
                        {featuredBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0088FF] shrink-0" />
                        ) : (
                          <Star
                            className={`w-3.5 h-3.5 shrink-0 ${
                              dish.isFeatured
                                ? "text-[#0088FF] fill-[#0088FF]"
                                : "text-neutral-400"
                            }`}
                          />
                        )}
                        <span className="truncate">Featured Dishes</span>
                      </span>

                      <span
                        className={`relative inline-flex h-[20px] w-[36px] shrink-0 items-center rounded-full transition-colors ${
                          dish.isFeatured ? "bg-[#0088FF]" : "bg-[#D1D5DB]"
                        }`}
                      >
                        <span
                          className={`inline-block h-[16px] w-[16px] transform rounded-full bg-white shadow transition-transform ${
                            dish.isFeatured
                              ? "translate-x-[18px]"
                              : "translate-x-[2px]"
                          }`}
                        />
                      </span>
                    </button>

                    {/* Toggle 2: Popular Picks (isTodaysSpecial) */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(dish.isTodaysSpecial)}
                      disabled={popularBusy}
                      onClick={() => handleToggleFlag(dish, "isTodaysSpecial")}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-[14px] bg-[#F8FAF8] hover:bg-[#F1F5F2] border border-black/5 cursor-pointer transition-colors"
                    >
                      <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#021B17] truncate">
                        {popularBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D97706] shrink-0" />
                        ) : (
                          <Sparkles
                            className={`w-3.5 h-3.5 shrink-0 ${
                              dish.isTodaysSpecial
                                ? "text-[#D97706]"
                                : "text-neutral-400"
                            }`}
                          />
                        )}
                        <span className="truncate">Popular Picks</span>
                      </span>

                      <span
                        className={`relative inline-flex h-[20px] w-[36px] shrink-0 items-center rounded-full transition-colors ${
                          dish.isTodaysSpecial ? "bg-[#34C759]" : "bg-[#D1D5DB]"
                        }`}
                      >
                        <span
                          className={`inline-block h-[16px] w-[16px] transform rounded-full bg-white shadow transition-transform ${
                            dish.isTodaysSpecial
                              ? "translate-x-[18px]"
                              : "translate-x-[2px]"
                          }`}
                        />
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
