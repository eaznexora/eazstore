"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOrder } from "@/context/OrderContext";
import { useProfile } from "@/context/ProfileContext";
import { useStoreData } from "@/context/StoreDataContext";
import { resolveStoreImage, storeFetch } from "@/lib/api";
import { assetPath } from "@/utils/assetPath";
import { FloatingBottomNav } from "@/components/ui/FloatingBottomNav";
import DeliveryDetailsModal from "@/components/home/DeliveryDetailsModal";
import PosReceiptModal, {
  PosReceiptOrder,
} from "@/components/orders/PosReceiptModal";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from "lucide-react";

interface OrderHistoryAddon {
  title: string;
  price: number;
}

interface OrderHistoryMenuItemRef {
  _id?: string;
  imageUrl?: string;
  slug?: string;
}

interface OrderHistoryItem {
  menuItemId?: string | OrderHistoryMenuItemRef;
  title: string;
  unitPrice: number;
  quantity: number;
  selectedAddons?: OrderHistoryAddon[];
  itemTotal: number;
}

interface OrderHistoryRecord {
  _id: string;
  orderNumber: number;
  customerName?: string;
  customerPhone?: string;
  status: "pending" | "accepted" | "overdue" | "completed" | "cancelled";
  issueReported?: boolean;
  issueNote?: string;
  items: OrderHistoryItem[];
  subtotal: number;
  discount: number;
  finalTotal: number;
  deliveryAddress?: string;
  note?: string;
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
}

function formatOrderDate(iso?: string): string {
  if (!iso) return "";
  try {
    const date = new Date(iso);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function getStatusBadgeConfig(status: OrderHistoryRecord["status"]) {
  switch (status) {
    case "accepted":
      return {
        label: "Accepted",
        className: "bg-[#E0F5F1] text-[#016766] border border-[#1BB29E]/30",
        Icon: CheckCircle2,
      };
    case "completed":
      return {
        label: "Completed",
        className: "bg-[#DCFCE7] text-[#166534] border border-[#22C55E]/30",
        Icon: CheckCircle2,
      };
    case "overdue":
      return {
        label: "Delayed",
        className: "bg-[#FFEDD5] text-[#C2410C] border border-[#FB923C]/40",
        Icon: Clock,
      };
    case "cancelled":
      return {
        label: "Cancelled",
        className: "bg-[#FEE2E2] text-[#B91C1C] border border-[#EF4444]/30",
        Icon: XCircle,
      };
    case "pending":
    default:
      return {
        label: "Pending",
        className: "bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/30",
        Icon: Clock,
      };
  }
}

export default function OrderSummaryPage() {
  const router = useRouter();
  const { storeSettings, getDishBySlugOrId, getBannerImage } = useStoreData();
  const ordersTopBannerUrl = getBannerImage(
    "orders_top_banner",
    "/images/menu-bg.png"
  );
  const { profile } = useProfile();
  const {
    items,
    placedOrderNumbers,
    addItem,
    updateQuantity,
    subtotal,
    discount,
    finalTotal,
    totalItemsCount,
  } = useOrder();

  const minOrderAed = storeSettings.discountRules?.minOrderAed ?? 20;
  const isStoreClosed = storeSettings.isOpen === false;

  const [isDeliveryOpen, setIsDeliveryOpen] = useState<boolean>(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isNavVisible, setIsNavVisible] = useState<boolean>(true);

  // Order history & bill receipt state
  const [pastOrders, setPastOrders] = useState<OrderHistoryRecord[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(false);
  const [isRefreshingHistory, setIsRefreshingHistory] = useState<boolean>(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [lookupPhoneInput, setLookupPhoneInput] = useState<string>("");
  const [activeLookupPhone, setActiveLookupPhone] = useState<string>("");
  const [selectedBillOrder, setSelectedBillOrder] =
    useState<OrderHistoryRecord | null>(null);

  useEffect(() => {
    const handleNavVisibility = (e: Event) => {
      const customEvent = e as CustomEvent<{ visible: boolean }>;
      if (customEvent.detail !== undefined) {
        setIsNavVisible(customEvent.detail.visible);
      }
    };

    window.addEventListener("qissa-nav-visibility", handleNavVisibility);
    return () =>
      window.removeEventListener("qissa-nav-visibility", handleNavVisibility);
  }, []);

  const effectivePhone = (profile.phone || activeLookupPhone || "").trim();

  const fetchOrderHistory = useCallback(
    async (opts?: { manual?: boolean; overridePhone?: string }) => {
      const targetPhone = (
        opts?.overridePhone !== undefined ? opts.overridePhone : effectivePhone
      ).trim();

      if (!targetPhone && placedOrderNumbers.length === 0) {
        setPastOrders([]);
        return;
      }

      if (opts?.manual) {
        setIsRefreshingHistory(true);
      } else {
        setIsHistoryLoading((prev) => (pastOrders.length === 0 ? true : prev));
      }

      try {
        const params = new URLSearchParams();
        if (targetPhone) {
          params.set("phone", targetPhone);
        }
        if (placedOrderNumbers.length > 0) {
          params.set("orderNumbers", placedOrderNumbers.join(","));
        }

        const res = await storeFetch<{ orders: OrderHistoryRecord[] }>(
          `/orders/history?${params.toString()}`
        );

        const nextOrders = Array.isArray(res.orders) ? res.orders : [];
        setPastOrders(nextOrders);
        setHistoryError(null);

        setSelectedBillOrder((current) => {
          if (!current) return null;
          const updated = nextOrders.find((o) => o._id === current._id);
          return updated || current;
        });
      } catch (err) {
        setHistoryError(
          err instanceof Error
            ? err.message
            : "Could not refresh order history."
        );
      } finally {
        setIsHistoryLoading(false);
        setIsRefreshingHistory(false);
      }
    },
    [effectivePhone, placedOrderNumbers, pastOrders.length]
  );

  // Initial fetch & 10-second live sync while on /orders
  useEffect(() => {
    fetchOrderHistory();
    const interval = setInterval(() => {
      fetchOrderHistory();
    }, 10000);
    return () => clearInterval(interval);
  }, [fetchOrderHistory]);

  const handlePhoneLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = lookupPhoneInput.trim();
    if (!trimmed) return;
    setActiveLookupPhone(trimmed);
    fetchOrderHistory({ manual: true, overridePhone: trimmed });
  };

  const handleReorderItems = (order: OrderHistoryRecord) => {
    if (!order.items || order.items.length === 0) return;

    order.items.forEach((item) => {
      const refObj =
        typeof item.menuItemId === "object" && item.menuItemId !== null
          ? item.menuItemId
          : null;
      const dishKey =
        refObj?.slug ||
        refObj?._id ||
        (typeof item.menuItemId === "string" ? item.menuItemId : "") ||
        item.title.toLowerCase().replace(/\s+/g, "-");
      const matchedDish = getDishBySlugOrId(dishKey);

      addItem(
        {
          id: matchedDish?.slug || dishKey,
          dishId: matchedDish?.slug || dishKey,
          title: item.title,
          price: item.unitPrice,
          serves: matchedDish?.servings || "1 Serving",
          image:
            refObj?.imageUrl ||
            matchedDish?.imageUrl ||
            "/images/chicken-biryani.jpg",
          quantity: item.quantity > 0 ? item.quantity : 1,
          selectedAddons: (item.selectedAddons || []).map((addon, idx) => ({
            id: `${addon.title.toLowerCase().replace(/\s+/g, "-")}-${idx}`,
            name: addon.title,
            price: addon.price,
          })),
        },
        { silent: true }
      );
    });

    setSelectedBillOrder(null);
    setToastMessage(`Added ${order.items.length} item(s) to your active order`);
    setTimeout(() => setToastMessage(null), 2600);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleProceedToOrder = () => {
    if (isStoreClosed) {
      setWarningMessage("Store is currently closed. Ordering is paused.");
      setTimeout(() => setWarningMessage(null), 3000);
      return;
    }

    if (items.length === 0) {
      setWarningMessage(
        "Your order list is empty. Add items from the menu first!"
      );
      setTimeout(() => setWarningMessage(null), 3000);
      return;
    }

    if (finalTotal < minOrderAed) {
      setWarningMessage(
        `Minimum order for delivery is ${minOrderAed} AED. Please add more items!`
      );
      setTimeout(() => setWarningMessage(null), 3000);
      return;
    }

    setIsDeliveryOpen(true);
  };

  const orderBatchSummary = {
    id: "order-summary-batch",
    title:
      items.length > 0
        ? items.map((it) => `${it.quantity}x ${it.title}`).join(", ")
        : "Order Summary",
    desc: `Order of ${totalItemsCount} items (Subtotal: ${subtotal} AED, Discount: ${discount} AED, Total: ${finalTotal} AED)`,
    price: `${finalTotal} AED`,
    serves: `${totalItemsCount} items`,
    image: items[0]?.image
      ? assetPath(items[0].image)
      : assetPath("/images/iftar-kit.png"),
  };

  return (
    <div
      className={`w-full sm:max-w-[430px] sm:mx-auto min-h-screen bg-[#F4F6F3] relative ${
        items.length > 0 ? "pb-[175px]" : "pb-[115px]"
      } select-none flex flex-col overflow-x-clip`}
    >
      {/* Warning Toast */}
      {warningMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#8E2800] text-white text-xs font-medium shadow-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{warningMessage}</span>
        </div>
      )}

      {/* Confirmation Toast */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#32433B] text-white text-xs font-medium shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#71E1CC] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. TOP EMERALD HEADER (128px) + GOLD BAR (5px)            */}
      {/* ========================================================= */}
      <header
        className="w-full h-[128px] relative z-20 overflow-hidden flex flex-col justify-between shrink-0"
        style={{
          backgroundColor: "#32433B",
          backgroundImage: `url('${ordersTopBannerUrl}')`,
          backgroundSize: "cover",
          backgroundPosition: "center right",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="pt-[15px] px-[16px] w-full flex justify-between items-center">
          <Link
            href="/"
            className="w-[151px] h-[54px] block transition-transform active:scale-95"
            aria-label="COCO N CURRY Home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/coco-n-curry/images/logo-text.png"
              alt="COCO N CURRY"
              className="w-[151px] h-[54px] object-contain"
            />
          </Link>
        </div>

        <div className="px-[16px] pb-[14px]">
          <h1 className="text-[26px] font-medium leading-[31px] text-[#FFFFFF] drop-shadow-sm">
            Order Summary
          </h1>
        </div>
      </header>

      {/* Gold Divider Bar */}
      <div className="w-full h-[5px] bg-[#A06D2A] relative z-20 shrink-0" />

      {/* ========================================================= */}
      {/* 3. ACTIVE CART / ORDER SUMMARY                            */}
      {/* ========================================================= */}
      <main className="relative z-10 w-full px-[16px] pt-[15px] flex flex-col items-center gap-[15px]">
        {items.length === 0 ? (
          <div
            className="w-full max-w-[399px] p-7 rounded-[25px] flex flex-col items-center justify-center text-center gap-3 mt-2"
            style={{
              background:
                "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 29.33%, rgba(255, 255, 255, 0.72) 100%)",
              border: "0.5px solid rgba(255, 255, 255, 0.2)",
              boxShadow:
                "0px 5px 5px rgba(0, 0, 0, 0.12), inset 0px 1px 2px #FFFFFF",
              backdropFilter: "blur(9.35px)",
              WebkitBackdropFilter: "blur(9.35px)",
            }}
          >
            <div className="w-14 h-14 rounded-full bg-[#1BB29E]/10 flex items-center justify-center text-[#016766]">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="text-[18px] font-medium text-[#021B17]">
              Your active order is empty
            </h2>
            <p className="text-[14px] text-[#021B17]/70 max-w-[260px]">
              Browse our fresh menu and add dishes to review your order summary
              and place a delivery request.
            </p>
            <button
              type="button"
              onClick={() => router.push("/menu")}
              className="mt-1 px-6 py-2.5 rounded-[89px] bg-[#32433B] text-white text-[15px] font-medium active:scale-95 transition-transform cursor-pointer"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            {items.map((item) => (
              <div
                key={item.id}
                className="w-full max-w-[399px] min-h-[124px] p-[10px] rounded-[25px] flex flex-row items-center gap-[10px] sm:gap-[12px] box-border relative"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 29.33%, rgba(255, 255, 255, 0.72) 100%)",
                  border: "0.5px solid rgba(255, 255, 255, 0.2)",
                  boxShadow:
                    "0px 5px 5px rgba(0, 0, 0, 0.12), inset 0px 1px 2px #FFFFFF",
                  backdropFilter: "blur(9.35px)",
                  WebkitBackdropFilter: "blur(9.35px)",
                }}
              >
                {/* Left Dish Image */}
                <div
                  onClick={() => router.push(`/dish/${item.dishId}`)}
                  className="w-[96px] h-[96px] sm:w-[116px] sm:h-[116px] rounded-[20px] overflow-hidden bg-black/5 shrink-0 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveStoreImage(item.image)}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "/coco-n-curry/images/chicken-biryani.jpg";
                    }}
                  />
                </div>

                {/* Right Content Stack */}
                <div className="flex-1 min-h-[96px] sm:min-h-[116px] flex flex-col justify-between py-[2px] min-w-0 gap-[4px]">
                  <div>
                    <h2
                      onClick={() => router.push(`/dish/${item.dishId}`)}
                      className="text-[16px] sm:text-[18px] font-medium leading-[20px] sm:leading-[22px] text-[#021B17] truncate w-full cursor-pointer hover:underline"
                    >
                      {item.title}
                    </h2>

                    <div className="flex flex-row items-center gap-[6px] sm:gap-[8px] flex-wrap mt-1">
                      <div className="px-[8px] h-[19px] rounded-[20px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center shrink-0">
                        <span className="text-[11px] sm:text-[12px] italic text-[#0F493F] font-normal leading-none whitespace-nowrap">
                          {item.serves}
                        </span>
                      </div>

                      <span className="text-[13px] sm:text-[14px] font-normal text-[#021B17] leading-none whitespace-nowrap">
                        {item.price} AED
                      </span>
                    </div>

                    {item.selectedAddons && item.selectedAddons.length > 0 && (
                      <p className="text-[11.5px] text-[#021B17]/65 mt-1 truncate">
                        Add-ons:{" "}
                        {item.selectedAddons
                          .map((a) => `${a.name} (+${a.price} AED)`)
                          .join(", ")}
                      </p>
                    )}
                  </div>

                  {/* Stepper + Total */}
                  <div className="flex flex-row justify-between items-center w-full gap-2 pt-1">
                    <div className="w-[100px] sm:w-[122px] h-[32px] rounded-[100px] bg-[rgba(118,118,128,0.12)] flex items-center justify-between px-[8px] sm:px-[10px] shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label="Decrease quantity"
                        className="text-[18px] text-[#021B17] font-medium leading-none cursor-pointer active:scale-75 transition-transform flex items-center justify-center w-[20px] h-[20px]"
                      >
                        -
                      </button>

                      <span className="text-[14px] sm:text-[15px] font-medium text-[#021B17] leading-none select-none">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label="Increase quantity"
                        className="text-[18px] text-[#021B17] font-medium leading-none cursor-pointer active:scale-75 transition-transform flex items-center justify-center w-[20px] h-[20px]"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-baseline shrink-0">
                      <span className="text-[20px] sm:text-[26px] font-semibold text-[#021B17] leading-none tracking-tight">
                        {item.itemTotal}
                      </span>
                      <span className="text-[13px] sm:text-[15px] font-normal text-[#021B17] leading-none ml-[3px] sm:ml-[4px]">
                        AED
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Full-Width "Add" Button */}
            <button
              type="button"
              onClick={() => router.push("/menu")}
              className="w-full max-w-[399px] h-[36px] rounded-[89px] bg-[#CCD9D3] text-[#32433B] text-[16px] font-medium flex items-center justify-center cursor-pointer active:scale-[0.98] transition-all hover:bg-[#c2d0c9]"
            >
              Add More Items
            </button>

            {/* Minimum Order Delivery Notice */}
            <p className="text-center text-[15px] italic text-[#000000] leading-[18px] pt-1">
              Minimum order for delivery is {minOrderAed} AED
            </p>

            {/* Bill Breakdown */}
            <div className="w-full max-w-[399px] flex flex-col gap-[10px] pt-2 px-[4px]">
              <div className="flex justify-between items-center text-[16px] text-[#021B17]">
                <span>
                  Subtotal ({totalItemsCount}{" "}
                  {totalItemsCount === 1 ? "item" : "items"})
                </span>
                <span className="font-medium">{subtotal} AED</span>
              </div>

              <div className="flex justify-between items-center text-[16px] text-[#021B17]">
                <span>Discount</span>
                <span className="font-medium">{discount} AED</span>
              </div>

              <div className="h-[1px] bg-[#E6E6E6] w-full my-0.5" />

              <div className="flex justify-between items-center">
                <span className="text-[24px] font-semibold text-[#32433B]">
                  Total
                </span>
                <span className="text-[24px] font-bold text-[#021B17]">
                  {finalTotal} AED
                </span>
              </div>
            </div>
          </>
        )}

        {/* ========================================================= */}
        {/* 4. YOUR ORDERS & BILLS (LIVE ORDER HISTORY)               */}
        {/* ========================================================= */}
        <section className="w-full max-w-[399px] mt-4 pt-4 border-t border-[#32433B]/10 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <div>
              <h2 className="text-[19px] font-semibold text-[#021B17] leading-tight">
                Your Orders &amp; Bills
              </h2>
              <p className="text-[12px] text-[#021B17]/60 mt-0.5">
                Live status updates &amp; digital receipts
              </p>
            </div>
            <button
              type="button"
              onClick={() => fetchOrderHistory({ manual: true })}
              disabled={isRefreshingHistory}
              className="px-3 py-1.5 rounded-full bg-white/80 border border-black/10 text-[#32433B] text-[12px] font-medium flex items-center gap-1.5 shadow-xs hover:bg-white cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isRefreshingHistory ? "animate-spin" : ""
                }`}
              />
              <span>Refresh</span>
            </button>
          </div>

          {/* Phone Lookup if no profile phone & no placed orders on this browser */}
          {!effectivePhone && placedOrderNumbers.length === 0 && (
            <form
              onSubmit={handlePhoneLookupSubmit}
              className="w-full p-3 rounded-[18px] bg-white/75 border border-black/5 shadow-xs flex items-center gap-2"
            >
              <input
                type="tel"
                value={lookupPhoneInput}
                onChange={(e) => setLookupPhoneInput(e.target.value)}
                placeholder="Enter phone (+971...) to view past bills"
                className="flex-1 text-[13px] bg-transparent outline-none text-[#021B17] placeholder:text-[#021B17]/45 px-1"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-full bg-[#32433B] text-white text-[12px] font-medium shrink-0 cursor-pointer"
              >
                Find
              </button>
            </form>
          )}

          {historyError && (
            <div className="p-3 rounded-[16px] bg-red-50 border border-red-200 text-red-700 text-[12px]">
              {historyError}
            </div>
          )}

          {isHistoryLoading ? (
            <div className="w-full p-6 rounded-[22px] bg-white/65 border border-white/50 text-center text-[13px] text-[#021B17]/60">
              Loading your order history...
            </div>
          ) : pastOrders.length === 0 ? (
            <div className="w-full p-6 rounded-[22px] bg-white/65 border border-white/50 text-center flex flex-col items-center gap-2">
              <ReceiptText className="w-7 h-7 text-[#32433B]/45" />
              <p className="text-[13px] text-[#021B17]/65 max-w-[260px]">
                No placed orders found yet. Once you confirm an order, its live
                status and digital bill will appear here.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {pastOrders.map((order) => {
                const badge = getStatusBadgeConfig(order.status);
                const BadgeIcon = badge.Icon;
                const showIssueAlert =
                  order.status === "cancelled" ||
                  order.issueReported ||
                  Boolean(order.issueNote);

                return (
                  <div
                    key={order._id}
                    className="w-full p-4 rounded-[22px] flex flex-col gap-2.5"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.94) 100%)",
                      border: "0.5px solid rgba(255, 255, 255, 0.7)",
                      boxShadow:
                        "0px 4px 10px rgba(0, 0, 0, 0.06), inset 0px 1px 2px #FFFFFF",
                    }}
                  >
                    {/* Header Row: Order # + Date + Status Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[15px] font-semibold text-[#021B17]">
                          Order #{order.orderNumber}
                        </p>
                        <p className="text-[11.5px] text-[#021B17]/55">
                          {formatOrderDate(order.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold shrink-0 ${badge.className}`}
                      >
                        <BadgeIcon className="w-3.5 h-3.5" />
                        <span>{badge.label}</span>
                      </span>
                    </div>

                    {/* Issue / Cancellation Notice */}
                    {showIssueAlert && (
                      <div className="px-3 py-2 rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[12px] flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
                        <div>
                          <span className="font-semibold">Update: </span>
                          <span>
                            {order.issueNote ||
                              "This order was cancelled by the restaurant."}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Itemized Summary */}
                    <div className="flex flex-col gap-1.5 border-y border-black/5 py-2">
                      {order.items.map((it, idx) => (
                        <div
                          key={`${order._id}-item-${idx}`}
                          className="flex items-start justify-between gap-2 text-[13px]"
                        >
                          <div className="min-w-0">
                            <p className="text-[#021B17] font-medium leading-snug">
                              <span className="text-[#016766] font-semibold">
                                {it.quantity}x
                              </span>{" "}
                              {it.title}
                            </p>
                            {it.selectedAddons && it.selectedAddons.length > 0 && (
                              <p className="text-[11px] text-[#021B17]/55 pl-4">
                                +{" "}
                                {it.selectedAddons
                                  .map((a) => `${a.title} (${a.price} AED)`)
                                  .join(", ")}
                              </p>
                            )}
                          </div>
                          <span className="text-[#021B17] font-medium shrink-0">
                            {it.itemTotal} AED
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Footer: Total + View Bill */}
                    <div className="flex items-center justify-between pt-0.5">
                      <div>
                        <span className="text-[11.5px] text-[#021B17]/55 block">
                          Final Total
                        </span>
                        <span className="text-[17px] font-bold text-[#021B17]">
                          {order.finalTotal} AED
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedBillOrder(order)}
                        className="px-4 py-2 rounded-full bg-[#32433B] text-white text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform shadow-xs"
                      >
                        <ReceiptText className="w-3.5 h-3.5" />
                        <span>View Bill</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* ========================================================= */}
      {/* 5. FIXED FLOATING "ORDER ALL" CTA PILL (Active cart only) */}
      {/* ========================================================= */}
      {items.length > 0 && (
        <button
          type="button"
          disabled={isStoreClosed}
          onClick={handleProceedToOrder}
          className={`fixed left-1/2 -translate-x-1/2 z-40 w-[calc(100%-32px)] sm:w-[calc(100%-40px)] max-w-[390px] h-[45px] rounded-[54px] flex items-center justify-center transition-all duration-[350ms] ease-[cubic-bezier(0.34,1.45,0.64,1)] ${
            isStoreClosed ? "opacity-55 cursor-not-allowed" : "cursor-pointer"
          } ${
            isNavVisible
              ? "bottom-[calc(101px+env(safe-area-inset-bottom,0px))]"
              : "bottom-[calc(20px+env(safe-area-inset-bottom,0px))]"
          }`}
          style={{
            background: isStoreClosed
              ? "#6B7280"
              : "linear-gradient(180deg, #1BB29E 0%, #016766 100%)",
            boxShadow:
              "0px 3px 6.6px rgba(0, 0, 0, 0.25), inset 0px 2px 1.8px #71E1CC",
          }}
        >
          <span className="text-[18px] font-semibold leading-[22px] text-[#FFFFFF]">
            {isStoreClosed ? "Store Closed" : "Order All"}
          </span>
        </button>
      )}

      {/* ========================================================= */}
      {/* 6. LIQUID GLASS BOTTOM NAVIGATION DOCK                    */}
      {/* ========================================================= */}
      <FloatingBottomNav activeTabOverride="cart" />

      {/* ========================================================= */}
      {/* 7. POS-STYLE DIGITAL RECEIPT / TAX INVOICE MODAL          */}
      {/* ========================================================= */}
      <PosReceiptModal
        isOpen={Boolean(selectedBillOrder)}
        order={selectedBillOrder as PosReceiptOrder | null}
        onClose={() => setSelectedBillOrder(null)}
        onReorder={handleReorderItems}
        storeName={storeSettings.storeName || "COCO N CURRY"}
        storeAddress={
          storeSettings.location?.address || "Barsha Heights, Dubai, UAE"
        }
        storePhone={
          storeSettings.contact?.phone ||
          storeSettings.contact?.whatsapp ||
          "+971 54 424 3690"
        }
      />

      {/* ========================================================= */}
      {/* 8. PRESERVED DELIVERY DETAILS MODAL (2km geofencing)      */}
      {/* ========================================================= */}
      <DeliveryDetailsModal
        isOpen={isDeliveryOpen}
        onClose={() => setIsDeliveryOpen(false)}
        product={orderBatchSummary}
      />
    </div>
  );
}
