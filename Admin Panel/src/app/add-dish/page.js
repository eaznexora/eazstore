"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import { adminAssetPath } from "@/lib/api";

const TIME_SLOTS = ["Dinner", "Breakfast", "Lunch", "Snacks"];
const SERVING_OPTIONS = ["1 Person", "2 People", "3-4 People", "Family (5+)"];
const PREP_TIME_OPTIONS = ["10-15 Mins", "20-25 Mins", "30-40 Mins", "45+ Mins"];
const SPICE_OPTIONS = ["Mild", "Medium", "Spicy", "Extra Spicy"];

const INITIAL_INCLUDED_ITEMS = [
  { id: "inc-1", label: "Chicken Biryani", checked: true },
  { id: "inc-2", label: "Assorted Fruits", checked: true },
  { id: "inc-3", label: "Chicken Samosa", checked: true },
  { id: "inc-4", label: "Fresh Salad", checked: true },
  { id: "inc-5", label: "Dates", checked: true },
  { id: "inc-6", label: "Grilled Chicken", checked: true },
  { id: "inc-7", label: "Raita, Chutney", checked: true },
  { id: "inc-8", label: "Chicken Biryani", checked: true },
];

const INITIAL_ADDONS = [
  { id: "addon-1", title: "Raita", price: "+4", image: adminAssetPath("/images/test dish.png") },
  { id: "addon-2", title: "Raita", price: "+4", image: adminAssetPath("/images/test dish.png") },
  { id: "addon-3", title: "Raita", price: "+4", image: adminAssetPath("/images/test dish.png") },
  { id: "addon-4", title: "Raita", price: "+4", image: adminAssetPath("/images/test dish.png") },
];

const floatingGlassButtonStyle = {
  background: "rgba(235, 235, 235, 0.78)",
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
  boxShadow:
    "0px 2px 8px rgba(0, 0, 0, 0.14), inset 0px 1px 1px rgba(255, 255, 255, 0.8)",
};

export default function AddDishPage() {
  const [title, setTitle] = useState("Chicken Dum Biryani");
  const [description, setDescription] = useState(
    "Break your fast with a feast of delicious flavours and traditional favourites."
  );
  const [selectedSlots, setSelectedSlots] = useState(["Dinner"]);
  const [imageSrc, setImageSrc] = useState(adminAssetPath("/images/test dish.png"));
  const [isImageCleared, setIsImageCleared] = useState(false);

  const [servingIdx, setServingIdx] = useState(1);
  const [prepTimeIdx, setPrepTimeIdx] = useState(1);
  const [spiceIdx, setSpiceIdx] = useState(1);

  const [price, setPrice] = useState("24");
  const [isAvailable, setIsAvailable] = useState(true);

  const [includedItems, setIncludedItems] = useState(INITIAL_INCLUDED_ITEMS);
  const [isEditingIncluded, setIsEditingIncluded] = useState(false);
  const [newIncludedLabel, setNewIncludedLabel] = useState("");

  const [addons, setAddons] = useState(INITIAL_ADDONS);
  const [editingAddonId, setEditingAddonId] = useState(null);
  const [isSaved, setIsSaved] = useState(false);

  const titleInputRef = useRef(null);
  const descInputRef = useRef(null);
  const priceInputRef = useRef(null);
  const desktopTitleInputRef = useRef(null);
  const desktopDescInputRef = useRef(null);
  const desktopPriceInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const saveTimerRef = useRef(null);

  const autoResizeDescription = useCallback(() => {
    [descInputRef.current, desktopDescInputRef.current].forEach((el) => {
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    });
  }, []);

  useEffect(() => {
    autoResizeDescription();
  }, [description, autoResizeDescription]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const handleSaveChanges = () => {
    setEditingAddonId(null);
    setIsEditingIncluded(false);
    setIsSaved(true);
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = setTimeout(() => {
      setIsSaved(false);
      saveTimerRef.current = null;
    }, 1800);
  };

  const toggleSlot = (slot) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]
    );
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setImageSrc(previewUrl);
    setIsImageCleared(false);
  };

  const handleResetImage = () => {
    setImageSrc(adminAssetPath("/images/test dish.png"));
    setIsImageCleared(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const toggleIncludedItem = (id) => {
    setIncludedItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const updateIncludedLabel = (id, label) => {
    setIncludedItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, label } : item))
    );
  };

  const handleAddIncludedItem = () => {
    const trimmed = newIncludedLabel.trim();
    if (!trimmed) return;
    setIncludedItems((prev) => [
      ...prev,
      { id: `inc-${Date.now()}`, label: trimmed, checked: true },
    ]);
    setNewIncludedLabel("");
  };

  const handleAddAddon = () => {
    setAddons((prev) => [
      ...prev,
      {
        id: `addon-${Date.now()}`,
        title: "Raita",
        price: "+4",
        image: adminAssetPath("/images/test dish.png"),
      },
    ]);
  };

  const handleRemoveAddon = (id) => {
    setAddons((prev) => prev.filter((item) => item.id !== id));
    if (editingAddonId === id) {
      setEditingAddonId(null);
    }
  };

  const handleUpdateAddon = (id, field, value) => {
    setAddons((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  return (
    <main className="min-h-screen bg-[#F4F6F3] md:bg-[#F8F9FA] overflow-x-hidden">
      {/* Shared Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
      />

      {/* ==================== TABLET & DESKTOP LAYOUT (md and above) ==================== */}
      <div className="hidden md:block min-h-screen bg-[#F8F9FA]">
        {/* Top macOS-Style Header Bar */}
        <header
          style={{
            background: "#F0F0F0",
            backdropFilter: "blur(13.6px)",
            WebkitBackdropFilter: "blur(13.6px)",
          }}
          className="fixed top-0 left-0 right-0 z-[800] h-[45px] pt-[10px] pr-[20px] pb-[11px] pl-[10px] flex justify-between items-center"
        >
          <div className="w-full max-w-[1512px] mx-auto flex justify-between items-center">
            <span className="font-bold text-[13px] leading-[16px] text-[#232020] pt-[4px] pr-[9px] pb-[4px] pl-[11px]">
              Eaz Store
            </span>

            <div className="flex items-center gap-[8px] font-medium text-[13.1px] leading-[16px] text-[#232020]">
              <span>Wed Apr 1</span>
              <span>9:41 AM</span>
            </div>
          </div>
        </header>

        {/* Main 3-Column Workspace (Tablet 2-col content + Sidebar | Desktop 3-col) */}
        <div className="max-w-[1512px] mx-auto pt-[68px] px-[16px] lg:px-[20px] pb-[48px] flex flex-row items-start gap-[16px] lg:gap-[24px]">
          {/* Column 1: Left Floating Sidebar */}
          <DesktopSidebar />

          {/* Columns 2 & 3: Center Form + Right Media/Pricing */}
          <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-12 gap-[20px] lg:gap-[24px] items-start">
            {/* Column 2: Center Main Content Area (Item Editor) */}
            <div className="md:col-span-7 xl:col-span-8 min-w-0 flex flex-col gap-[20px] pt-[6px]">
            {/* Title & Description */}
            <div className="w-full flex flex-col gap-[14px]">
              {/* Title Field */}
              <div className="w-full flex flex-col gap-[8px]">
                <div className="w-full flex justify-between items-center gap-[12px]">
                  <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                    <label
                      htmlFor="desktop-dish-title"
                      className="font-normal text-[13px] leading-[16px] text-[#606060]"
                    >
                      Title
                    </label>
                    <input
                      ref={desktopTitleInputRef}
                      id="desktop-dish-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full font-medium text-[20px] leading-[24px] text-[#021B17] bg-transparent outline-none focus:ring-0"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Edit title"
                    onClick={() => desktopTitleInputRef.current?.focus()}
                    className="w-[24px] h-[24px] flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.95] transition-transform duration-[120ms]"
                  >
                    <img
                      src={adminAssetPath("/icons/edit.svg")}
                      alt="Edit"
                      className="w-[14px] h-[14px] object-contain"
                    />
                  </button>
                </div>
                <div className="w-full h-0 border-b-[0.5px] border-[#E5E7EB]" />
              </div>

              {/* Description Field */}
              <div className="w-full flex flex-col gap-[8px]">
                <div className="w-full flex justify-between items-center gap-[12px]">
                  <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                    <label
                      htmlFor="desktop-dish-description"
                      className="font-normal text-[13px] leading-[16px] text-[#606060]"
                    >
                      Description
                    </label>
                    <textarea
                      ref={desktopDescInputRef}
                      id="desktop-dish-description"
                      rows={1}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      onInput={autoResizeDescription}
                      className="w-full h-auto p-0 m-0 border-0 outline-none bg-transparent resize-none overflow-hidden italic font-normal text-[17px] leading-[22px] text-black/80 focus:ring-0"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Edit description"
                    onClick={() => desktopDescInputRef.current?.focus()}
                    className="w-[24px] h-[24px] flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.95] transition-transform duration-[120ms]"
                  >
                    <img
                      src={adminAssetPath("/icons/edit.svg")}
                      alt="Edit"
                      className="w-[14px] h-[14px] object-contain"
                    />
                  </button>
                </div>
                <div className="w-full h-0 border-b-[0.5px] border-[#E5E7EB]" />
              </div>
            </div>

            {/* Category & Time Slot (2-Column Sub-row) */}
            <div className="w-full grid grid-cols-12 gap-[24px] items-start pt-[6px]">
              {/* Left: Category */}
              <div className="col-span-5 flex flex-col gap-[10px]">
                <div className="w-full flex justify-between items-center">
                  <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
                    Category
                  </span>
                  <div className="flex items-center gap-[10px]">
                    <button
                      type="button"
                      aria-label="Search category"
                      className="w-[20px] h-[20px] flex items-center justify-center cursor-pointer"
                    >
                      <img
                        src={adminAssetPath("/icons/search.svg")}
                        alt="Search"
                        className="w-[18px] h-[18px] object-contain"
                      />
                    </button>
                    <button
                      type="button"
                      aria-label="Expand categories"
                      className="w-[20px] h-[20px] flex items-center justify-center cursor-pointer"
                    >
                      <img
                        src={adminAssetPath("/icons/dropdown.svg")}
                        alt="Dropdown"
                        className="w-[14.42px] h-[8.12px] object-contain"
                      />
                    </button>
                  </div>
                </div>

                <div className="w-full h-0 border-b-[0.5px] border-[#E5E7EB]" />

                <div className="w-full h-[32px] px-[12px] bg-[#EFEFEF] rounded-[30px] flex items-center">
                  <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
                    Biryani
                  </span>
                </div>
              </div>

              {/* Right: Time Slot */}
              <div className="col-span-7 flex flex-col gap-[10px]">
                <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
                  Time Slot
                </span>

                <div className="w-full h-0 border-b-[0.5px] border-[#E5E7EB]" />

                <div className="w-full flex flex-row flex-wrap items-center gap-[10px]">
                  {TIME_SLOTS.map((slot) => {
                    const isActive = selectedSlots.includes(slot);
                    return (
                      <button
                        key={`desktop-${slot}`}
                        type="button"
                        onClick={() => toggleSlot(slot)}
                        style={{
                          transition:
                            "background-color 0.22s ease, color 0.22s ease",
                        }}
                        className={`h-[34px] px-[12px] py-[5px] gap-[10px] rounded-[38px] inline-flex items-center justify-center cursor-pointer active:scale-[0.97] ${
                          isActive
                            ? "bg-[#007AFF] text-white"
                            : "bg-[#E5E7EB] text-[#3A2A2A]"
                        }`}
                      >
                        <span className="italic font-normal text-[16px] leading-[20px]">
                          {slot}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`w-[17px] h-[17px] rounded-full flex items-center justify-center shrink-0 ${
                            isActive ? "bg-white" : "bg-[#3A2A2A]"
                          }`}
                        >
                          <span
                            className={`relative block w-[8px] h-[8px] ${
                              isActive ? "rotate-0" : "-rotate-45"
                            }`}
                          >
                            <span
                              className={`absolute top-1/2 left-0 w-full h-[1.6px] -translate-y-1/2 rotate-45 rounded-full ${
                                isActive ? "bg-[#007AFF]" : "bg-[#E5E7EB]"
                              }`}
                            />
                            <span
                              className={`absolute top-1/2 left-0 w-full h-[1.6px] -translate-y-1/2 -rotate-45 rounded-full ${
                                isActive ? "bg-[#007AFF]" : "bg-[#E5E7EB]"
                              }`}
                            />
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* What's Included (3-Column Grid) */}
            <section className="w-full flex flex-col gap-[12px] pt-[8px]">
              <div className="w-full flex justify-between items-center">
                <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
                  What&rsquo;s Included
                </span>
                <button
                  type="button"
                  aria-label="Edit included items"
                  onClick={() => setIsEditingIncluded((prev) => !prev)}
                  className="w-[24px] h-[24px] flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.95] transition-transform duration-[120ms]"
                >
                  <img
                    src={adminAssetPath("/icons/edit.svg")}
                    alt="Edit"
                    className="w-[14px] h-[14px] object-contain"
                  />
                </button>
              </div>

              <div className="w-full h-0 border-b-[0.5px] border-[#E5E7EB]" />

              <div className="w-full grid grid-cols-2 lg:grid-cols-3 gap-x-[14px] gap-y-[12px]">
                {includedItems.map((item) => (
                  <div
                    key={`desktop-${item.id}`}
                    onClick={() =>
                      !isEditingIncluded && toggleIncludedItem(item.id)
                    }
                    className="min-h-[22px] flex flex-row items-center gap-[10px] cursor-pointer select-none"
                  >
                    <button
                      type="button"
                      aria-label={`Toggle ${item.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleIncludedItem(item.id);
                      }}
                      className={`w-[22px] h-[22px] rounded-full shrink-0 flex justify-center items-center cursor-pointer transition-colors duration-[180ms] ${
                        item.checked ? "bg-[#22C55E]" : "bg-[#E5E7EB]"
                      }`}
                    >
                      {item.checked && (
                        <svg
                          width="12"
                          height="9"
                          viewBox="0 0 12 9"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                        >
                          <path
                            d="M1.5 4.5L4.5 7.5L10.5 1.5"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </button>

                    {isEditingIncluded ? (
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          updateIncludedLabel(item.id, e.target.value)
                        }
                        className="w-full min-w-0 italic font-normal text-[15px] leading-[19px] text-black/80 bg-white rounded-[6px] px-[6px] py-[1px] border border-[#E5E7EB] outline-none"
                      />
                    ) : (
                      <span className="italic font-normal text-[15px] leading-[19px] text-black/65 truncate">
                        {item.label}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {isEditingIncluded && (
                <div className="w-full flex items-center gap-[8px] pt-[4px] max-w-[360px]">
                  <input
                    type="text"
                    placeholder="Add included item..."
                    value={newIncludedLabel}
                    onChange={(e) => setNewIncludedLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddIncludedItem();
                      }
                    }}
                    className="flex-1 h-[32px] px-[10px] rounded-[12px] bg-white border border-[#E5E7EB] text-[14px] text-black outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddIncludedItem}
                    className="h-[32px] px-[14px] rounded-[12px] bg-[#007AFF] text-white text-[13px] font-medium cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              )}
            </section>

            {/* Add ons (Horizontal 4-Column Row) */}
            <section className="w-full flex flex-col gap-[12px] pt-[8px]">
              <div className="w-full flex justify-between items-center">
                <h2 className="font-medium text-[18px] leading-[22px] text-[#3E3E3E]">
                  Add ons
                </h2>

                <button
                  type="button"
                  onClick={handleAddAddon}
                  className="h-[28px] px-[12px] bg-[#007AFF] rounded-full flex justify-center items-center cursor-pointer active:scale-[0.97] transition-transform duration-[120ms] ease-out"
                >
                  <span className="font-medium text-[12px] leading-[130%] text-white whitespace-nowrap">
                    Add Items +
                  </span>
                </button>
              </div>

              <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[12px]">
                {addons.map((addon) => {
                  const isEditing = editingAddonId === addon.id;
                  return (
                    <article
                      key={`desktop-${addon.id}`}
                      className="bg-white border border-[#E5E7EB]/80 rounded-[15px] p-[6px] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center gap-[8px]"
                    >
                      <div className="w-[56px] h-[56px] rounded-[10px] overflow-hidden shrink-0">
                        <img
                          src={addon.image}
                          alt={addon.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 h-[56px] flex flex-col justify-between">
                        <div className="w-full flex justify-between items-center gap-[4px]">
                          {isEditing ? (
                            <input
                              type="text"
                              value={addon.title}
                              onChange={(e) =>
                                handleUpdateAddon(
                                  addon.id,
                                  "title",
                                  e.target.value
                                )
                              }
                              className="w-full min-w-0 font-medium text-[14px] text-[#021B17] bg-[#F4F4F4] rounded-[5px] px-[4px] outline-none"
                            />
                          ) : (
                            <span className="font-medium text-[15px] leading-[18px] text-[#021B17] truncate">
                              {addon.title}
                            </span>
                          )}

                          <button
                            type="button"
                            aria-label={`Remove ${addon.title}`}
                            onClick={() => handleRemoveAddon(addon.id)}
                            className="w-[16px] h-[16px] rounded-full bg-[rgba(60,60,67,0.3)] flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <span className="relative block w-[7px] h-[7px]">
                              <span className="absolute top-1/2 left-0 w-full h-[1.4px] -translate-y-1/2 rotate-45 bg-white rounded-full" />
                              <span className="absolute top-1/2 left-0 w-full h-[1.4px] -translate-y-1/2 -rotate-45 bg-white rounded-full" />
                            </span>
                          </button>
                        </div>

                        <div className="w-full flex justify-between items-center gap-[4px]">
                          <div className="flex items-baseline gap-[3px] text-[#021B17] whitespace-nowrap">
                            {isEditing ? (
                              <input
                                type="text"
                                value={addon.price}
                                onChange={(e) =>
                                  handleUpdateAddon(
                                    addon.id,
                                    "price",
                                    e.target.value
                                  )
                                }
                                className="w-[34px] font-semibold text-[15px] text-[#021B17] bg-[#F4F4F4] rounded-[5px] px-[4px] outline-none"
                              />
                            ) : (
                              <span className="font-semibold text-[15px] leading-[18px]">
                                {addon.price}
                              </span>
                            )}
                            <span className="font-medium text-[10px] leading-[13px]">
                              AED
                            </span>
                          </div>

                          <button
                            type="button"
                            aria-label={`Edit ${addon.title}`}
                            onClick={() =>
                              setEditingAddonId((prev) =>
                                prev === addon.id ? null : addon.id
                              )
                            }
                            className="w-[20px] h-[20px] flex justify-center items-center shrink-0 cursor-pointer"
                          >
                            <img
                              src={adminAssetPath("/icons/edit.svg")}
                              alt="Edit"
                              className="w-[12px] h-[12px] object-contain"
                            />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Column 3: Right Media, Price, Availability & Dish Details */}
          <aside className="md:col-span-5 xl:col-span-4 w-full flex flex-col gap-[16px]">
            {/* Large Rounded Food Image Card */}
            <div className="relative w-full aspect-square rounded-[24px] overflow-hidden bg-[#EAECE9]">
              {!isImageCleared ? (
                <img
                  src={imageSrc}
                  alt={title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[14px] text-[#606060]">
                  No dish image selected
                </div>
              )}

              <div className="absolute bottom-[14px] right-[14px] flex items-center gap-[10px]">
                <button
                  type="button"
                  aria-label="Replace dish image"
                  onClick={() => fileInputRef.current?.click()}
                  style={floatingGlassButtonStyle}
                  className="w-[42px] h-[42px] rounded-full flex justify-center items-center cursor-pointer active:scale-[0.96] transition-transform duration-[120ms] ease-out"
                >
                  <img
                    src={adminAssetPath("/icons/buttons/replace.svg")}
                    alt="Replace"
                    className="w-[19px] h-[19px] object-contain"
                  />
                </button>

                <button
                  type="button"
                  aria-label="Delete dish image"
                  onClick={handleResetImage}
                  style={floatingGlassButtonStyle}
                  className="w-[42px] h-[42px] rounded-full flex justify-center items-center cursor-pointer active:scale-[0.96] transition-transform duration-[120ms] ease-out"
                >
                  <img
                    src={adminAssetPath("/icons/buttons/delete.svg")}
                    alt="Delete"
                    className="w-[19px] h-[19px] object-contain"
                  />
                </button>
              </div>
            </div>

            {/* Price & Availability Row (Side-by-Side) */}
            <div className="w-full flex items-start justify-between gap-[14px]">
              {/* Price */}
              <div className="flex-1 flex flex-col gap-[6px]">
                <label
                  htmlFor="desktop-dish-price"
                  className="font-normal text-[13px] leading-[16px] text-[#606060]"
                >
                  Price
                </label>

                <div className="h-[42px] px-[14px] bg-[#EFEFEF] rounded-[20px] flex items-center justify-between gap-[8px]">
                  <div className="flex items-baseline gap-[5px] text-[#021B17]">
                    <input
                      ref={desktopPriceInputRef}
                      id="desktop-dish-price"
                      type="number"
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      style={{
                        width: `${Math.max(1, String(price).length) * 16}px`,
                      }}
                      className="font-semibold text-[24px] leading-[28px] text-[#021B17] bg-transparent outline-none border-0 p-0 m-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="font-medium text-[16px] leading-[20px] text-[#021B17]">
                      AED
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Edit price"
                    onClick={() => desktopPriceInputRef.current?.focus()}
                    className="w-[22px] h-[22px] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <img
                      src={adminAssetPath("/icons/edit.svg")}
                      alt="Edit"
                      className="w-[13px] h-[13px] object-contain"
                    />
                  </button>
                </div>
              </div>

              {/* Availability */}
              <div className="flex flex-col items-start gap-[6px] shrink-0">
                <span className="font-normal text-[13px] leading-[16px] text-[#606060]">
                  Availability
                </span>

                <div className="h-[42px] flex items-center">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isAvailable}
                    aria-label="Toggle availability"
                    onClick={() => setIsAvailable((prev) => !prev)}
                    style={{
                      backgroundColor: isAvailable ? "#22C55E" : "#8E8E93",
                      transition:
                        "background-color 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)",
                    }}
                    className="relative w-[118px] h-[28px] p-[2px] rounded-[59px] flex items-center cursor-pointer select-none"
                  >
                    <span
                      className={`absolute font-medium text-[12.5px] leading-[18px] text-white pointer-events-none ${
                        isAvailable ? "left-[12px]" : "right-[8px]"
                      }`}
                    >
                      {isAvailable ? "Available" : "Unavailable"}
                    </span>

                    <span
                      style={{
                        transform: isAvailable
                          ? "translateX(76px)"
                          : "translateX(0px)",
                        transition:
                          "transform 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)",
                      }}
                      className="w-[38px] h-[24px] bg-white rounded-full shadow-xs shrink-0"
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Dish Details (3-Card Metric Row) */}
            <div className="w-full flex flex-col gap-[8px]">
              <span className="font-normal text-[13px] leading-[16px] text-[#3E3E3E]">
                Dish Details
              </span>

              <div className="w-full grid grid-cols-3 gap-[10px]">
                <button
                  type="button"
                  onClick={() =>
                    setServingIdx((prev) => (prev + 1) % SERVING_OPTIONS.length)
                  }
                  className="bg-white border border-[#E5E7EB]/80 rounded-[18px] py-[12px] px-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex flex-col items-center justify-center gap-[8px] cursor-pointer active:scale-[0.97] transition-transform duration-[120ms]"
                >
                  <svg
                    width="24"
                    height="19"
                    viewBox="0 0 26 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <circle
                      cx="9.5"
                      cy="6"
                      r="3.25"
                      stroke="#000000"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M3 17.5C3 14.1863 5.91015 11.5 9.5 11.5C13.0899 11.5 16 14.1863 16 17.5"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="17.5"
                      cy="6.5"
                      r="2.75"
                      stroke="#000000"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M17.5 11.5C20.5376 11.5 23 13.7386 23 16.5"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="font-normal text-[13px] leading-[16px] text-black whitespace-nowrap">
                    {SERVING_OPTIONS[servingIdx]}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPrepTimeIdx(
                      (prev) => (prev + 1) % PREP_TIME_OPTIONS.length
                    )
                  }
                  className="bg-white border border-[#E5E7EB]/80 rounded-[18px] py-[12px] px-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex flex-col items-center justify-center gap-[8px] cursor-pointer active:scale-[0.97] transition-transform duration-[120ms]"
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <circle
                      cx="10"
                      cy="10"
                      r="8"
                      stroke="#000000"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M10 5.5V10L13 12"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="font-normal text-[13px] leading-[16px] text-black whitespace-nowrap">
                    {PREP_TIME_OPTIONS[prepTimeIdx]}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSpiceIdx((prev) => (prev + 1) % SPICE_OPTIONS.length)
                  }
                  className="bg-white border border-[#E5E7EB]/80 rounded-[18px] py-[12px] px-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex flex-col items-center justify-center gap-[8px] cursor-pointer active:scale-[0.97] transition-transform duration-[120ms]"
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M14.5 3.5C15.5 2.5 17 2.5 17 2.5"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M13 5C14.8 5 16 6.4 16 8.3C16 13.2 11.4 17 5.5 17C4.2 17 3.2 16.1 3.8 15C5.2 12.6 8.2 11.2 9.4 7.8C10 6.1 11.3 5 13 5Z"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="font-normal text-[13px] leading-[16px] text-black whitespace-nowrap">
                    {SPICE_OPTIONS[spiceIdx]}
                  </span>
                </button>
              </div>
            </div>

            {/* Desktop Save Changes Button */}
            <button
              type="button"
              onClick={handleSaveChanges}
              style={{
                backgroundColor: isSaved ? "#22C55E" : "#007AFF",
              }}
              className="mt-[4px] w-full h-[46px] rounded-full text-white font-medium text-[15px] cursor-pointer active:scale-[0.98] transition-[transform,background-color] duration-[150ms] ease-out shadow-[0_4px_14px_rgba(0,122,255,0.22)]"
            >
              {isSaved ? "Saved ✓" : "Save Changes"}
            </button>
          </aside>
          </div>
        </div>
      </div>

      {/* ==================== MOBILE LAYOUT (below md) ==================== */}
      <div className="md:hidden w-full max-w-[430px] mx-auto pb-[100px]">
        {/* 1. Top Square Dish Hero Image & Floating Controls */}
        <div className="relative w-full h-[430px] overflow-hidden bg-[#EAECE9]">
          {!isImageCleared ? (
            <img
              src={imageSrc}
              alt={title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[14px] text-[#606060]">
              No dish image selected
            </div>
          )}

          {/* Top-Left: Back Button */}
          <Link
            href="/"
            aria-label="Back to Dashboard"
            style={floatingGlassButtonStyle}
            className="absolute top-[16px] left-[16px] w-[44px] h-[44px] rounded-full flex justify-center items-center cursor-pointer active:scale-[0.96] transition-transform duration-[120ms] ease-out"
          >
            <img
              src={adminAssetPath("/icons/buttons/back.svg")}
              alt="Back"
              className="w-[18px] h-[18px] object-contain"
            />
          </Link>

          {/* Top-Right: Options Menu Button */}
          <button
            type="button"
            aria-label="More options"
            style={floatingGlassButtonStyle}
            className="absolute top-[16px] right-[16px] w-[44px] h-[44px] rounded-full flex justify-center items-center cursor-pointer active:scale-[0.96] transition-transform duration-[120ms] ease-out"
          >
            <img
              src={adminAssetPath("/icons/buttons/options.svg")}
              alt="Options"
              className="w-[18px] h-[18px] object-contain"
            />
          </button>

          {/* Bottom-Right Pair: Replace & Delete */}
          <div className="absolute bottom-[16px] right-[16px] flex items-center gap-[10px]">
            <button
              type="button"
              aria-label="Replace dish image"
              onClick={() => fileInputRef.current?.click()}
              style={floatingGlassButtonStyle}
              className="w-[44px] h-[44px] rounded-full flex justify-center items-center cursor-pointer active:scale-[0.96] transition-transform duration-[120ms] ease-out"
            >
              <img
                src={adminAssetPath("/icons/buttons/replace.svg")}
                alt="Replace"
                className="w-[20px] h-[20px] object-contain"
              />
            </button>

            <button
              type="button"
              aria-label="Delete dish image"
              onClick={handleResetImage}
              style={floatingGlassButtonStyle}
              className="w-[44px] h-[44px] rounded-full flex justify-center items-center cursor-pointer active:scale-[0.96] transition-transform duration-[120ms] ease-out"
            >
              <img
                src={adminAssetPath("/icons/buttons/delete.svg")}
                alt="Delete"
                className="w-[20px] h-[20px] object-contain"
              />
            </button>
          </div>
        </div>

        {/* 2. Form Cards Container */}
        <div className="w-full px-[16px] mt-[14px] flex flex-col gap-[14px]">
          {/* Card A: Title & Description Card */}
          <section className="box-border w-full h-auto p-[10px] gap-[10px] bg-white rounded-[25px] flex flex-col">
            {/* Row 1: Title */}
            <div className="w-full flex justify-between items-center gap-[8px]">
              <div className="flex-1 min-w-0 flex flex-col gap-[5px]">
                <label
                  htmlFor="dish-title"
                  className="font-normal text-[14px] leading-[17px] text-[#606060]"
                >
                  Title
                </label>
                <input
                  ref={titleInputRef}
                  id="dish-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full font-medium text-[20px] leading-[24px] text-[#021B17] bg-transparent outline-none focus:ring-0"
                />
              </div>

              <button
                type="button"
                aria-label="Edit title"
                onClick={() => titleInputRef.current?.focus()}
                className="w-[24px] h-[24px] flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.95] transition-transform duration-[120ms]"
              >
                <img
                  src={adminAssetPath("/icons/edit.svg")}
                  alt="Edit"
                  className="w-[13.24px] h-[13.14px] object-contain"
                />
              </button>
            </div>

            {/* Divider */}
            <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

            {/* Row 2: Description */}
            <div className="w-full h-auto flex justify-between items-center gap-[8px]">
              <div className="flex-1 min-w-0 flex flex-col gap-[5px]">
                <label
                  htmlFor="dish-description"
                  className="font-normal text-[14px] leading-[17px] text-[#606060]"
                >
                  Description
                </label>
                <textarea
                  ref={descInputRef}
                  id="dish-description"
                  rows={1}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onInput={autoResizeDescription}
                  className="w-full h-auto p-0 m-0 border-0 outline-none bg-transparent resize-none overflow-hidden italic font-normal text-[18px] leading-[22px] text-black/80 focus:ring-0"
                />
              </div>

              <button
                type="button"
                aria-label="Edit description"
                onClick={() => descInputRef.current?.focus()}
                className="w-[24px] h-[24px] flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.95] transition-transform duration-[120ms]"
              >
                <img
                  src={adminAssetPath("/icons/edit.svg")}
                  alt="Edit"
                  className="w-[13.24px] h-[13.14px] object-contain"
                />
              </button>
            </div>
          </section>

          {/* Card B: Category & Time Slot Card */}
          <section className="box-border w-full min-h-[215.9px] p-[10px] gap-[10px] bg-white rounded-[25px] flex flex-col">
            {/* Row 1: Category Header */}
            <div className="w-full h-[24px] flex justify-between items-center">
              <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
                Category
              </span>

              <div className="flex items-center gap-[10px]">
                <button
                  type="button"
                  aria-label="Search category"
                  className="w-[20px] h-[20px] flex items-center justify-center cursor-pointer"
                >
                  <img
                    src={adminAssetPath("/icons/search.svg")}
                    alt="Search"
                    className="w-[18px] h-[18px] object-contain"
                  />
                </button>
                <button
                  type="button"
                  aria-label="Expand categories"
                  className="w-[20px] h-[20px] flex items-center justify-center cursor-pointer"
                >
                  <img
                    src={adminAssetPath("/icons/dropdown.svg")}
                    alt="Dropdown"
                    className="w-[14.42px] h-[8.12px] object-contain"
                  />
                </button>
              </div>
            </div>

            {/* Divider 1 */}
            <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

            {/* Row 2: Selected Category Pill */}
            <div className="box-border w-full h-[27px] px-[10px] py-[5px] bg-[#F4F4F4] rounded-[30px] flex items-center">
              <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
                Biryani
              </span>
            </div>

            {/* Row 3: Time Slot Label */}
            <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
              Time Slot
            </span>

            {/* Divider 2 */}
            <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

            {/* Row 4: Time Slot Pills Grid */}
            <div className="w-full flex flex-row flex-wrap items-center gap-[10px]">
              {TIME_SLOTS.map((slot) => {
                const isActive = selectedSlots.includes(slot);

                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => toggleSlot(slot)}
                    style={{
                      transition:
                        "background-color 0.22s ease, color 0.22s ease",
                    }}
                    className={`h-[33.95px] px-[10px] py-[5px] gap-[10px] rounded-[38px] inline-flex items-center justify-center cursor-pointer active:scale-[0.97] ${
                      isActive
                        ? "bg-[#0088FF] text-white"
                        : "bg-[#DDDDDD] text-[#3A2A2A]"
                    }`}
                  >
                    <span className="italic font-normal text-[18px] leading-[22px]">
                      {slot}
                    </span>

                    <span
                      aria-hidden="true"
                      className={`w-[16.93px] h-[16.93px] rounded-full flex items-center justify-center shrink-0 ${
                        isActive ? "bg-white" : "bg-[#3A2A2A]"
                      }`}
                    >
                      <span
                        className={`relative block w-[8px] h-[8px] ${
                          isActive ? "rotate-0" : "-rotate-45"
                        }`}
                      >
                        <span
                          className={`absolute top-1/2 left-0 w-full h-[1.6px] -translate-y-1/2 rotate-45 rounded-full ${
                            isActive ? "bg-[#0088FF]" : "bg-[#DDDDDD]"
                          }`}
                        />
                        <span
                          className={`absolute top-1/2 left-0 w-full h-[1.6px] -translate-y-1/2 -rotate-45 rounded-full ${
                            isActive ? "bg-[#0088FF]" : "bg-[#DDDDDD]"
                          }`}
                        />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Card C: Dish Details Card */}
          <section className="box-border w-full h-[124px] p-[10px] gap-[10px] bg-white rounded-[25px] flex flex-col items-start">
            <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
              Dish Details
            </span>

            <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

            <div className="w-full h-[67px] flex flex-row justify-between items-center">
              {/* Box 1: Servings */}
              <div className="flex-1 h-[67px] flex justify-center items-center">
                <button
                  type="button"
                  onClick={() =>
                    setServingIdx((prev) => (prev + 1) % SERVING_OPTIONS.length)
                  }
                  className="box-border w-[106px] h-[67px] px-[15px] py-[10px] gap-[10px] bg-[#F2F2F2] rounded-[25px] flex flex-col justify-center items-center cursor-pointer select-none active:scale-[0.97] transition-transform duration-[120ms] ease-out"
                >
                  <svg
                    width="26"
                    height="20"
                    viewBox="0 0 26 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <circle
                      cx="9.5"
                      cy="6"
                      r="3.25"
                      stroke="#000000"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M3 17.5C3 14.1863 5.91015 11.5 9.5 11.5C13.0899 11.5 16 14.1863 16 17.5"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="17.5"
                      cy="6.5"
                      r="2.75"
                      stroke="#000000"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M17.5 11.5C20.5376 11.5 23 13.7386 23 16.5"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="font-normal text-[14px] leading-[17px] text-black whitespace-nowrap">
                    {SERVING_OPTIONS[servingIdx]}
                  </span>
                </button>
              </div>

              {/* Box 2: Prep Time */}
              <div className="flex-1 h-[67px] flex justify-center items-center">
                <button
                  type="button"
                  onClick={() =>
                    setPrepTimeIdx(
                      (prev) => (prev + 1) % PREP_TIME_OPTIONS.length
                    )
                  }
                  className="box-border w-[106px] h-[67px] px-[15px] py-[10px] gap-[10px] bg-[#F2F2F2] rounded-[25px] flex flex-col justify-center items-center cursor-pointer select-none active:scale-[0.97] transition-transform duration-[120ms] ease-out"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <circle
                      cx="10"
                      cy="10"
                      r="8"
                      stroke="#000000"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M10 5.5V10L13 12"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="font-normal text-[14px] leading-[17px] text-black whitespace-nowrap">
                    {PREP_TIME_OPTIONS[prepTimeIdx]}
                  </span>
                </button>
              </div>

              {/* Box 3: Spice Level */}
              <div className="flex-1 h-[67px] flex justify-center items-center">
                <button
                  type="button"
                  onClick={() =>
                    setSpiceIdx((prev) => (prev + 1) % SPICE_OPTIONS.length)
                  }
                  className="box-border w-[106px] h-[67px] px-[15px] py-[10px] gap-[10px] bg-[#F2F2F2] rounded-[25px] flex flex-col justify-center items-center cursor-pointer select-none active:scale-[0.97] transition-transform duration-[120ms] ease-out"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M14.5 3.5C15.5 2.5 17 2.5 17 2.5"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M13 5C14.8 5 16 6.4 16 8.3C16 13.2 11.4 17 5.5 17C4.2 17 3.2 16.1 3.8 15C5.2 12.6 8.2 11.2 9.4 7.8C10 6.1 11.3 5 13 5Z"
                      stroke="#000000"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="font-normal text-[14px] leading-[17px] text-black whitespace-nowrap">
                    {SPICE_OPTIONS[spiceIdx]}
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* Card D: Price & Availability Split Row */}
          <div className="w-full h-[78px] flex flex-row items-center gap-[10px]">
            {/* Left Card: Price */}
            <section className="box-border flex-1 min-w-0 h-[78px] p-[10px] gap-[5px] bg-white rounded-[20px] flex flex-col justify-between">
              <label
                htmlFor="dish-price"
                className="font-normal text-[14px] leading-[17px] text-[#606060]"
              >
                Price
              </label>

              <div className="w-full h-[36px] flex justify-between items-center">
                <div className="flex items-baseline gap-[6px] text-[#021B17]">
                  <input
                    ref={priceInputRef}
                    id="dish-price"
                    type="number"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    style={{
                      width: `${Math.max(1, String(price).length) * 20}px`,
                    }}
                    className="font-semibold text-[30px] leading-[36px] text-[#021B17] bg-transparent outline-none border-0 p-0 m-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="font-medium text-[20px] leading-[24px] text-[#021B17]">
                    AED
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="Edit price"
                  onClick={() => priceInputRef.current?.focus()}
                  className="w-[24px] h-[24px] flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.95] transition-transform duration-[120ms]"
                >
                  <img
                    src={adminAssetPath("/icons/edit.svg")}
                    alt="Edit"
                    className="w-[13.24px] h-[13.14px] object-contain"
                  />
                </button>
              </div>
            </section>

            {/* Right Card: Availability */}
            <section className="box-border w-[151px] shrink-0 h-[78px] p-[10px] gap-[10px] bg-white rounded-[20px] flex flex-col justify-between">
              <span className="font-normal text-[14px] leading-[17px] text-[#606060]">
                Availability
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={isAvailable}
                aria-label="Toggle availability"
                onClick={() => setIsAvailable((prev) => !prev)}
                style={{
                  backgroundColor: isAvailable ? "#34C759" : "#8E8E93",
                  transition:
                    "background-color 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)",
                }}
                className="relative w-[131px] h-[28px] p-[2px] rounded-[59px] flex items-center cursor-pointer select-none"
              >
                <span
                  className={`absolute font-medium text-[13.33px] leading-[18px] tracking-[-0.08px] text-white pointer-events-none ${
                    isAvailable ? "left-[14px]" : "right-[8px]"
                  }`}
                >
                  {isAvailable ? "Available" : "Unavailable"}
                </span>

                <span
                  style={{
                    transform: isAvailable
                      ? "translateX(88px)"
                      : "translateX(0px)",
                    transition:
                      "transform 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)",
                  }}
                  className="w-[39px] h-[24px] bg-white rounded-full shadow-xs shrink-0"
                />
              </button>
            </section>
          </div>

          {/* Card E: What's Included Checklist Card */}
          <section className="box-border w-full min-h-[192px] h-auto p-[10px] gap-[15px] bg-white rounded-[25px] flex flex-col">
            {/* Header Row */}
            <div className="w-full h-[24px] flex justify-between items-center">
              <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
                What&rsquo;s Included
              </span>

              <button
                type="button"
                aria-label="Edit included items"
                onClick={() => setIsEditingIncluded((prev) => !prev)}
                className="w-[24px] h-[24px] flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.95] transition-transform duration-[120ms]"
              >
                <img
                  src={adminAssetPath("/icons/edit.svg")}
                  alt="Edit"
                  className="w-[13.24px] h-[13.14px] object-contain"
                />
              </button>
            </div>

            {/* Divider */}
            <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

            {/* 2-Column Checklist Grid */}
            <div className="w-full grid grid-cols-2 gap-[10px]">
              {includedItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() =>
                    !isEditingIncluded && toggleIncludedItem(item.id)
                  }
                  className="min-h-[22px] flex flex-row items-center gap-[10px] cursor-pointer select-none"
                >
                  <button
                    type="button"
                    aria-label={`Toggle ${item.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleIncludedItem(item.id);
                    }}
                    className={`w-[22px] h-[22px] rounded-[39px] shrink-0 flex justify-center items-center cursor-pointer transition-colors duration-[180ms] ${
                      item.checked ? "bg-[#34C759]" : "bg-[#E5E7EB]"
                    }`}
                  >
                    {item.checked && (
                      <svg
                        width="12"
                        height="9"
                        viewBox="0 0 12 9"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <path
                          d="M1.5 4.5L4.5 7.5L10.5 1.5"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>

                  {isEditingIncluded ? (
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) =>
                        updateIncludedLabel(item.id, e.target.value)
                      }
                      className="w-full min-w-0 italic font-normal text-[16px] leading-[19px] text-black/80 bg-[#F4F4F4] rounded-[6px] px-[6px] py-[1px] outline-none"
                    />
                  ) : (
                    <span className="italic font-normal text-[16px] leading-[19px] text-black/65 truncate">
                      {item.label}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {isEditingIncluded && (
              <div className="w-full flex items-center gap-[8px] pt-[4px]">
                <input
                  type="text"
                  placeholder="Add included item..."
                  value={newIncludedLabel}
                  onChange={(e) => setNewIncludedLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddIncludedItem();
                    }
                  }}
                  className="flex-1 h-[32px] px-[10px] rounded-[12px] bg-[#F4F4F4] text-[14px] text-black outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddIncludedItem}
                  className="h-[32px] px-[12px] rounded-[12px] bg-[#0088FF] text-white text-[13px] font-medium cursor-pointer"
                >
                  Add
                </button>
              </div>
            )}
          </section>

          {/* Section F: Add ons */}
          <section className="w-full min-h-[206px] h-auto flex flex-col gap-[12px]">
            {/* Header Row */}
            <div className="w-full h-[26px] flex flex-row justify-between items-center">
              <h2 className="font-medium text-[18px] leading-[22px] text-[#3E3E3E]">
                Add ons
              </h2>

              <button
                type="button"
                onClick={handleAddAddon}
                className="box-border w-[90px] h-[26px] px-[10px] py-[5px] bg-[#0088FF] rounded-[49px] flex justify-center items-center cursor-pointer active:scale-[0.97] transition-transform duration-[120ms] ease-out"
              >
                <span className="font-medium text-[12px] leading-[130%] text-white whitespace-nowrap">
                  Add Items +
                </span>
              </button>
            </div>

            {/* 2-Column Add-on Cards Grid */}
            <div className="w-full grid grid-cols-2 gap-[12px]">
              {addons.map((addon) => {
                const isEditing = editingAddonId === addon.id;

                return (
                  <article
                    key={addon.id}
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 29.33%, rgba(255, 255, 255, 0.72) 100%)",
                      border: "0.5px solid rgba(255, 255, 255, 0.2)",
                      boxShadow:
                        "0px 5px 5px rgba(0, 0, 0, 0.05), inset 0px 1px 2px #FFFFFF",
                      backdropFilter: "blur(9.35px)",
                      WebkitBackdropFilter: "blur(9.35px)",
                    }}
                    className="box-border w-full h-[78px] p-[5px] rounded-[15px] flex flex-col justify-center items-start"
                  >
                    <div className="w-full h-[67px] flex flex-row items-center gap-[10px]">
                      {/* Left Thumbnail */}
                      <div className="w-[68px] h-[67px] rounded-[10px] overflow-hidden shrink-0">
                        <img
                          src={addon.image}
                          alt={addon.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Right Content Stack */}
                      <div className="flex-1 min-w-0 h-[67px] flex flex-col justify-between items-start">
                        {/* Top Sub-Row */}
                        <div className="w-full h-[33.5px] flex justify-between items-center gap-[4px]">
                          {isEditing ? (
                            <input
                              type="text"
                              value={addon.title}
                              onChange={(e) =>
                                handleUpdateAddon(
                                  addon.id,
                                  "title",
                                  e.target.value
                                )
                              }
                              className="w-full min-w-0 font-medium text-[15px] leading-[19px] text-[#021B17] bg-[#F4F4F4] rounded-[6px] px-[4px] outline-none"
                            />
                          ) : (
                            <span className="font-medium text-[16px] leading-[19px] text-[#021B17] truncate">
                              {addon.title}
                            </span>
                          )}

                          <button
                            type="button"
                            aria-label={`Remove ${addon.title}`}
                            onClick={() => handleRemoveAddon(addon.id)}
                            className="w-[16.93px] h-[16.93px] rounded-full bg-[rgba(60,60,67,0.3)] flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.92] transition-transform duration-[120ms]"
                          >
                            <span className="relative block w-[7.5px] h-[7.5px]">
                              <span className="absolute top-1/2 left-0 w-full h-[1.5px] -translate-y-1/2 rotate-45 bg-white rounded-full" />
                              <span className="absolute top-1/2 left-0 w-full h-[1.5px] -translate-y-1/2 -rotate-45 bg-white rounded-full" />
                            </span>
                          </button>
                        </div>

                        {/* Bottom Sub-Row */}
                        <div className="w-full h-[33.5px] flex justify-between items-center gap-[4px]">
                          <div className="flex items-baseline gap-[3px] text-[#021B17] whitespace-nowrap min-w-0">
                            {isEditing ? (
                              <input
                                type="text"
                                value={addon.price}
                                onChange={(e) =>
                                  handleUpdateAddon(
                                    addon.id,
                                    "price",
                                    e.target.value
                                  )
                                }
                                className="w-[38px] font-semibold text-[16px] leading-[19px] text-[#021B17] bg-[#F4F4F4] rounded-[6px] px-[4px] outline-none"
                              />
                            ) : (
                              <span className="font-semibold text-[16px] leading-[19px]">
                                {addon.price}
                              </span>
                            )}
                            <span className="font-medium text-[11px] leading-[14px]">
                              AED
                            </span>
                          </div>

                          <button
                            type="button"
                            aria-label={`Edit ${addon.title}`}
                            onClick={() =>
                              setEditingAddonId((prev) =>
                                prev === addon.id ? null : addon.id
                              )
                            }
                            className="w-[24px] h-[24px] flex justify-center items-center shrink-0 cursor-pointer active:scale-[0.95] transition-transform duration-[120ms]"
                          >
                            <img
                              src={adminAssetPath("/icons/edit.svg")}
                              alt="Edit"
                              className="w-[13.24px] h-[13.14px] object-contain"
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Fixed Bottom Floating Save Changes Pill (Mobile Only) */}
      <button
        type="button"
        onClick={handleSaveChanges}
        style={{
          backgroundColor: isSaved ? "#34C759" : "#0088FF",
          boxShadow: isSaved
            ? "0px 4px 16px rgba(52, 199, 89, 0.25), 0px 2px 6px rgba(0, 0, 0, 0.08)"
            : "0px 4px 16px rgba(0, 136, 255, 0.25), 0px 2px 6px rgba(0, 0, 0, 0.08)",
        }}
        className="md:hidden fixed bottom-[16px] left-1/2 -translate-x-1/2 z-[900] w-[calc(100%-32px)] max-w-[398px] h-[54px] rounded-[100px] border-0 flex justify-center items-center cursor-pointer active:scale-[0.97] active:opacity-92 transition-[transform,opacity,background-color] duration-[120ms] ease-out"
      >
        <span className="font-medium text-[18px] leading-[22px] tracking-[-0.2px] text-white text-center">
          {isSaved ? "Saved ✓" : "Save Changes"}
        </span>
      </button>
    </main>
  );
}
