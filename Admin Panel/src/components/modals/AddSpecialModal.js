"use client";

import { useState, useEffect } from "react";
import { Loader2, Search, Sparkles, X } from "lucide-react";
import { adminAssetPath, apiFetch, resolveImageUrl } from "@/lib/api";

export default function AddSpecialModal({ isOpen, onClose, onUpdated }) {
  const [dishes, setDishes] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setIsLoading(true);
    setError("");
    apiFetch("/menu")
      .then((data) => {
        if (active) {
          setDishes(data.items || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Failed to load menu items.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleToggleSpecial = async (dish) => {
    const nextValue = !dish.isTodaysSpecial;
    setTogglingId(dish._id);
    setError("");

    setDishes((prev) =>
      prev.map((d) =>
        d._id === dish._id ? { ...d, isTodaysSpecial: nextValue } : d
      )
    );

    try {
      await apiFetch(`/menu/${dish._id}`, {
        method: "PUT",
        body: JSON.stringify({ isTodaysSpecial: nextValue }),
      });
      onUpdated?.();
    } catch (err) {
      setDishes((prev) =>
        prev.map((d) =>
          d._id === dish._id ? { ...d, isTodaysSpecial: !nextValue } : d
        )
      );
      setError(err.message || "Failed to update special status.");
    } finally {
      setTogglingId(null);
    }
  };

  const q = search.trim().toLowerCase();
  const filteredDishes = dishes.filter(
    (d) =>
      !q ||
      d.title?.toLowerCase().includes(q) ||
      d.categoryId?.name?.toLowerCase().includes(q)
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[1050] bg-black/30 backdrop-blur-[8px] flex items-center justify-center p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-special-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] max-h-[85vh] bg-white rounded-[28px] p-5 shadow-[0_16px_48px_rgba(0,0,0,0.2)] flex flex-col gap-3.5"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#F7EB90]/60 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#8C6E15]" />
            </div>
            <div>
              <h2
                id="add-special-title"
                className="text-[17px] font-semibold text-[#021B17]"
              >
                Today&rsquo;s Specials
              </h2>
              <p className="text-[12px] text-[#606060]">
                Toggle dishes featured as Today&rsquo;s Special
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F2F2F2] hover:bg-[#E5E5E5] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 text-[#1A1A1A]" />
          </button>
        </div>

        {/* Search */}
        <div className="h-[40px] px-3 rounded-full bg-[#F4F6F3] border border-[#E5E7EB] flex items-center gap-2">
          <Search className="w-4 h-4 text-[#727272] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes or categories..."
            className="w-full bg-transparent text-[13.5px] text-black outline-none"
          />
        </div>

        {error && (
          <p className="text-[12.5px] font-medium text-[#D92D20] bg-[#FF383C]/10 px-3 py-2 rounded-[12px]">
            {error}
          </p>
        )}

        {/* Dish List */}
        <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-[#F0F0F0] pr-0.5">
          {isLoading ? (
            <div className="py-10 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-[#0088FF] animate-spin" />
            </div>
          ) : filteredDishes.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[#606060]">
              No matching dishes found.
            </div>
          ) : (
            filteredDishes.map((dish) => {
              const isSpecial = Boolean(dish.isTodaysSpecial);
              const isBusy = togglingId === dish._id;
              return (
                <div
                  key={dish._id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={resolveImageUrl(dish.imageUrl)}
                      alt={dish.title}
                      onError={(e) => {
                        e.currentTarget.src = adminAssetPath("/images/test dish.png");
                      }}
                      className="w-10 h-10 rounded-[10px] object-cover shrink-0 bg-[#F2F2F2]"
                    />
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#021B17] truncate">
                        {dish.title}
                      </p>
                      <p className="text-[11.5px] text-[#606060] truncate">
                        {dish.categoryId?.name || "Menu"} · {dish.price} AED
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isSpecial}
                    disabled={isBusy}
                    onClick={() => handleToggleSpecial(dish)}
                    className={`relative w-[48px] h-[26px] rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center ${
                      isSpecial ? "bg-[#34C759]" : "bg-[#D1D1D6]"
                    }`}
                  >
                    <span
                      className={`w-[22px] h-[22px] rounded-full bg-white shadow-xs transition-transform duration-200 ${
                        isSpecial ? "translate-x-[22px]" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-[38px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] text-white text-[14px] font-semibold cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}
