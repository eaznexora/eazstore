"use client";

import { useState, useEffect, useCallback, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  ImagePlus,
  LayoutGrid,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import CustomSelect from "@/components/ui/CustomSelect";
import MenuAddModal from "@/components/modals/MenuAddModal";
import AddCategoryModal from "@/components/modals/AddCategoryModal";
import {
  adminAssetPath,
  apiFetch,
  DISH_PLACEHOLDER_DATA_URI,
  resolveImageUrl,
} from "@/lib/api";

const MEAL_SLOTS = ["Breakfast", "Lunch", "Snacks", "Dinner"];

function MenuPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSlot = searchParams.get("slot") || "";

  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSlot, setSelectedSlot] = useState(() => {
    if (!initialSlot) return "all";
    return (
      MEAL_SLOTS.find(
        (s) => s.toLowerCase() === initialSlot.toLowerCase()
      ) || "all"
    );
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [busyDishId, setBusyDishId] = useState(null);

  const [isAddMenuModalOpen, setIsAddMenuModalOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);

  const [editingDish, setEditingDish] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    price: "",
    servings: "",
    prepTime: "",
    spiceLevel: "",
    categoryId: "",
    imageUrl: "",
    timeSlots: [],
    isAvailable: true,
  });
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [isUploadingEditImg, setIsUploadingEditImg] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const fetchMenuData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [catRes, menuRes] = await Promise.all([
        apiFetch("/categories"),
        apiFetch("/menu"),
      ]);
      setCategories(Array.isArray(catRes.categories) ? catRes.categories : []);
      setDishes(Array.isArray(menuRes.items) ? menuRes.items : []);
    } catch (err) {
      setError(err.message || "Failed to load menu data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenuData();
  }, [fetchMenuData]);

  const handleToggleAvailability = async (dish) => {
    const nextVal = !dish.isAvailable;
    setBusyDishId(dish._id);
    setDishes((prev) =>
      prev.map((d) =>
        d._id === dish._id ? { ...d, isAvailable: nextVal } : d
      )
    );
    try {
      await apiFetch(`/menu/${dish._id}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ isAvailable: nextVal }),
      });
      showToast(
        `${dish.title} marked ${nextVal ? "available" : "unavailable"}.`
      );
    } catch (err) {
      setDishes((prev) =>
        prev.map((d) =>
          d._id === dish._id ? { ...d, isAvailable: !nextVal } : d
        )
      );
      setError(err.message || "Failed to update dish availability.");
    } finally {
      setBusyDishId(null);
    }
  };

  const handleDeleteDish = async (dish) => {
    setBusyDishId(dish._id);
    setError("");
    try {
      await apiFetch(`/menu/${dish._id}`, { method: "DELETE" });
      setDishes((prev) => prev.filter((d) => d._id !== dish._id));
      showToast(`${dish.title} deleted.`);
    } catch (err) {
      setError(err.message || "Failed to delete dish.");
    } finally {
      setBusyDishId(null);
    }
  };

  const openEditModal = (dish) => {
    const catId =
      typeof dish.categoryId === "object" && dish.categoryId !== null
        ? dish.categoryId._id
        : dish.categoryId || "";
    setEditingDish(dish);
    setEditForm({
      title: dish.title || "",
      description: dish.description || "",
      price: String(dish.price ?? ""),
      servings: dish.servings || "",
      prepTime: dish.prepTime || "",
      spiceLevel: dish.spiceLevel || "",
      categoryId: catId,
      imageUrl: dish.imageUrl || "",
      timeSlots: Array.isArray(dish.timeSlots) ? dish.timeSlots : [],
      isAvailable: dish.isAvailable !== false,
    });
  };

  const handleEditImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("image", file);
    setIsUploadingEditImg(true);
    try {
      const res = await apiFetch("/uploads/image", { method: "POST", body: fd });
      if (res.url) {
        setEditForm((prev) => ({ ...prev, imageUrl: res.url }));
        showToast("Dish image uploaded.");
      }
    } catch (err) {
      setError(err.message || "Image upload failed.");
    } finally {
      setIsUploadingEditImg(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingDish) return;
    if (!editForm.title.trim() || Number(editForm.price) <= 0) {
      setError("Title and a valid price are required.");
      return;
    }

    setIsSavingEdit(true);
    setError("");
    try {
      const res = await apiFetch(`/menu/${editingDish._id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: editForm.title.trim(),
          description: editForm.description.trim(),
          price: Number(editForm.price),
          servings: editForm.servings.trim(),
          prepTime: editForm.prepTime.trim(),
          spiceLevel: editForm.spiceLevel.trim(),
          categoryId: editForm.categoryId || undefined,
          imageUrl: editForm.imageUrl.trim(),
          timeSlots: editForm.timeSlots,
          isAvailable: editForm.isAvailable,
        }),
      });
      if (res.item) {
        setDishes((prev) =>
          prev.map((d) => (d._id === editingDish._id ? res.item : d))
        );
      } else {
        await fetchMenuData();
      }
      setEditingDish(null);
      showToast("Dish updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update dish.");
    } finally {
      setIsSavingEdit(false);
    }
  };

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

      if (
        selectedSlot !== "all" &&
        !(dish.timeSlots || []).some(
          (s) => String(s).toLowerCase() === selectedSlot.toLowerCase()
        )
      ) {
        return false;
      }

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
  }, [dishes, selectedCategory, selectedSlot, searchQuery]);

  return (
    <main className="min-h-screen md:min-h-0 bg-[#F4F6F3] pb-28 md:pb-12">
      {toast && (
        <div className="fixed top-5 right-5 z-50 px-4 py-2.5 rounded-full bg-[#32433B] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#71E1CC] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="w-full max-w-[1223px] mx-auto px-4 md:px-0 pt-3 md:pt-1 space-y-4">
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
                Your Menu
              </h1>
              <p className="text-[13px] text-[#606060]">
                {dishes.length} dishes across {categories.length} categories
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/categories"
              className="px-4 h-[42px] rounded-full bg-white hover:bg-[#F8FAF8] border border-black/10 text-[#32433B] text-[13.5px] font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Manage Categories</span>
              <span className="sm:hidden">Categories</span>
            </Link>
            <button
              type="button"
              onClick={() => setIsAddMenuModalOpen(true)}
              className="px-4 h-[42px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] text-white text-[13.5px] font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </header>

        {/* Search & Meal Slot Filter */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 h-[48px] rounded-full px-4 bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] flex items-center gap-2.5">
            <Search className="w-4 h-4 text-black/60 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes..."
              className="w-full bg-transparent outline-none text-[15px] text-black placeholder:text-black/60"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {["all", ...MEAL_SLOTS].map((slot) => {
              const isActive = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`h-[40px] px-4 rounded-full text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    isActive
                      ? "bg-[#32433B] text-white"
                      : "bg-white text-[#3E4C45] border border-black/5"
                  }`}
                >
                  {slot === "all" ? "All Slots" : slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`h-[38px] px-4 rounded-full text-[13.5px] font-semibold whitespace-nowrap cursor-pointer shrink-0 ${
              selectedCategory === "all"
                ? "bg-[#0088FF] text-white"
                : "bg-[#E6E6E6] text-[#3E4C45]"
            }`}
          >
            All ({dishes.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => setSelectedCategory(cat._id)}
              className={`h-[38px] px-4 rounded-full text-[13.5px] font-semibold whitespace-nowrap cursor-pointer shrink-0 ${
                selectedCategory === cat._id
                  ? "bg-[#0088FF] text-white"
                  : "bg-[#E6E6E6] text-[#3E4C45]"
              }`}
            >
              {cat.name} ({cat.dishCount ?? 0})
            </button>
          ))}
        </div>

        {error && (
          <div className="px-4 py-3 rounded-[14px] bg-red-50 border border-red-200 text-red-700 text-[13.5px]">
            {error}
          </div>
        )}

        {/* Dish Cards */}
        {isLoading ? (
          <div className="py-16 bg-white rounded-[22px] flex flex-col items-center justify-center gap-2 text-[#606060]">
            <Loader2 className="w-6 h-6 text-[#0088FF] animate-spin" />
            <span className="text-[13.5px]">Loading live menu...</span>
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="py-14 bg-white rounded-[22px] text-center flex flex-col items-center gap-3">
            <p className="text-[15px] font-medium text-[#021B17]">
              No dishes found
            </p>
            <Link
              href="/menu/add"
              className="px-5 py-2.5 rounded-full bg-[#32433B] text-white text-[13.5px] font-medium"
            >
              Add New Dish
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredDishes.map((dish) => {
              const catName =
                typeof dish.categoryId === "object" && dish.categoryId !== null
                  ? dish.categoryId.name
                  : "";
              const isBusy = busyDishId === dish._id;

              return (
                <article
                  key={dish._id}
                  className="bg-white rounded-[20px] p-3.5 border border-black/5 shadow-xs flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-[74px] h-[74px] rounded-[14px] overflow-hidden bg-[#F2F4F2] shrink-0">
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
                        <h2 className="text-[15.5px] font-semibold text-[#021B17] truncate">
                          {dish.title}
                        </h2>
                        <span className="text-[15px] font-bold text-[#021B17] shrink-0">
                          {dish.price} AED
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        {catName && (
                          <span className="px-2 py-0.5 rounded-full bg-[#F4F6F3] text-[#32433B] text-[11px] font-medium">
                            {catName}
                          </span>
                        )}
                        {dish.servings && (
                          <span className="px-2 py-0.5 rounded-full bg-[#E0F5F1] text-[#016766] text-[11px] font-medium">
                            {dish.servings}
                          </span>
                        )}
                      </div>

                      {dish.description && (
                        <p className="text-[12px] text-[#606060] line-clamp-2 mt-1">
                          {dish.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Availability Switch + Actions */}
                  <div className="pt-2.5 border-t border-black/5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleAvailability(dish)}
                      className={`h-[32px] px-3 rounded-full text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                        dish.isAvailable
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : "bg-[#FEE2E2] text-[#991B1B]"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          dish.isAvailable ? "bg-[#16A34A]" : "bg-[#DC2626]"
                        }`}
                      />
                      <span>
                        {dish.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(dish)}
                        aria-label={`Edit ${dish.title}`}
                        className="w-[32px] h-[32px] rounded-full bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center cursor-pointer hover:bg-[#BAE6FD]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteDish(dish)}
                        aria-label={`Delete ${dish.title}`}
                        className="w-[32px] h-[32px] rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center cursor-pointer hover:bg-[#FECACA]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Dish / Category Action Sheet */}
      <MenuAddModal
        isOpen={isAddMenuModalOpen}
        onClose={() => setIsAddMenuModalOpen(false)}
        onAddCategory={() => {
          setIsAddMenuModalOpen(false);
          setIsAddCategoryOpen(true);
        }}
        onBulkUpload={() => {
          setIsAddMenuModalOpen(false);
          router.push("/menu/add");
        }}
      />

      <AddCategoryModal
        isOpen={isAddCategoryOpen}
        onClose={() => setIsAddCategoryOpen(false)}
        onCreated={() => fetchMenuData()}
      />

      {/* Quick Edit Dish Modal */}
      {editingDish && (
        <div
          onClick={() => setEditingDish(null)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[480px] bg-white rounded-t-[26px] sm:rounded-[26px] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-[#021B17]">
                Edit Dish
              </h2>
              <button
                type="button"
                onClick={() => setEditingDish(null)}
                className="w-8 h-8 rounded-full bg-[#F4F6F3] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#021B17]" />
              </button>
            </div>

            <form
              onSubmit={handleSaveEdit}
              className="p-5 overflow-y-auto space-y-3.5 text-[14px]"
            >
              <div>
                <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                  Dish Title *
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="w-full h-[40px] px-3 rounded-[12px] border border-black/15 outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full p-3 rounded-[12px] border border-black/15 outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                    Price (AED) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    required
                    value={editForm.price}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    className="w-full h-[40px] px-3 rounded-[12px] border border-black/15 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                    Category
                  </label>
                  <CustomSelect
                    value={editForm.categoryId}
                    onChange={(val) =>
                      setEditForm((prev) => ({
                        ...prev,
                        categoryId: val,
                      }))
                    }
                    searchable
                    searchPlaceholder="Search category..."
                    placeholder="Select category..."
                    triggerClassName="w-full h-[40px] px-3 rounded-[12px] border border-black/15 bg-white text-[13.5px] font-medium text-[#021B17] flex items-center justify-between gap-2 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0088FF]/25"
                    options={categories.map((c) => ({
                      value: c._id,
                      label: c.name,
                    }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#32433B] mb-1">
                    Servings
                  </label>
                  <input
                    type="text"
                    value={editForm.servings}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        servings: e.target.value,
                      }))
                    }
                    className="w-full h-[38px] px-2.5 rounded-[10px] border border-black/15 outline-none text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#32433B] mb-1">
                    Prep Time
                  </label>
                  <input
                    type="text"
                    value={editForm.prepTime}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        prepTime: e.target.value,
                      }))
                    }
                    className="w-full h-[38px] px-2.5 rounded-[10px] border border-black/15 outline-none text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#32433B] mb-1">
                    Spice Level
                  </label>
                  <input
                    type="text"
                    value={editForm.spiceLevel}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        spiceLevel: e.target.value,
                      }))
                    }
                    className="w-full h-[38px] px-2.5 rounded-[10px] border border-black/15 outline-none text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                  Meal Time Slots
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {MEAL_SLOTS.map((slot) => {
                    const active = editForm.timeSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() =>
                          setEditForm((prev) => ({
                            ...prev,
                            timeSlots: active
                              ? prev.timeSlots.filter((s) => s !== slot)
                              : [...prev.timeSlots, slot],
                          }))
                        }
                        className={`px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                          active
                            ? "bg-[#32433B] text-white"
                            : "bg-[#F4F6F3] text-[#606060]"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                  Image URL / Upload
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editForm.imageUrl}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        imageUrl: e.target.value,
                      }))
                    }
                    className="flex-1 h-[40px] px-3 rounded-[12px] border border-black/15 outline-none text-[13px]"
                  />
                  <label className="h-[40px] px-3 rounded-[12px] bg-[#32433B] text-white text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer shrink-0">
                    {isUploadingEditImg ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" />
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEditImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingDish(null)}
                  className="flex-1 h-[42px] rounded-full bg-[#E6E6E6] text-[#32433B] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="flex-1 h-[42px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] disabled:opacity-60 text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isSavingEdit && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Save Dish</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default function YourMenuPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F6F3]" />}>
      <MenuPageContent />
    </Suspense>
  );
}
