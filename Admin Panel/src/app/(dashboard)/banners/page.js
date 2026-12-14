"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Home,
  ImagePlus,
  Loader2,
  Save,
  ShoppingBag,
  User,
  UtensilsCrossed,
} from "lucide-react";
import {
  adminAssetPath,
  apiFetch,
  DISH_PLACEHOLDER_DATA_URI,
  resolveImageUrl,
} from "@/lib/api";

const TABS = [
  { id: "home", label: "Home Page (4 Slots)", Icon: Home },
  { id: "menu", label: "Menu Page (2 Slots)", Icon: UtensilsCrossed },
  { id: "orders", label: "Orders Page (1 Slot)", Icon: ShoppingBag },
  { id: "profile", label: "Profile Page (1 Slot)", Icon: User },
];

const SLOT_DEFAULTS = {
  home_hero: {
    label: "1. Top Hero Banner",
    hint: "Main top hero banner on the Home page.",
    defaultImage: "/images/hero-bg.png",
    defaultTitle: "A Taste Worth Coming Back For.",
    defaultSubtitle:
      "Authentic Hyderabadi biryani, smoky tandoori grills & Arabic platters delivered fresh across Dubai.",
    defaultCtaText: "Enquire on WhatsApp",
    defaultCtaLink: "",
    hasTextFields: true,
  },
  home_featured_bg: {
    label: "3. Featured Dishes Background",
    hint: "Dark emerald background image rendered behind the Featured Dishes carousel.",
    defaultImage: "/images/ramadan-special-bg.png",
    defaultTitle: "Featured Dishes Background",
    hasTextFields: false,
  },
  home_offer: {
    label: "4. Bottom Special Offer Banner",
    hint: "Promotional offer banner near the bottom of the Home page.",
    defaultImage: "/images/special-dining-offers.png",
    defaultTitle: "Special Dining Offers",
    defaultSubtitle:
      "Enjoy fresh family platters, Ramadan kits & signature combo deals.",
    defaultCtaText: "Order Now on WhatsApp",
    defaultCtaLink: "",
    hasTextFields: true,
  },
  menu_top_banner: {
    label: "1. Top Menu Banner",
    hint: "Header background behind 'Explore Our Menu'.",
    defaultImage: "/images/menu-bg.png",
    defaultTitle: "Menu Header Background",
    hasTextFields: false,
  },
  menu_popular_bg: {
    label: "2. Popular Picks Background",
    hint: "Dark background image rendered behind the Popular Picks carousel on Menu page.",
    defaultImage: "/images/ramadan-special-bg.png",
    defaultTitle: "Popular Picks Background",
    hasTextFields: false,
  },
  orders_top_banner: {
    label: "1. Top Orders Banner",
    hint: "Header background behind 'Order Summary' on the Orders page.",
    defaultImage: "/images/menu-bg.png",
    defaultTitle: "Orders Header Background",
    hasTextFields: false,
  },
  profile_top_banner: {
    label: "1. Top Profile Banner",
    hint: "Header background on the customer Profile page.",
    defaultImage: "/images/menu-bg.png",
    defaultTitle: "Profile Header Background",
    hasTextFields: false,
  },
};

function buildInitialBannerState(bannersList) {
  const map = {};
  Object.entries(SLOT_DEFAULTS).forEach(([placement, cfg]) => {
    const existing = bannersList.find((b) => b.placement === placement);
    map[placement] = {
      _id: existing?._id || null,
      placement,
      title: existing?.title || cfg.defaultTitle || "",
      subtitle: existing?.subtitle ?? cfg.defaultSubtitle ?? "",
      ctaText: existing?.ctaText ?? cfg.defaultCtaText ?? "",
      ctaLink: existing?.ctaLink ?? cfg.defaultCtaLink ?? "",
      imageUrl: existing?.imageUrl || cfg.defaultImage || "",
      isActive: existing ? existing.isActive !== false : true,
    };
  });
  return map;
}

export default function BannersPage() {
  const [activeTab, setActiveTab] = useState("home");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [slotBanners, setSlotBanners] = useState(() =>
    buildInitialBannerState([])
  );
  const [mealSlots, setMealSlots] = useState([]);
  const [uploadingKey, setUploadingKey] = useState(null);
  const [savingKey, setSavingKey] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [bannerRes, slotRes] = await Promise.all([
        apiFetch("/banners"),
        apiFetch("/meal-slots"),
      ]);
      const bannersList = Array.isArray(bannerRes.banners)
        ? bannerRes.banners
        : [];
      setSlotBanners(buildInitialBannerState(bannersList));

      const rawSlots = Array.isArray(slotRes.mealSlots)
        ? slotRes.mealSlots
        : [];
      setMealSlots(
        rawSlots.map((slot) => ({
          ...slot,
          timingLabel:
            slot.timingLabel || `${slot.startTime} - ${slot.endTime}`,
        }))
      );
    } catch (err) {
      setError(err.message || "Failed to load banners and meal slots.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const updateBannerField = (placement, field, value) => {
    setSlotBanners((prev) => ({
      ...prev,
      [placement]: {
        ...prev[placement],
        [field]: value,
      },
    }));
  };

  const handleBannerImageUpload = async (placement, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("image", file);
    setUploadingKey(`banner:${placement}`);
    setError("");
    try {
      const res = await apiFetch("/uploads/image", { method: "POST", body: fd });
      if (res.url) {
        updateBannerField(placement, "imageUrl", res.url);
        showToast("Image uploaded. Click Save Slot to publish.");
      }
    } catch (err) {
      setError(err.message || "Failed to upload banner image.");
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSaveBannerSlot = async (placement) => {
    const slotData = slotBanners[placement];
    if (!slotData) return;

    setSavingKey(`banner:${placement}`);
    setError("");

    const payload = {
      placement,
      title: slotData.title?.trim() || SLOT_DEFAULTS[placement]?.defaultTitle || placement,
      subtitle: slotData.subtitle?.trim() || "",
      ctaText: slotData.ctaText?.trim() || "",
      ctaLink: slotData.ctaLink?.trim() || "",
      imageUrl: slotData.imageUrl?.trim() || "",
      isActive: Boolean(slotData.isActive),
    };

    try {
      const res = slotData._id
        ? await apiFetch(`/banners/${slotData._id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          })
        : await apiFetch("/banners", {
            method: "POST",
            body: JSON.stringify(payload),
          });

      if (res.banner) {
        setSlotBanners((prev) => ({
          ...prev,
          [placement]: {
            ...prev[placement],
            _id: res.banner._id,
            title: res.banner.title,
            subtitle: res.banner.subtitle,
            ctaText: res.banner.ctaText,
            ctaLink: res.banner.ctaLink,
            imageUrl: res.banner.imageUrl,
            isActive: res.banner.isActive,
          },
        }));
      }
      showToast(`${SLOT_DEFAULTS[placement]?.label || placement} saved.`);
    } catch (err) {
      setError(err.message || "Failed to save banner slot.");
    } finally {
      setSavingKey(null);
    }
  };

  const updateMealSlotField = (slotId, field, value) => {
    setMealSlots((prev) =>
      prev.map((s) => (s._id === slotId ? { ...s, [field]: value } : s))
    );
  };

  const handleMealSlotImageUpload = async (slot, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("image", file);
    setUploadingKey(`slot:${slot._id}`);
    setError("");
    try {
      const res = await apiFetch("/uploads/image", { method: "POST", body: fd });
      if (res.url) {
        updateMealSlotField(slot._id, "imageUrl", res.url);
        showToast(`${slot.title} image uploaded. Click Save to apply.`);
      }
    } catch (err) {
      setError(err.message || "Failed to upload meal card image.");
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSaveMealSlot = async (slot) => {
    setSavingKey(`slot:${slot._id}`);
    setError("");

    let startTime = slot.startTime;
    let endTime = slot.endTime;
    const label = String(slot.timingLabel || "").trim();
    if (label.includes("-")) {
      const parts = label.split("-").map((p) => p.trim());
      if (parts[0]) startTime = parts[0];
      if (parts[1]) endTime = parts[1];
    }

    try {
      const res = await apiFetch(`/meal-slots/${slot._id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: slot.title?.trim() || slot.slug,
          startTime,
          endTime,
          timingLabel: label || `${startTime} - ${endTime}`,
          imageUrl: slot.imageUrl?.trim() || "",
        }),
      });
      if (res.mealSlot) {
        setMealSlots((prev) =>
          prev.map((s) =>
            s._id === slot._id
              ? {
                  ...s,
                  ...res.mealSlot,
                  timingLabel:
                    res.mealSlot.timingLabel ||
                    `${res.mealSlot.startTime} - ${res.mealSlot.endTime}`,
                }
              : s
          )
        );
      }
      showToast(`${slot.title} miniature card saved.`);
    } catch (err) {
      setError(err.message || "Failed to update meal card.");
    } finally {
      setSavingKey(null);
    }
  };

  const renderBannerSlotEditor = (placement) => {
    const cfg = SLOT_DEFAULTS[placement];
    const data = slotBanners[placement];
    if (!cfg || !data) return null;

    const isUploading = uploadingKey === `banner:${placement}`;
    const isSaving = savingKey === `banner:${placement}`;

    return (
      <section
        key={placement}
        className="bg-white rounded-[22px] p-4 sm:p-5 border border-black/5 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold text-[#021B17]">
              {cfg.label}
            </h2>
            <p className="text-[12.5px] text-[#606060] mt-0.5">{cfg.hint}</p>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F4F6F3] text-[12px] font-semibold text-[#32433B] cursor-pointer">
              <input
                type="checkbox"
                checked={data.isActive}
                onChange={(e) =>
                  updateBannerField(placement, "isActive", e.target.checked)
                }
                className="w-3.5 h-3.5 accent-[#34C759]"
              />
              <span>{data.isActive ? "Active" : "Paused"}</span>
            </label>

            <button
              type="button"
              disabled={isSaving || isUploading}
              onClick={() => handleSaveBannerSlot(placement)}
              className="px-4 h-[36px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] disabled:opacity-60 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{isSaving ? "Saving..." : "Save Slot"}</span>
            </button>
          </div>
        </div>

        {/* Live Visual Preview + Upload Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div
            className={`${
              cfg.hasTextFields ? "lg:col-span-6" : "lg:col-span-12"
            } space-y-2.5`}
          >
            <div className="relative h-[168px] rounded-[16px] overflow-hidden bg-[#1D2D26] border border-black/10">
              <img
                src={resolveImageUrl(data.imageUrl || cfg.defaultImage)}
                alt={cfg.label}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DISH_PLACEHOLDER_DATA_URI;
                }}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-mono">
                {placement}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={data.imageUrl}
                onChange={(e) =>
                  updateBannerField(placement, "imageUrl", e.target.value)
                }
                placeholder="/uploads/... or /images/..."
                className="flex-1 h-[40px] px-3.5 rounded-[12px] border border-black/15 text-[13px] outline-none"
              />
              <label className="h-[40px] px-3.5 rounded-[12px] bg-[#32433B] hover:bg-[#27352e] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                {isUploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ImagePlus className="w-4 h-4" />
                )}
                <span>{isUploading ? "Uploading..." : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleBannerImageUpload(placement, e)}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {cfg.hasTextFields && (
            <div className="lg:col-span-6 space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={data.title}
                  onChange={(e) =>
                    updateBannerField(placement, "title", e.target.value)
                  }
                  placeholder="Enter banner headline..."
                  className="w-full h-[40px] px-3.5 rounded-[12px] border border-black/15 text-[13.5px] outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                  Subheadline
                </label>
                <textarea
                  rows={2}
                  value={data.subtitle}
                  onChange={(e) =>
                    updateBannerField(placement, "subtitle", e.target.value)
                  }
                  placeholder="Enter supporting copy..."
                  className="w-full p-3 rounded-[12px] border border-black/15 text-[13.5px] outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                    CTA Text
                  </label>
                  <input
                    type="text"
                    value={data.ctaText}
                    onChange={(e) =>
                      updateBannerField(placement, "ctaText", e.target.value)
                    }
                    placeholder="Order Now"
                    className="w-full h-[38px] px-3 rounded-[12px] border border-black/15 text-[13px] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                    CTA Link
                  </label>
                  <input
                    type="text"
                    value={data.ctaLink}
                    onChange={(e) =>
                      updateBannerField(placement, "ctaLink", e.target.value)
                    }
                    placeholder="Optional URL or /menu"
                    className="w-full h-[38px] px-3 rounded-[12px] border border-black/15 text-[13px] outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  };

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
                Banners &amp; Backgrounds
              </h1>
              <p className="text-[13px] text-[#606060]">
                Visual slot manager matching every banner, meal card, and
                section background in eazstore
              </p>
            </div>
          </div>
        </header>

        {/* 4-Tab Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const TabIcon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-[42px] px-4 rounded-full text-[13.5px] font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer shrink-0 transition-colors ${
                  isActive
                    ? "bg-[#0088FF] text-white shadow-xs"
                    : "bg-white text-[#32433B] border border-black/10 hover:bg-[#F8FAF8]"
                }`}
              >
                <TabIcon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="px-4 py-3 rounded-[14px] bg-red-50 border border-red-200 text-red-700 text-[13.5px]">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="py-16 bg-white rounded-[22px] flex flex-col items-center justify-center gap-2 text-[#606060]">
            <Loader2 className="w-6 h-6 text-[#0088FF] animate-spin" />
            <span className="text-[13.5px]">Loading visual slots...</span>
          </div>
        ) : (
          <div className="space-y-5">
            {activeTab === "home" && (
              <>
                {/* Slot 1: Top Hero Banner */}
                {renderBannerSlotEditor("home_hero")}

                {/* Slot 2: 4 Miniature Meal Slot Cards (2x2 Grid) */}
                <section className="bg-white rounded-[22px] p-4 sm:p-5 border border-black/5 shadow-xs space-y-4">
                  <div>
                    <h2 className="text-[17px] font-semibold text-[#021B17]">
                      2. Miniature Meal Slot Cards (2x2 Grid)
                    </h2>
                    <p className="text-[12.5px] text-[#606060] mt-0.5">
                      Replace the dish photo, title, and timing label for
                      Breakfast, Lunch, Snacks, and Dinner cards on the Home
                      page.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {mealSlots.map((slot) => {
                      const isUploading = uploadingKey === `slot:${slot._id}`;
                      const isSaving = savingKey === `slot:${slot._id}`;
                      return (
                        <div
                          key={slot._id}
                          className="rounded-[18px] p-3.5 bg-[#F8FAF8] border border-black/10 space-y-3"
                        >
                          {/* Storefront-style miniature card preview */}
                          <div className="relative h-[112px] rounded-[16px] overflow-hidden bg-white border border-black/5 shadow-xs p-3 flex flex-col justify-between">
                            <img
                              src={resolveImageUrl(
                                slot.imageUrl || `/images/${slot.slug}.png`
                              )}
                              alt={slot.title}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = DISH_PLACEHOLDER_DATA_URI;
                              }}
                              className="w-full h-full object-cover absolute inset-0"
                            />
                            <div className="relative z-10 inline-flex flex-col justify-between h-full">
                              <span className="text-[15px] font-semibold text-[#394B43] bg-white/80 backdrop-blur-xs px-2.5 py-0.5 rounded-full w-fit">
                                {slot.title}
                              </span>
                              <span className="text-[12px] font-medium text-[#394B43] bg-white/80 backdrop-blur-xs px-2.5 py-0.5 rounded-full w-fit">
                                {slot.timingLabel}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11.5px] font-semibold text-[#32433B] mb-1">
                                Title
                              </label>
                              <input
                                type="text"
                                value={slot.title}
                                onChange={(e) =>
                                  updateMealSlotField(
                                    slot._id,
                                    "title",
                                    e.target.value
                                  )
                                }
                                className="w-full h-[36px] px-3 rounded-[10px] bg-white border border-black/15 text-[13px] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11.5px] font-semibold text-[#32433B] mb-1">
                                Timing Label
                              </label>
                              <input
                                type="text"
                                value={slot.timingLabel}
                                onChange={(e) =>
                                  updateMealSlotField(
                                    slot._id,
                                    "timingLabel",
                                    e.target.value
                                  )
                                }
                                placeholder="7:00 AM - 12:00 PM"
                                className="w-full h-[36px] px-3 rounded-[10px] bg-white border border-black/15 text-[13px] outline-none"
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <label className="flex-1 h-[36px] px-3 rounded-full bg-white border border-black/15 text-[#32433B] text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#F4F6F3]">
                              {isUploading ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <ImagePlus className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {isUploading ? "Uploading..." : "Upload Photo"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  handleMealSlotImageUpload(slot, e)
                                }
                                className="hidden"
                              />
                            </label>

                            <button
                              type="button"
                              disabled={isSaving || isUploading}
                              onClick={() => handleSaveMealSlot(slot)}
                              className="px-4 h-[36px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] disabled:opacity-60 text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                            >
                              {isSaving ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Save className="w-3.5 h-3.5" />
                              )}
                              <span>Save</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Slot 3: Featured Dishes Background */}
                {renderBannerSlotEditor("home_featured_bg")}

                {/* Slot 4: Bottom Special Offer Banner */}
                {renderBannerSlotEditor("home_offer")}
              </>
            )}

            {activeTab === "menu" && (
              <>
                {renderBannerSlotEditor("menu_top_banner")}
                {renderBannerSlotEditor("menu_popular_bg")}
              </>
            )}

            {activeTab === "orders" && (
              <>{renderBannerSlotEditor("orders_top_banner")}</>
            )}

            {activeTab === "profile" && (
              <>{renderBannerSlotEditor("profile_top_banner")}</>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
