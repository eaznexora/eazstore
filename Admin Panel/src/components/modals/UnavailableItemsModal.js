"use client";

import { useState, useEffect } from "react";
import {
  AlertTriangle,
  Check,
  Loader2,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { adminAssetPath, apiFetch, resolveImageUrl } from "@/lib/api";

export default function UnavailableItemsModal({
  isOpen,
  order,
  onClose,
  onSuccess,
}) {
  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [extraNote, setExtraNote] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const items = Array.isArray(order?.items) ? order.items : [];

  useEffect(() => {
    if (isOpen && order) {
      const uniqueIds = Array.from(
        new Set(
          (order.items || [])
            .map((it) => it.menuItemId?._id || it.menuItemId)
            .filter(Boolean)
            .map(String)
        )
      );
      // Pre-select when single item so 1-click confirmation is effortless
      setSelectedItemIds(uniqueIds.length === 1 ? uniqueIds : []);
      setExtraNote("");
      setError("");
    }
  }, [isOpen, order]);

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

  if (!isOpen || !order) return null;

  const toggleItem = (menuItemId) => {
    const idStr = String(menuItemId);
    setSelectedItemIds((prev) =>
      prev.includes(idStr)
        ? prev.filter((id) => id !== idStr)
        : [...prev, idStr]
    );
    if (error) setError("");
  };

  const phoneDigits = String(order.customerPhone || "").replace(/[^0-9]/g, "");
  const selectedTitles = items
    .filter((it) => {
      const idStr = String(it.menuItemId?._id || it.menuItemId || "");
      return selectedItemIds.includes(idStr);
    })
    .map((it) => it.title);

  const uniqueSelectedTitles = Array.from(new Set(selectedTitles));

  const whatsappMessage = uniqueSelectedTitles.length
    ? `Hello ${order.customerName}, regarding your COCO N CURRY order #${order.orderNumber}, we apologize that ${uniqueSelectedTitles.join(", ")} is currently unavailable. Please let us know if you would like to substitute or cancel.`
    : `Hello ${order.customerName}, regarding your COCO N CURRY order #${order.orderNumber}, one or more items are currently unavailable.`;

  const whatsappHref = phoneDigits
    ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(whatsappMessage)}`
    : null;

  const handleConfirm = async () => {
    if (selectedItemIds.length === 0) {
      setError("Please select at least one unavailable item.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await Promise.all(
        selectedItemIds.map((menuItemId) =>
          apiFetch(`/menu/${menuItemId}/availability`, {
            method: "PATCH",
            body: JSON.stringify({ isAvailable: false }),
          })
        )
      );

      const baseIssueNote = `Unavailable: ${uniqueSelectedTitles.join(", ")}`;
      const fullIssueNote = extraNote.trim()
        ? `${baseIssueNote} — ${extraNote.trim()}`
        : baseIssueNote;

      await apiFetch(`/orders/${order._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "cancelled",
          issueReported: true,
          issueNote: fullIssueNote,
        }),
      });

      await onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err.message || "Failed to update items and flag order.");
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
        aria-labelledby="unavailable-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] bg-white rounded-[28px] p-5 shadow-[0_16px_48px_rgba(0,0,0,0.22)] flex flex-col gap-4 max-h-[90vh] overflow-y-auto no-scrollbar"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#FF383C]/12 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-[#FF383C]" />
            </div>
            <div>
              <h2
                id="unavailable-modal-title"
                className="text-[17px] font-semibold text-[#021B17]"
              >
                Mark Items Unavailable
              </h2>
              <p className="text-[12.5px] text-[#606060]">
                Order Id - {order.orderNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            disabled={isSubmitting}
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F2F2F2] hover:bg-[#E5E5E5] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 text-[#1A1A1A]" />
          </button>
        </div>

        {/* Customer Contact Card + Quick WhatsApp */}
        <div className="rounded-[18px] bg-[#F6F7F4] p-3 flex items-center justify-between gap-3">
          <div className="min-w-0 flex flex-col gap-0.5">
            <span className="text-[14px] font-semibold text-[#021B17] truncate">
              {order.customerName}
            </span>
            <span className="text-[12.5px] text-[#606060] flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              {order.customerPhone}
            </span>
          </div>

          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-[34px] px-3 rounded-full bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#128C7E] text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Notify WhatsApp</span>
            </a>
          )}
        </div>

        {/* Items Selection List */}
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3E3E3E]">
            Select unavailable item(s) to take offline:
          </span>

          <div className="flex flex-col gap-2">
            {items.map((item, idx) => {
              const menuItemId = String(
                item.menuItemId?._id || item.menuItemId || ""
              );
              const isChecked = selectedItemIds.includes(menuItemId);

              return (
                <button
                  key={`${menuItemId}-${idx}`}
                  type="button"
                  onClick={() => menuItemId && toggleItem(menuItemId)}
                  className={`w-full p-2.5 rounded-[16px] border text-left flex items-center gap-3 cursor-pointer transition-colors ${
                    isChecked
                      ? "border-[#FF383C]/50 bg-[#FF383C]/6"
                      : "border-[#E5E7EB] bg-white hover:bg-[#FAFAFA]"
                  }`}
                >
                  <img
                    src={resolveImageUrl(item.menuItemId?.imageUrl)}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.src = adminAssetPath("/images/test dish.png");
                    }}
                    className="w-11 h-11 rounded-[10px] object-cover shrink-0 bg-[#F2F2F2]"
                  />

                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-medium text-[#021B17] truncate">
                      {item.title}
                    </p>
                    <p className="text-[12px] text-[#606060]">
                      Qty: x{item.quantity} · {item.itemTotal} AED
                    </p>
                  </div>

                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isChecked
                        ? "bg-[#FF383C] text-white"
                        : "border border-[#D1D5DB] bg-white"
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Quick Note */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="unavailable-note"
            className="text-[12.5px] font-medium text-[#606060]"
          >
            Optional Quick Note
          </label>
          <input
            id="unavailable-note"
            type="text"
            value={extraNote}
            onChange={(e) => setExtraNote(e.target.value)}
            placeholder="e.g., Out of stock until tomorrow"
            className="h-[40px] px-3 rounded-[14px] bg-[#F4F6F3] border border-[#E5E7EB] focus:border-[#0088FF] focus:bg-white text-[13.5px] text-black outline-none"
          />
        </div>

        {error && (
          <p className="text-[12.5px] font-medium text-[#D92D20] bg-[#FF383C]/10 px-3 py-2 rounded-[12px]">
            {error}
          </p>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleConfirm}
            className="w-full h-[42px] rounded-full bg-[#FF383C] hover:bg-[#E02E32] disabled:opacity-60 text-white text-[14px] font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating...</span>
              </>
            ) : (
              <span>Mark Selected Unavailable &amp; Flag Order</span>
            )}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="w-full h-[38px] rounded-full bg-[#F2F2F2] hover:bg-[#E5E5E5] text-[#1A1A1A] text-[14px] font-medium cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
