"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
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
import {
  adminAssetPath,
  apiFetch,
  DISH_PLACEHOLDER_DATA_URI,
  resolveImageUrl,
} from "@/lib/api";

const EMPTY_FORM = {
  name: "",
  description: "",
  imageUrl: "",
  sortOrder: 0,
  isActive: true,
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Add / Edit modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Delete / Reassign modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reassignTargetId, setReassignTargetId] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await apiFetch("/categories");
      setCategories(Array.isArray(res.categories) ? res.categories : []);
    } catch (err) {
      setError(err.message || "Failed to load categories.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const stats = useMemo(
    () => ({
      total: categories.length,
      active: categories.filter((c) => c.isActive !== false).length,
      totalDishes: categories.reduce(
        (sum, c) => sum + Number(c.dishCount || 0),
        0
      ),
    }),
    [categories]
  );

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        String(cat.name || "")
          .toLowerCase()
          .includes(q) ||
        String(cat.slug || "")
          .toLowerCase()
          .includes(q) ||
        String(cat.description || "")
          .toLowerCase()
          .includes(q)
    );
  }, [categories, searchQuery]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: categories.length + 1,
    });
    setIsFormOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setForm({
      name: cat.name || "",
      description: cat.description || "",
      imageUrl: cat.imageUrl || "",
      sortOrder: Number(cat.sortOrder ?? 0),
      isActive: cat.isActive !== false,
    });
    setIsFormOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("image", file);
    setIsUploading(true);
    setError("");
    try {
      const res = await apiFetch("/uploads/image", {
        method: "POST",
        body: fd,
      });
      if (res.url) {
        setForm((prev) => ({ ...prev, imageUrl: res.url }));
        showToast("Category image uploaded.");
      }
    } catch (err) {
      setError(err.message || "Failed to upload category image.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Category name is required.");
      return;
    }

    setIsSaving(true);
    setError("");
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      sortOrder: Number(form.sortOrder) || 0,
      isActive: Boolean(form.isActive),
    };

    try {
      if (editingCategory) {
        await apiFetch(`/categories/${editingCategory._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("Category updated.");
      } else {
        await apiFetch("/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Category created.");
      }
      setIsFormOpen(false);
      await fetchCategories();
    } catch (err) {
      setError(err.message || "Failed to save category.");
    } finally {
      setIsSaving(false);
    }
  };

  const openDeleteModal = (cat) => {
    const alternatives = categories.filter((c) => c._id !== cat._id);
    setDeleteTarget(cat);
    setReassignTargetId(alternatives[0]?._id || "");
  };

  const handleConfirmDelete = async ({ force = false } = {}) => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError("");

    const hasDishes = Number(deleteTarget.dishCount || 0) > 0;
    const query =
      hasDishes && !force && reassignTargetId
        ? `?reassignTo=${encodeURIComponent(reassignTargetId)}`
        : hasDishes && force
          ? "?force=true"
          : "";

    try {
      await apiFetch(`/categories/${deleteTarget._id}${query}`, {
        method: "DELETE",
      });
      showToast(`Category "${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
      await fetchCategories();
    } catch (err) {
      setError(err.message || "Failed to delete category.");
    } finally {
      setIsDeleting(false);
    }
  };

  const reassignOptions = useMemo(() => {
    if (!deleteTarget) return [];
    return categories
      .filter((c) => c._id !== deleteTarget._id)
      .map((c) => ({
        value: c._id,
        label: `${c.name} (${c.dishCount ?? 0} dishes)`,
      }));
  }, [categories, deleteTarget]);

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
                Menu Categories
              </h1>
              <p className="text-[13px] text-[#606060]">
                Organize menu sections, upload category photos, and control
                storefront order
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 h-[42px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] text-white text-[13.5px] font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-3 gap-2.5 md:gap-4">
          <div className="rounded-[20px] p-4 bg-white border border-black/5">
            <span className="text-[12.5px] font-medium text-[#606060]">
              Total Categories
            </span>
            <p className="text-[28px] font-semibold text-[#021B17] mt-1 leading-none">
              {stats.total}
            </p>
          </div>

          <div className="rounded-[20px] p-4 bg-white border border-black/5">
            <span className="text-[12.5px] font-medium text-[#606060]">
              Active Categories
            </span>
            <p className="text-[28px] font-semibold text-[#16A34A] mt-1 leading-none">
              {stats.active}
            </p>
          </div>

          <div className="rounded-[20px] p-4 bg-white border border-black/5">
            <span className="text-[12.5px] font-medium text-[#606060]">
              Categorized Dishes
            </span>
            <p className="text-[28px] font-semibold text-[#0088FF] mt-1 leading-none">
              {stats.totalDishes}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="w-full h-[48px] rounded-full px-4 bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-black/60 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories by name, slug, or description..."
            className="w-full bg-transparent outline-none text-[15px] text-black placeholder:text-black/60"
          />
        </div>

        {error && (
          <div className="px-4 py-3 rounded-[14px] bg-red-50 border border-red-200 text-red-700 text-[13.5px]">
            {error}
          </div>
        )}

        {/* Category Cards Grid */}
        {isLoading ? (
          <div className="py-16 bg-white rounded-[22px] flex flex-col items-center justify-center gap-2 text-[#606060]">
            <Loader2 className="w-6 h-6 text-[#0088FF] animate-spin" />
            <span className="text-[13.5px]">Loading categories...</span>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="py-14 bg-white rounded-[22px] text-center flex flex-col items-center gap-3">
            <LayoutGrid className="w-9 h-9 text-[#606060]/45" />
            <p className="text-[15px] font-medium text-[#021B17]">
              No categories found
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-5 py-2.5 rounded-full bg-[#32433B] text-white text-[13.5px] font-medium cursor-pointer"
            >
              Add First Category
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCategories.map((cat) => (
              <article
                key={cat._id}
                className="bg-white rounded-[22px] p-4 border border-black/5 shadow-xs flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-[74px] h-[74px] rounded-[16px] overflow-hidden bg-[#F2F4F2] shrink-0">
                    <img
                      src={resolveImageUrl(cat.imageUrl)}
                      alt={cat.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DISH_PLACEHOLDER_DATA_URI;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-[16.5px] font-semibold text-[#021B17] truncate">
                        {cat.name}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1] text-[11.5px] font-semibold shrink-0">
                        {cat.dishCount ?? 0} dishes
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap mt-1">
                      <span className="text-[11px] font-mono text-[#606060] bg-[#F4F6F3] px-2 py-0.5 rounded-full">
                        /{cat.slug}
                      </span>
                      <span className="text-[11px] text-[#606060] bg-[#F4F6F3] px-2 py-0.5 rounded-full">
                        Order: {cat.sortOrder ?? 0}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          cat.isActive !== false
                            ? "bg-[#DCFCE7] text-[#166534]"
                            : "bg-[#FEE2E2] text-[#991B1B]"
                        }`}
                      >
                        {cat.isActive !== false ? "Active" : "Hidden"}
                      </span>
                    </div>

                    {cat.description && (
                      <p className="text-[12.5px] text-[#606060] line-clamp-2 mt-1.5">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-black/5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(cat)}
                    className="flex-1 h-[34px] rounded-full bg-[#F4F6F3] hover:bg-[#E7ECE8] text-[#32433B] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openDeleteModal(cat)}
                    className="h-[34px] px-4 rounded-full bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Category Modal */}
      {isFormOpen && (
        <div
          onClick={() => setIsFormOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[460px] bg-white rounded-t-[26px] sm:rounded-[26px] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-[#021B17]">
                {editingCategory ? "Edit Category" : "Add New Category"}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F3] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#021B17]" />
              </button>
            </div>

            <form
              onSubmit={handleSaveCategory}
              className="p-5 overflow-y-auto space-y-4 text-[14px]"
            >
              <div>
                <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                  Category Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g., Biryani & Pulao"
                  className="w-full h-[42px] px-3.5 rounded-[12px] border border-black/15 outline-none focus:border-[#0088FF]"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Short description shown above dishes in storefront..."
                  className="w-full p-3 rounded-[12px] border border-black/15 outline-none resize-none focus:border-[#0088FF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sortOrder: Number(e.target.value),
                      }))
                    }
                    className="w-full h-[42px] px-3.5 rounded-[12px] border border-black/15 outline-none"
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isActive: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-[#34C759]"
                    />
                    <span className="text-[13.5px] font-medium text-[#021B17]">
                      Visible on Storefront
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                  Category Image
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                    }
                    placeholder="/uploads/... or /images/..."
                    className="flex-1 h-[42px] px-3.5 rounded-[12px] border border-black/15 outline-none"
                  />
                  <label className="h-[42px] px-3.5 rounded-[12px] bg-[#32433B] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                    {isUploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ImagePlus className="w-4 h-4" />
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {form.imageUrl && (
                  <div className="mt-2.5 w-24 h-24 rounded-[14px] overflow-hidden border border-black/10 bg-[#F4F6F3]">
                    <img
                      src={resolveImageUrl(form.imageUrl)}
                      alt="Category preview"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DISH_PLACEHOLDER_DATA_URI;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 h-[42px] rounded-full bg-[#E6E6E6] text-[#32433B] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="flex-1 h-[42px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] disabled:opacity-60 text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {editingCategory ? "Save Category" : "Create Category"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation & Dish Reassignment Modal */}
      {deleteTarget && (
        <div
          onClick={() => !isDeleting && setDeleteTarget(null)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] bg-white rounded-[26px] p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[17px] font-semibold text-[#021B17]">
                  Delete &ldquo;{deleteTarget.name}&rdquo;?
                </h2>
                <p className="text-[13px] text-[#606060] mt-1">
                  {Number(deleteTarget.dishCount || 0) > 0
                    ? `This category currently has ${deleteTarget.dishCount} dish(es). Choose another category below to safely reassign those dishes before deleting.`
                    : "This category has 0 dishes and can be deleted safely."}
                </p>
              </div>
            </div>

            {Number(deleteTarget.dishCount || 0) > 0 && (
              <div className="space-y-1.5">
                <label className="block text-[12.5px] font-semibold text-[#32433B]">
                  Move {deleteTarget.dishCount} dish(es) to:
                </label>
                {reassignOptions.length > 0 ? (
                  <CustomSelect
                    value={reassignTargetId}
                    onChange={(val) => setReassignTargetId(val)}
                    searchable
                    searchPlaceholder="Search target category..."
                    placeholder="Select target category..."
                    triggerClassName="w-full h-[42px] px-3.5 rounded-[12px] border border-black/15 bg-white text-[13.5px] font-medium text-[#021B17] flex items-center justify-between gap-2 cursor-pointer outline-none"
                    options={reassignOptions}
                  />
                ) : (
                  <p className="text-[12.5px] text-[#DC2626]">
                    No other category available to reassign dishes. Create
                    another category first or force delete.
                  </p>
                )}
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 h-[40px] rounded-full bg-[#E6E6E6] text-[#32433B] text-[13.5px] font-medium cursor-pointer"
              >
                Cancel
              </button>

              {Number(deleteTarget.dishCount || 0) > 0 && reassignTargetId ? (
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => handleConfirmDelete({ force: false })}
                  className="flex-1 h-[40px] rounded-full bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-[13.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Move Dishes &amp; Delete</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => handleConfirmDelete({ force: true })}
                  className="flex-1 h-[40px] rounded-full bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-[13.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Delete Category</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
