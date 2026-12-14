"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, ReceiptText, Trash2 } from "lucide-react";
import { apiFetch, DISH_PLACEHOLDER_DATA_URI, resolveImageUrl } from "@/lib/api";

function formatRelativeTime(isoDate) {
  if (!isoDate) return "Just now";
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return "Just now";
  const diffMins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMins < 1) return "Just now";
  if (diffMins === 1) return "1 Min ago";
  if (diffMins < 60) return `${diffMins} Mins ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours === 1) return "1 Hr ago";
  if (diffHours < 24) return `${diffHours} Hrs ago`;
  const diffDays = Math.floor(diffHours / 24);
  return diffDays === 1 ? "1 Day ago" : `${diffDays} Days ago`;
}

function getStatusBannerConfig(status) {
  switch (status) {
    case "overdue":
      return {
        label: "Overdue",
        classes: "bg-[#FF383C]/15 text-[#D92D20]",
      };
    case "accepted":
      return {
        label: "Accepted",
        classes: "bg-[#9DE69B]/65 text-[#021B17]",
      };
    case "completed":
      return {
        label: "Completed",
        classes: "bg-[#34C759]/25 text-[#0F5132]",
      };
    case "cancelled":
      return {
        label: "Cancelled",
        classes: "bg-[#E5E7EB] text-[#4B5563]",
      };
    case "pending":
    default:
      return {
        label: "Pending",
        classes: "bg-[#D7EBFF] text-[rgba(0,0,0,0.91)]",
      };
  }
}

function formatAddonsText(selectedAddons) {
  if (!Array.isArray(selectedAddons) || selectedAddons.length === 0) {
    return "Addons: None";
  }
  return `Addons: ${selectedAddons.map((a) => a.title).join(", ")}`;
}

function formatWhatsAppUrl(order) {
  let digits = String(order?.customerPhone || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length >= 9) {
    digits = `971${digits.slice(1)}`;
  }
  const customerName = order?.customerName?.trim() || "Customer";
  const deliveryAddress = order?.deliveryAddress?.trim() || "your address";
  const message = `Hello ${customerName}, your order #${order?.orderNumber} from COCO N CURRY (Total: ${order?.finalTotal} AED) is ready and out for delivery to ${deliveryAddress}. Thank you for ordering with us!`;
  if (!digits) return "";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export default function OrderCard({
  order,
  hideOnDesktop = false,
  onAccept,
  onComplete,
  onUnavailable,
  onViewBill,
  onDelete,
  isUpdating = false,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  if (!order) return null;

  const items = Array.isArray(order.items) ? order.items : [];
  const isSingleItem = items.length <= 1;
  const firstItem = items[0] || {
    title: "Order Item",
    quantity: 1,
    itemTotal: order.finalTotal || 0,
    selectedAddons: [],
  };

  const statusConfig = getStatusBannerConfig(order.status);
  const relativeTime = formatRelativeTime(order.createdAt);
  const noteText = order.note && order.note.trim() ? order.note.trim() : "None";
  const isPendingOrOverdue =
    order.status === "pending" || order.status === "overdue";
  const isAccepted = order.status === "accepted";
  const isCompleted = order.status === "completed";
  const whatsappUrl = isCompleted ? formatWhatsAppUrl(order) : "";

  const handleConfirmDelete = async () => {
    if (!order._id || isDeleting) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await apiFetch(`/orders/${order._id}`, {
        method: "DELETE",
      });
      setConfirmDelete(false);
      onDelete?.(order._id);
    } catch (err) {
      setDeleteError(err?.message || "Failed to delete order.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article
      style={{ boxShadow: "inset 0px 1px 2px #FFFFFF" }}
      className={`box-border w-full h-auto p-[8px] gap-[8px] flex-col items-start bg-white rounded-[18px] ${
        hideOnDesktop ? "flex md:hidden" : "flex"
      }`}
    >
      {/* Row 1: Status Header Pill */}
      <div
        className={`w-full min-h-[26px] px-[12px] py-[4px] rounded-[33px] flex items-center justify-between gap-2 shrink-0 ${statusConfig.classes}`}
      >
        <span className="font-medium text-[13.5px] leading-[18px] truncate">
          {statusConfig.label}
        </span>
        <span className="font-medium text-[13.5px] leading-[18px] whitespace-nowrap">
          Order Id - {order.orderNumber}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="font-medium text-[12px] leading-[18px] whitespace-nowrap">
            {relativeTime}
          </span>
          {onDelete && (
            <button
              type="button"
              onClick={() => {
                setDeleteError("");
                setConfirmDelete((prev) => !prev);
              }}
              aria-label={`Delete Order ${order.orderNumber}`}
              title="Delete Order"
              className="w-[22px] h-[22px] rounded-full bg-white/75 hover:bg-white text-[#DC2626] flex items-center justify-center cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Inline Delete Confirmation Prompt */}
      {confirmDelete && (
        <div className="w-full px-3 py-2 rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-semibold text-[#991B1B]">
              Delete Order #{order.orderNumber}?
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 h-[26px] rounded-full bg-white border border-black/10 text-[#32433B] text-[11.5px] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-3 h-[26px] rounded-full bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                {isDeleting && <Loader2 className="w-3 h-3 animate-spin" />}
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
          {deleteError && (
            <p className="text-[11.5px] text-[#DC2626]">{deleteError}</p>
          )}
        </div>
      )}

      {/* Body: Single-Item vs Multi-Item Layout */}
      {isSingleItem ? (
        <div className="w-full flex flex-row items-start gap-[10px]">
          {/* Left Thumbnail Image */}
          <div className="w-[68px] h-[67px] rounded-[12px] overflow-hidden bg-[#F2F4F2] shrink-0">
            <img
              src={resolveImageUrl(firstItem.menuItemId?.imageUrl)}
              alt={firstItem.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = DISH_PLACEHOLDER_DATA_URI;
              }}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Middle Details & Right Meta Wrapper */}
          <div className="flex-1 min-w-0 flex flex-row justify-between items-stretch gap-2">
            <div className="flex-1 min-w-0 flex flex-col items-start gap-[4px]">
              <h3 className="w-full font-medium text-[17px] leading-[21px] text-[#021B17] truncate">
                {firstItem.title}
              </h3>

              <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

              <p className="w-full italic font-normal text-[13.5px] leading-[17px] text-black/75 line-clamp-2">
                {formatAddonsText(firstItem.selectedAddons)}
              </p>

              <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

              <p className="w-full italic font-normal text-[13.5px] leading-[17px] text-black/75 truncate">
                Note: {noteText}
              </p>
            </div>

            <div className="w-[74px] flex flex-col justify-between items-end shrink-0">
              <div className="w-[64px] h-[26px] py-[2px] bg-[rgba(52,199,89,0.29)] rounded-[30px] flex justify-center items-center">
                <span className="font-medium text-[16px] leading-[20px] text-[#021B17]">
                  x{firstItem.quantity}
                </span>
              </div>

              <div className="flex items-baseline justify-end gap-[3px] text-[#021B17] whitespace-nowrap">
                <span className="font-semibold text-[20px] leading-[24px]">
                  {order.finalTotal}
                </span>
                <span className="font-medium text-[12px] leading-[15px]">
                  AED
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full flex flex-col gap-[6px]">
          {/* Stacked Item Rows */}
          <div className="w-full divide-y-[0.5px] divide-[#E6E6E6]">
            {items.map((item, idx) => (
              <div
                key={`${order._id}-item-${idx}`}
                className="py-[6px] first:pt-0 last:pb-0 flex items-center gap-[10px]"
              >
                <div className="w-[48px] h-[48px] rounded-[10px] overflow-hidden bg-[#F2F4F2] shrink-0">
                  <img
                    src={resolveImageUrl(item.menuItemId?.imageUrl)}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DISH_PLACEHOLDER_DATA_URI;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                  <h3 className="font-medium text-[15px] leading-[19px] text-[#021B17] truncate">
                    {item.title}
                  </h3>
                  {Array.isArray(item.selectedAddons) &&
                    item.selectedAddons.length > 0 && (
                      <p className="italic text-[12.5px] leading-[16px] text-black/70 truncate">
                        {formatAddonsText(item.selectedAddons)}
                      </p>
                    )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2.5 h-[24px] bg-[rgba(52,199,89,0.29)] rounded-full flex items-center justify-center font-medium text-[13.5px] text-[#021B17]">
                    x{item.quantity}
                  </span>
                  <span className="font-semibold text-[15px] text-[#021B17] whitespace-nowrap min-w-[54px] text-right">
                    {item.itemTotal}{" "}
                    <span className="text-[11px] font-medium">AED</span>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

          {/* Order Note & Total Summary */}
          <div className="w-full flex items-center justify-between gap-2 px-0.5">
            <p className="italic font-normal text-[13.5px] leading-[18px] text-black/75 truncate">
              Note: {noteText}
            </p>
            <div className="flex items-baseline gap-1 shrink-0 text-[#021B17]">
              <span className="text-[12.5px] font-medium text-black/65">
                Total:
              </span>
              <span className="font-semibold text-[18px] leading-[22px]">
                {order.finalTotal}
              </span>
              <span className="font-medium text-[12px]">AED</span>
            </div>
          </div>
        </div>
      )}

      {/* Divider */}
      <div className="w-full h-0 border-b-[0.5px] border-[#E6E6E6]" />

      {/* Customer & Address Row */}
      <div className="w-full flex items-center justify-between gap-2 px-0.5">
        <p className="flex-1 min-w-0 font-normal text-[14px] leading-[18px] text-black/80 truncate">
          {order.deliveryAddress}
        </p>
        {order.customerName && (
          <span className="text-[12px] font-medium text-[#606060] whitespace-nowrap shrink-0">
            {order.customerName}
          </span>
        )}
      </div>

      {/* Issue / Reported Flag Note if any */}
      {order.issueReported && order.issueNote && (
        <div className="w-full px-2.5 py-1.5 rounded-[10px] bg-[#FF383C]/10 text-[#D92D20] text-[12px] font-medium">
          {order.issueNote}
        </div>
      )}

      {/* Action Buttons */}
      {isPendingOrOverdue && (
        <div className="w-full flex flex-col gap-[7px] shrink-0">
          <div className="flex w-full h-[34px] gap-[9px] items-center">
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onAccept?.(order)}
              className="flex-1 h-[34px] bg-[#0088FF] hover:bg-[#0077E6] disabled:opacity-60 rounded-[20px] text-[14px] font-medium text-white flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-[background-color,transform] duration-[150ms] ease-out"
            >
              {isUpdating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Accept"
              )}
            </button>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onUnavailable?.(order)}
              className="flex-1 h-[34px] bg-[#E6E6E6] hover:bg-[#DCDCDC] disabled:opacity-60 rounded-[20px] text-[14px] font-medium text-[#FF383C] cursor-pointer active:scale-[0.98] transition-[background-color,transform] duration-[150ms] ease-out"
            >
              Unavailable?
            </button>
          </div>
          <button
            type="button"
            onClick={() => onViewBill?.(order)}
            className="w-full h-[32px] bg-[#F4F6F3] hover:bg-[#E7ECE8] rounded-[20px] text-[13px] font-medium text-[#32433B] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <ReceiptText className="w-3.5 h-3.5" />
            <span>View / Download Bill</span>
          </button>
        </div>
      )}

      {isAccepted && (
        <div className="w-full flex flex-col gap-[7px] shrink-0">
          <div className="flex w-full h-[34px] gap-[9px] items-center">
            <span className="h-[34px] px-3.5 rounded-[20px] bg-[#34C759]/15 text-[#15803D] text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0">
              <CheckCircle2 className="w-4 h-4" />
              Accepted
            </span>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onComplete?.(order)}
              className="flex-1 h-[34px] bg-[#34C759] hover:bg-[#2DB84E] disabled:opacity-60 rounded-[20px] text-[14px] font-medium text-white flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-[background-color,transform] duration-[150ms] ease-out"
            >
              {isUpdating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Mark Completed"
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={() => onViewBill?.(order)}
            className="w-full h-[32px] bg-[#F4F6F3] hover:bg-[#E7ECE8] rounded-[20px] text-[13px] font-medium text-[#32433B] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <ReceiptText className="w-3.5 h-3.5" />
            <span>View / Download Bill</span>
          </button>
        </div>
      )}

      {isCompleted && (
        <div className="flex w-full gap-[8px] items-center shrink-0">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-[34px] px-2.5 bg-[#25D366] hover:bg-[#1FB857] rounded-[20px] text-[13px] font-medium text-white flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-[0.98] transition-[background-color,transform] duration-[150ms] ease-out"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="shrink-0"
              >
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.01c-.25.7-1.43 1.34-1.99 1.42-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5.01-4.38-5.16-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .4 0 .58.01.18.01.43-.07.68.52.25.6.85 2.08.93 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.79 1.3 1.7 2.11 1.17 1.04 2.16 1.36 2.46 1.51.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.83 2.07.98.3.15.5.23.58.35.08.13.08.73-.17 1.43z" />
              </svg>
              <span>WhatsApp Customer</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="flex-1 h-[34px] px-2.5 bg-[#E6E6E6] rounded-[20px] text-[13px] font-medium text-[#6B7280] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-not-allowed"
            >
              <span>No Phone</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onViewBill?.(order)}
            className="flex-1 h-[34px] px-2.5 bg-[#F4F6F3] hover:bg-[#E7ECE8] rounded-[20px] text-[13px] font-medium text-[#32433B] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <ReceiptText className="w-3.5 h-3.5 shrink-0" />
            <span>View / Download Bill</span>
          </button>
        </div>
      )}

      {!isPendingOrOverdue && !isAccepted && !isCompleted && (
        <div className="w-full shrink-0">
          <button
            type="button"
            onClick={() => onViewBill?.(order)}
            className="w-full h-[32px] bg-[#F4F6F3] hover:bg-[#E7ECE8] rounded-[20px] text-[13px] font-medium text-[#32433B] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <ReceiptText className="w-3.5 h-3.5" />
            <span>View / Download Bill</span>
          </button>
        </div>
      )}
    </article>
  );
}
