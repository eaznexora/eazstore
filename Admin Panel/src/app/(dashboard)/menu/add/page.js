"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Plus } from "lucide-react";
import { adminAssetPath, apiFetch } from "@/lib/api";

const TIME_SLOTS = ["Breakfast", "Lunch", "Snacks", "Dinner"];

const floatingGlassButtonStyle = {
  background: "rgba(235, 235, 235, 0.78)",
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
  boxShadow:
    "0px 2px 8px rgba(0, 0, 0, 0.14), inset 0px 1px 1px rgba(255, 255, 255, 0.8)",
};

export default function AddNewDishPage() {
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [selectedSlots, setSelectedSlots] = useState([]);

  const [imagePreview, setImagePreview] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [servings, setServings] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [spiceLevel, setSpiceLevel] = useState("");

  const [price, setPrice] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);

  const [includedItems, setIncludedItems] = useState([]);
  const [isAddingIncluded, setIsAddingIncluded] = useState(false);
  const [newIncludedLabel, setNewIncludedLabel] = useState("");

  const [addons, setAddons] = useState([]);
  const [editingAddonId, setEditingAddonId] = useState(null);

  const [validationError, setValidationError] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  const titleInputRef = useRef(null);
  const descInputRef = useRef(null);
  const priceInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const saveTimerRef = useRef(null);

  const autoResizeDescription = useCallback(() => {
    const el = descInputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  useEffect(() => {
    autoResizeDescription();
  }, [description, autoResizeDescription]);

  useEffect(() => {
    apiFetch("/categories")
      .then((res) => {
        setCategories(Array.isArray(res.categories) ? res.categories : []);
      })
      .catch(() => {
        // Handled on submit if unavailable
      });

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const toggleSlot = (slot) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]
    );
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImagePreview(url);
    setIsUploadingImage(true);
    setValidationError("");

    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await apiFetch("/uploads/image", {
        method: "POST",
        body: fd,
      });
      if (res.url) {
        setUploadedImageUrl(res.url);
      }
    } catch (err) {
      setValidationError(err.message || "Failed to upload dish image.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleClearImage = () => {
    setImagePreview(null);
    setUploadedImageUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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

  const handleRemoveIncludedItem = (id) => {
    setIncludedItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddAddon = () => {
    const newId = `addon-${Date.now()}`;
    setAddons((prev) => [
      ...prev,
      {
        id: newId,
        title: "New Add-on",
        price: "+4",
        image: adminAssetPath("/images/test dish.png"),
      },
    ]);
    setEditingAddonId(newId);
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

  const handleSaveDish = async () => {
    if (isUploadingImage) {
      setValidationError("Please wait for the image upload to finish.");
      return;
    }
    if (!title.trim()) {
      setValidationError("Please enter a dish title before saving.");
      titleInputRef.current?.focus();
      return;
    }
    if (!selectedCategory?._id) {
      setValidationError("Please select a category for this dish.");
      setIsCategoryOpen(true);
      return;
    }
    if (!price || Number(price) <= 0) {
      setValidationError("Please enter a valid price in AED.");
      priceInputRef.current?.focus();
      return;
    }

    setValidationError("");
    setEditingAddonId(null);
    setIsAddingIncluded(false);
    setIsSubmitting(true);

    try {
      await apiFetch("/menu", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          categoryId: selectedCategory._id,
          price: Number(price),
          servings: servings.trim() || "1 Serving",
          prepTime: prepTime.trim() || "20 mins",
          spiceLevel: spiceLevel.trim() || "Medium",
          timeSlots: selectedSlots,
          whatsIncluded: includedItems.map((it) => ({
            label: it.label,
            checked: it.checked !== false,
          })),
          addons: addons.map((a) => ({
            title: a.title,
            price: parseFloat(String(a.price).replace(/[^0-9.]/g, "")) || 0,
            imageUrl: a.image || "",
            isAvailable: true,
          })),
          isAvailable,
          imageUrl: uploadedImageUrl || "/images/iftar-kit.png",
        }),
      });

      setIsSaved(true);
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        setIsSaved(false);
        router.push("/menu");
      }, 600);
    } catch (err) {
      setValidationError(err.message || "Failed to save dish to database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen md:min-h-0 bg-[#F4F6F3] pb-[48px]">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
      />

      <div className="w-full max-md:max-w-[430px] max-md:mx-auto md:max-w-[1223px] md:mx-auto px-[16px] md:px-0 pt-[12px] md:pt-1">
        {/* 1. Page Header & Primary Action CTA */}
        <header className="h-[66px] flex items-center">
          <div className="flex items-center gap-3.5">
            <Link
              href="/menu"
              aria-label="Back to Your Menu"
              className="w-[46px] h-[46px] rounded-full bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] backdrop-blur-sm flex items-center justify-center shrink-0"
            >
              <img
                src={adminAssetPath("/icons/buttons/back.svg")}
                alt="Back"
                className="w-[17px] h-[17px] object-contain"
              />
            </Link>

            <h1 className="text-[22px] font-medium text-black">Add a Dish</h1>
          </div>

          <button
            type="button"
            disabled={isSubmitting || isUploadingImage}
            onClick={handleSaveDish}
            style={{
              backgroundColor: isSaved ? "#22C55E" : "#0088FF",
            }}
            className="ml-auto hover:opacity-95 disabled:opacity-60 text-white text-[14px] md:text-[15px] font-semibold rounded-full px-6 py-2.5 cursor-pointer active:scale-[0.97] transition-[transform,background-color] duration-[120ms] whitespace-nowrap inline-flex items-center gap-2"
          >
            {(isSubmitting || isUploadingImage) && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            <span>
              {isUploadingImage
                ? "Uploading..."
                : isSubmitting
                  ? "Saving..."
                  : isSaved
                    ? "Saved"
                    : "Save Dish"}
            </span>
          </button>
        </header>

        {/* Inline Validation Banner */}
        {validationError && (
          <div className="mb-3 rounded-[16px] bg-[#FF383C]/12 border border-[#FF383C]/25 px-4 py-2.5 text-[13px] font-medium text-[#D92D20]">
            {validationError}
          </div>
        )}

        {/* Responsive 2-Column Creation Workspace */}
        <div className="mt-2 grid grid-cols-1 md:grid-cols-12 gap-[16px] md:gap-[20px] items-start">
          {/* Left / Center Form Column */}
          <div className="md:col-span-7 xl:col-span-8 flex flex-col gap-[14px] min-w-0">
            {/* Card A: Title & Description Inputs */}
            <section className="bg-white rounded-[25px] p-[14px] flex flex-col gap-[12px]">
              {/* Title Field */}
              <div className="flex flex-col gap-[8px]">
                <div className="flex justify-between items-center gap-[8px]">
                  <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                    <label
                      htmlFor="new-dish-title"
                      className="font-normal text-[14px] leading-[17px] text-[#606060]"
                    >
                      Title
                    </label>
                    <input
                      ref={titleInputRef}
                      id="new-dish-title"
                      type="text"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (validationError) setValidationError("");
                      }}
                      placeholder="Enter dish title (e.g., Chicken Dum Biryani)"
                      className="w-full text-xl font-semibold text-[#021B17] placeholder:text-gray-400 placeholder:font-normal bg-transparent outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Focus title"
                    onClick={() => titleInputRef.current?.focus()}
                    className="w-[24px] h-[24px] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <img
                      src={adminAssetPath("/icons/edit.svg")}
                      alt="Edit"
                      className="w-[14px] h-[14px] object-contain"
                    />
                  </button>
                </div>
                <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />
              </div>

              {/* Description Field */}
              <div className="flex flex-col gap-[8px]">
                <div className="flex justify-between items-center gap-[8px]">
                  <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                    <label
                      htmlFor="new-dish-description"
                      className="font-normal text-[14px] leading-[17px] text-[#606060]"
                    >
                      Description
                    </label>
                    <textarea
                      ref={descInputRef}
                      id="new-dish-description"
                      rows={1}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      onInput={autoResizeDescription}
                      placeholder="Write a short, appetizing description for this dish..."
                      className="w-full h-auto p-0 m-0 border-0 outline-none bg-transparent resize-none overflow-hidden text-base italic text-black/80 placeholder:text-gray-400"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Focus description"
                    onClick={() => descInputRef.current?.focus()}
                    className="w-[24px] h-[24px] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <img
                      src={adminAssetPath("/icons/edit.svg")}
                      alt="Edit"
                      className="w-[14px] h-[14px] object-contain"
                    />
                  </button>
                </div>
                <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />
              </div>
            </section>

            {/* Card B: Category & Time Slot Selectors */}
            <section className="bg-white rounded-[25px] p-[14px] flex flex-col gap-[12px]">
              {/* Category Header */}
              <div className="flex justify-between items-center">
                <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
                  Category
                </span>
                <div className="flex items-center gap-[10px]">
                  <button
                    type="button"
                    aria-label="Search category"
                    onClick={() => setIsCategoryOpen((prev) => !prev)}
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
                    aria-label="Toggle category dropdown"
                    onClick={() => setIsCategoryOpen((prev) => !prev)}
                    className="w-[20px] h-[20px] flex items-center justify-center cursor-pointer"
                  >
                    <img
                      src={adminAssetPath("/icons/dropdown.svg")}
                      alt="Dropdown"
                      className="w-[14px] h-[8px] object-contain"
                    />
                  </button>
                </div>
              </div>

              <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

              {/* Category Selector Pill */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsCategoryOpen((prev) => !prev)}
                  className="w-full h-[36px] px-[14px] bg-[#F4F4F4] rounded-[30px] flex items-center justify-between cursor-pointer"
                >
                  <span
                    className={`text-[14px] ${
                      selectedCategory
                        ? "text-[#021B17] font-medium"
                        : "text-gray-400"
                    }`}
                  >
                    {selectedCategory?.name || "Select category..."}
                  </span>
                  <img
                    src={adminAssetPath("/icons/dropdown.svg")}
                    alt="Select"
                    className="w-[11px] h-[6px] object-contain opacity-70"
                  />
                </button>

                {isCategoryOpen && (
                  <div className="mt-2 p-1.5 bg-white border border-gray-200 rounded-[18px] shadow-md grid grid-cols-2 sm:grid-cols-3 gap-1.5 z-20">
                    {categories.length === 0 ? (
                      <p className="col-span-full px-3 py-2 text-[12.5px] text-gray-500">
                        Loading categories...
                      </p>
                    ) : (
                      categories.map((cat) => (
                        <button
                          key={cat._id}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat);
                            setIsCategoryOpen(false);
                            if (validationError) setValidationError("");
                          }}
                          className={`px-3 py-2 rounded-[12px] text-[13px] font-medium text-left cursor-pointer transition-colors ${
                            selectedCategory?._id === cat._id
                              ? "bg-[#0088FF] text-white"
                              : "bg-[#F4F4F4] text-[#3E3E3E] hover:bg-gray-200"
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Time Slot */}
              <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E] pt-1">
                Time Slot
              </span>

              <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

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
                      className={`h-[34px] px-[12px] py-[5px] gap-[10px] rounded-[38px] inline-flex items-center justify-center cursor-pointer active:scale-[0.97] ${
                        isActive
                          ? "bg-[#007AFF] text-white"
                          : "bg-[#E5E7EB] text-gray-800"
                      }`}
                    >
                      <span className="italic font-normal text-[16px] leading-[20px]">
                        {slot}
                      </span>

                      <span
                        aria-hidden="true"
                        className={`w-[17px] h-[17px] rounded-full flex items-center justify-center shrink-0 ${
                          isActive ? "bg-white" : "bg-gray-800"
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
            </section>

            {/* Card C: What's Included (Empty State + Add Item Trigger) */}
            <section className="bg-white rounded-[25px] p-[14px] flex flex-col gap-[12px]">
              <div className="flex justify-between items-center">
                <span className="font-normal text-[14px] leading-[17px] text-[#3E3E3E]">
                  What&rsquo;s Included
                </span>

                <button
                  type="button"
                  onClick={() => setIsAddingIncluded((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0088FF] bg-[#0088FF]/10 hover:bg-[#0088FF]/15 px-3 py-1 rounded-full cursor-pointer"
                >
                  <span>Add Item</span>
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

              {includedItems.length === 0 ? (
                <div
                  onClick={() => setIsAddingIncluded(true)}
                  className="border border-dashed border-gray-300 rounded-2xl p-4 text-center text-sm text-gray-400 cursor-pointer hover:border-[#0088FF] transition-colors"
                >
                  No items added yet. Click + to list what&rsquo;s included in
                  this dish...
                </div>
              ) : (
                <div className="w-full grid grid-cols-2 lg:grid-cols-3 gap-x-[14px] gap-y-[10px]">
                  {includedItems.map((item) => (
                    <div
                      key={item.id}
                      className="min-h-[22px] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-[22px] h-[22px] rounded-full bg-[#34C759] shrink-0 flex justify-center items-center">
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
                        </span>
                        <span className="italic text-[15px] text-black/75 truncate">
                          {item.label}
                        </span>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${item.label}`}
                        onClick={() => handleRemoveIncludedItem(item.id)}
                        className="text-gray-400 hover:text-gray-600 text-xs cursor-pointer px-1"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {isAddingIncluded && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    autoFocus
                    placeholder="e.g., Chicken Biryani, Raita..."
                    value={newIncludedLabel}
                    onChange={(e) => setNewIncludedLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddIncludedItem();
                      }
                    }}
                    className="flex-1 h-[36px] px-3 rounded-[12px] bg-[#F4F4F4] text-[14px] text-black outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddIncludedItem}
                    className="h-[36px] px-4 rounded-[12px] bg-[#0088FF] text-white text-[13px] font-medium cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              )}
            </section>

            {/* Section D: Add ons (Empty State + Add Items +) */}
            <section className="flex flex-col gap-[12px]">
              <div className="flex justify-between items-center">
                <h2 className="font-medium text-[18px] leading-[22px] text-[#3E3E3E]">
                  Add ons
                </h2>

                <button
                  type="button"
                  onClick={handleAddAddon}
                  className="h-[28px] px-[12px] bg-[#0088FF] rounded-full flex justify-center items-center cursor-pointer active:scale-[0.97]"
                >
                  <span className="font-medium text-[12px] text-white whitespace-nowrap">
                    Add Items +
                  </span>
                </button>
              </div>

              {addons.length === 0 ? (
                <div className="border border-dashed border-gray-300 rounded-2xl p-4 text-center text-sm text-gray-400 bg-white/50">
                  No add-ons linked yet. Click &lsquo;Add Items +&rsquo; to
                  attach optional extras.
                </div>
              ) : (
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-[12px]">
                  {addons.map((addon) => {
                    const isEditing = editingAddonId === addon.id;
                    return (
                      <article
                        key={addon.id}
                        className="bg-white border border-gray-100 rounded-[15px] p-[6px] shadow-xs flex items-center gap-[10px]"
                      >
                        <img
                          src={addon.image}
                          alt={addon.title}
                          className="w-[56px] h-[56px] rounded-[10px] object-cover shrink-0"
                        />

                        <div className="flex-1 min-w-0 h-[56px] flex flex-col justify-between">
                          <div className="flex justify-between items-center gap-1">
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
                                className="w-full min-w-0 font-medium text-[14px] text-[#021B17] bg-[#F4F4F4] rounded-[5px] px-1.5 outline-none"
                              />
                            ) : (
                              <span className="font-medium text-[15px] text-[#021B17] truncate">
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

                          <div className="flex justify-between items-center gap-1">
                            <div className="flex items-baseline gap-[3px] text-[#021B17]">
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
                                  className="w-[42px] font-semibold text-[15px] text-[#021B17] bg-[#F4F4F4] rounded-[5px] px-1.5 outline-none"
                                />
                              ) : (
                                <span className="font-semibold text-[15px]">
                                  {addon.price}
                                </span>
                              )}
                              <span className="font-medium text-[11px]">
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
                              className="w-[22px] h-[22px] flex justify-center items-center shrink-0 cursor-pointer"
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
              )}
            </section>
          </div>

          {/* Right Column: Empty Image Upload Dropzone, Price, Availability & Dish Details (Top on Mobile) */}
          <aside className="order-first md:order-last md:col-span-5 xl:col-span-4 flex flex-col gap-[16px]">
            {/* Image Upload Dropzone */}
            {!imagePreview ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-square bg-[#EAECEF]/70 border-2 border-dashed border-gray-300 rounded-3xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#0088FF] transition-colors p-6"
              >
                <ImagePlus
                  className="w-9 h-9 text-gray-500"
                  strokeWidth={1.6}
                />
                <span className="text-sm font-medium text-gray-700">
                  Upload Dish Image
                </span>
                <span className="text-xs text-gray-400">
                  PNG, JPG or WEBP (1:1 recommended)
                </span>
              </button>
            ) : (
              <div className="relative w-full aspect-square rounded-3xl overflow-hidden bg-[#EAECE9]">
                <img
                  src={imagePreview}
                  alt={title || "Uploaded dish"}
                  className="w-full h-full object-cover"
                />

                <div className="absolute bottom-[14px] right-[14px] flex items-center gap-[10px]">
                  <button
                    type="button"
                    aria-label="Replace dish image"
                    onClick={() => fileInputRef.current?.click()}
                    style={floatingGlassButtonStyle}
                    className="w-[42px] h-[42px] rounded-full flex justify-center items-center cursor-pointer active:scale-[0.96]"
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
                    onClick={handleClearImage}
                    style={floatingGlassButtonStyle}
                    className="w-[42px] h-[42px] rounded-full flex justify-center items-center cursor-pointer active:scale-[0.96]"
                  >
                    <img
                      src={adminAssetPath("/icons/buttons/delete.svg")}
                      alt="Delete"
                      className="w-[19px] h-[19px] object-contain"
                    />
                  </button>
                </div>
              </div>
            )}

            {/* Price & Availability Row */}
            <div className="w-full flex items-start justify-between gap-[12px]">
              {/* Price */}
              <div className="flex-1 bg-white rounded-[20px] p-[12px] flex flex-col gap-[6px]">
                <label
                  htmlFor="new-dish-price"
                  className="font-normal text-[13px] leading-[16px] text-[#606060]"
                >
                  Price
                </label>

                <div className="h-[36px] px-[10px] bg-[#F4F4F4] rounded-[14px] flex items-center justify-between gap-[6px]">
                  <div className="flex items-baseline gap-[4px]">
                    <input
                      ref={priceInputRef}
                      id="new-dish-price"
                      type="number"
                      min="0"
                      placeholder="0"
                      value={price}
                      onChange={(e) => {
                        setPrice(e.target.value);
                        if (validationError) setValidationError("");
                      }}
                      className="w-16 bg-transparent font-bold text-lg text-[#021B17] placeholder:text-gray-400 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="font-medium text-[14px] text-[#021B17]">
                      AED
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Focus price"
                    onClick={() => priceInputRef.current?.focus()}
                    className="w-[20px] h-[20px] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <img
                      src={adminAssetPath("/icons/edit.svg")}
                      alt="Edit"
                      className="w-[12px] h-[12px] object-contain"
                    />
                  </button>
                </div>
              </div>

              {/* Availability */}
              <div className="w-[144px] shrink-0 bg-white rounded-[20px] p-[12px] flex flex-col gap-[6px]">
                <span className="font-normal text-[13px] leading-[16px] text-[#606060]">
                  Availability
                </span>

                <div className="h-[36px] flex items-center">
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
                    className="relative w-[120px] h-[28px] p-[2px] rounded-[59px] flex items-center cursor-pointer select-none"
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
                          ? "translateX(78px)"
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

            {/* Dish Details (3 Editable Cards) */}
            <div className="bg-white rounded-[25px] p-[12px] flex flex-col gap-[10px]">
              <span className="font-normal text-[13px] leading-[16px] text-[#3E3E3E]">
                Dish Details
              </span>

              <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

              <div className="w-full grid grid-cols-3 gap-[8px]">
                {/* Servings */}
                <div className="bg-[#F2F2F2] rounded-2xl py-[10px] px-[6px] flex flex-col items-center justify-center gap-[6px]">
                  <svg
                    width="22"
                    height="18"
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
                  <input
                    type="text"
                    value={servings}
                    onChange={(e) => setServings(e.target.value)}
                    placeholder="e.g. 2 People"
                    className="w-full text-center text-[12px] text-black placeholder:text-gray-400 bg-transparent outline-none"
                  />
                </div>

                {/* Prep Time */}
                <div className="bg-[#F2F2F2] rounded-2xl py-[10px] px-[6px] flex flex-col items-center justify-center gap-[6px]">
                  <svg
                    width="18"
                    height="18"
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
                  <input
                    type="text"
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    placeholder="e.g. 20-25 Mins"
                    className="w-full text-center text-[12px] text-black placeholder:text-gray-400 bg-transparent outline-none"
                  />
                </div>

                {/* Spice Level */}
                <div className="bg-[#F2F2F2] rounded-2xl py-[10px] px-[6px] flex flex-col items-center justify-center gap-[6px]">
                  <svg
                    width="18"
                    height="18"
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
                  <input
                    type="text"
                    value={spiceLevel}
                    onChange={(e) => setSpiceLevel(e.target.value)}
                    placeholder="e.g. Medium"
                    className="w-full text-center text-[12px] text-black placeholder:text-gray-400 bg-transparent outline-none"
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
