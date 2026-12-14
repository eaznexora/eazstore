"use client";

import { useState, useEffect, useRef } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { apiFetch, resolveImageUrl } from "@/lib/api";

export default function AddCategoryModal({ isOpen, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setName("");
      setDescription("");
      setImageUrl("");
      setError("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await apiFetch("/uploads/image", {
        method: "POST",
        body: formData,
      });
      setImageUrl(res.url || "");
    } catch (err) {
      setError(err.message || "Failed to upload category image.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      const data = await apiFetch("/categories", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          imageUrl: imageUrl.trim(),
        }),
      });
      await onCreated?.(data.category);
      onClose?.();
    } catch (err) {
      setError(err.message || "Failed to create category.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={() => !isSubmitting && onClose?.()}
      className="fixed inset-0 z-[1050] bg-black/30 backdrop-blur-[8px] flex items-center justify-center p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-category-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[400px] bg-white rounded-[28px] p-5 shadow-[0_16px_48px_rgba(0,0,0,0.2)] flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2
            id="add-category-title"
            className="text-[18px] font-semibold text-[#021B17]"
          >
            Add a Category
          </h2>
          <button
            type="button"
            aria-label="Close modal"
            disabled={isSubmitting}
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F2F2F2] hover:bg-[#E5E5E5] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 text-[#1A1A1A]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="cat-name"
              className="text-[13px] font-medium text-[#606060]"
            >
              Category Name
            </label>
            <input
              id="cat-name"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g., Charcoal Grills"
              className="h-[42px] px-3.5 rounded-[14px] bg-[#F4F6F3] border border-[#E5E7EB] focus:border-[#0088FF] focus:bg-white text-[14.5px] text-black outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="cat-desc"
              className="text-[13px] font-medium text-[#606060]"
            >
              Description
            </label>
            <textarea
              id="cat-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description shown on the menu..."
              className="p-3 rounded-[14px] bg-[#F4F6F3] border border-[#E5E7EB] focus:border-[#0088FF] focus:bg-white text-[14px] text-black outline-none resize-none"
            />
          </div>

          {/* Optional Image Upload */}
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            {imageUrl ? (
              <img
                src={resolveImageUrl(imageUrl)}
                alt="Category preview"
                className="w-12 h-12 rounded-[12px] object-cover border border-[#E5E7EB]"
              />
            ) : (
              <div className="w-12 h-12 rounded-[12px] bg-[#F4F6F3] border border-dashed border-[#D1D5DB] flex items-center justify-center">
                <ImagePlus className="w-5 h-5 text-[#9CA3AF]" />
              </div>
            )}
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="h-[36px] px-3.5 rounded-full bg-[#F2F2F2] hover:bg-[#E5E5E5] text-[13px] font-medium text-[#1A1A1A] flex items-center gap-1.5 cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <span>{imageUrl ? "Change Image" : "Upload Thumbnail"}</span>
              )}
            </button>
          </div>

          {error && (
            <p className="text-[12.5px] font-medium text-[#D92D20] bg-[#FF383C]/10 px-3 py-2 rounded-[12px]">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="flex-1 h-[40px] rounded-full bg-[#F2F2F2] hover:bg-[#E5E5E5] text-[#1A1A1A] text-[14px] font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="flex-1 h-[40px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] disabled:opacity-60 text-white text-[14px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <span>Create Category</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
