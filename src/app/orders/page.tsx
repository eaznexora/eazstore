"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOrder } from "@/context/OrderContext";
import { assetPath } from "@/utils/assetPath";
import { FloatingBottomNav } from "@/components/ui/FloatingBottomNav";
import DeliveryDetailsModal from "@/components/home/DeliveryDetailsModal";
import { AlertCircle, Plus, ShoppingBag } from "lucide-react";

export default function OrderSummaryPage() {
  const router = useRouter();
  const {
    items,
    updateQuantity,
    subtotal,
    discount,
    finalTotal,
    totalItemsCount,
  } = useOrder();

  const [isDeliveryOpen, setIsDeliveryOpen] = useState<boolean>(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [isNavVisible, setIsNavVisible] = useState<boolean>(true);

  useEffect(() => {
    const handleNavVisibility = (e: Event) => {
      const customEvent = e as CustomEvent<{ visible: boolean }>;
      if (customEvent.detail !== undefined) {
        setIsNavVisible(customEvent.detail.visible);
      }
    };

    window.addEventListener("qissa-nav-visibility", handleNavVisibility);
    return () => window.removeEventListener("qissa-nav-visibility", handleNavVisibility);
  }, []);

  const handleProceedToOrder = () => {
    if (items.length === 0) {
      setWarningMessage("Your order list is empty. Add items from the menu first!");
      setTimeout(() => setWarningMessage(null), 3000);
      return;
    }

    if (finalTotal < 20) {
      setWarningMessage("Minimum order for delivery is 20 AED. Please add more items!");
      setTimeout(() => setWarningMessage(null), 3000);
      return;
    }

    setIsDeliveryOpen(true);
  };

  // Aggregated product details for DeliveryDetailsModal
  const orderBatchSummary = {
    id: "order-summary-batch",
    title:
      items.length > 0
        ? items.map((it) => `${it.quantity}x ${it.title}`).join(", ")
        : "Order Summary",
    desc: `Order of ${totalItemsCount} items (Subtotal: ${subtotal} AED, Discount: ${discount} AED, Total: ${finalTotal} AED)`,
    price: `${finalTotal} AED`,
    serves: `${totalItemsCount} items`,
    image: items[0]?.image ? assetPath(items[0].image) : assetPath("/images/iftar-kit.png"),
  };

  return (
    <div className="w-full sm:max-w-[430px] sm:mx-auto min-h-screen bg-[#F4F6F3] relative pb-[170px] select-none flex flex-col overflow-x-clip">
      {/* Warning Toast */}
      {warningMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#8E2800] text-white text-xs font-medium shadow-lg flex items-center gap-2 animate-bounce">
          <AlertCircle className="w-4 h-4 text-amber-300" />
          <span>{warningMessage}</span>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. TOP EMERALD HEADER (128px) + GOLD BAR (5px)            */}
      {/* ========================================================= */}
      <header
        className="w-full h-[128px] relative z-20 overflow-hidden flex flex-col justify-between shrink-0"
        style={{
          backgroundColor: "#32433B",
          backgroundImage: "url('/qissa/images/menu-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center right",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Top Logo Row (top-[15px] left-[16px]) */}
        <div className="pt-[15px] px-[16px] w-full flex justify-between items-center">
          <Link
            href="/"
            className="w-[151px] h-[54px] block transition-transform active:scale-95"
            aria-label="Qissa Home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/qissa/images/qissa-logo.png"
              alt="Qissa Restaurant & Grill"
              className="w-[151px] h-[54px] object-contain"
            />
          </Link>
        </div>

        {/* Heading: "Order Summary" (at top-[82px] / bottom of header) */}
        <div className="px-[16px] pb-[14px]">
          <h1 className="text-[26px] font-medium leading-[31px] text-[#FFFFFF] drop-shadow-sm">
            Order Summary
          </h1>
        </div>
      </header>

      {/* Gold Divider Bar (h-[5px]) */}
      <div className="w-full h-[5px] bg-[#A06D2A] relative z-20 shrink-0" />

      {/* ========================================================= */}
      {/* 3. MAIN ORDER ITEM CARDS LIST & BILLING STACK             */}
      {/* ========================================================= */}
      <main className="relative z-10 w-full px-[16px] pt-[15px] flex flex-col items-center gap-[15px]">
        {/* Empty State */}
        {items.length === 0 ? (
          <div
            className="w-full max-w-[399px] p-8 rounded-[25px] flex flex-col items-center justify-center text-center gap-3 my-6"
            style={{
              background:
                "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 29.33%, rgba(255, 255, 255, 0.72) 100%)",
              border: "0.5px solid rgba(255, 255, 255, 0.2)",
              boxShadow: "0px 5px 5px rgba(0, 0, 0, 0.12), inset 0px 1px 2px #FFFFFF",
              backdropFilter: "blur(9.35px)",
              WebkitBackdropFilter: "blur(9.35px)",
            }}
          >
            <div className="w-14 h-14 rounded-full bg-[#1BB29E]/10 flex items-center justify-center text-[#016766]">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="text-[18px] font-medium text-[#021B17]">
              Your order is currently empty
            </h2>
            <p className="text-[14px] text-[#021B17]/70 max-w-[260px]">
              Browse our delicious Ramadan menu and add dishes to your order summary.
            </p>
            <button
              type="button"
              onClick={() => router.push("/menu")}
              className="mt-2 px-6 py-2.5 rounded-[89px] bg-[#32433B] text-white text-[15px] font-medium active:scale-95 transition-transform"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          /* Render Cards */
          items.map((item) => (
            <div
              key={item.id}
              className="w-full max-w-[399px] h-auto min-h-[124px] sm:h-[146px] p-[10px] rounded-[25px] flex flex-row items-center gap-[10px] sm:gap-[12px] box-border relative"
              style={{
                background:
                  "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 29.33%, rgba(255, 255, 255, 0.72) 100%)",
                border: "0.5px solid rgba(255, 255, 255, 0.2)",
                boxShadow: "0px 5px 5px rgba(0, 0, 0, 0.12), inset 0px 1px 2px #FFFFFF",
                backdropFilter: "blur(9.35px)",
                WebkitBackdropFilter: "blur(9.35px)",
              }}
            >
              {/* Left Dish Square Image */}
              <div
                onClick={() => router.push(`/dish/${item.dishId}`)}
                className="w-[96px] h-[96px] sm:w-[126px] sm:h-[125px] rounded-[20px] overflow-hidden bg-black/5 shrink-0 cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={assetPath(item.image)}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/qissa/images/chicken-biryani.jpg";
                  }}
                />
              </div>

              {/* Right Content Stack */}
              <div className="flex-1 min-h-[96px] sm:h-[125px] flex flex-col justify-between py-[2px] min-w-0 gap-[4px]">
                {/* Top Dish Title */}
                <h2
                  onClick={() => router.push(`/dish/${item.dishId}`)}
                  className="text-[16px] sm:text-[18px] font-medium leading-[20px] sm:leading-[22px] text-[#021B17] truncate w-full cursor-pointer hover:underline"
                >
                  {item.title}
                </h2>

                {/* Middle Serving Pill & Unit Price Row */}
                <div className="flex flex-row items-center gap-[6px] sm:gap-[8px] flex-wrap">
                  {/* Mint Serving Badge */}
                  <div className="px-[8px] h-[19px] rounded-[20px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center shrink-0">
                    <span className="text-[11px] sm:text-[12px] italic text-[#0F493F] font-normal leading-none whitespace-nowrap">
                      {item.serves}
                    </span>
                  </div>

                  {/* Unit Price */}
                  <span className="text-[13px] sm:text-[14px] font-normal text-[#021B17] leading-none whitespace-nowrap">
                    {item.price} AED
                  </span>
                </div>

                {/* Bottom Row: iOS Stepper (left) + Line Item Total (right) */}
                <div className="flex flex-row justify-between items-center w-full gap-2">
                  {/* iOS Stepper Capsule */}
                  <div className="w-[100px] sm:w-[130px] h-[32px] rounded-[100px] bg-[rgba(118,118,128,0.12)] flex items-center justify-between px-[8px] sm:px-[10px] shrink-0">
                    {/* Minus Button */}
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, -1)}
                      aria-label="Decrease quantity"
                      className="text-[18px] text-[#021B17] font-medium leading-none cursor-pointer active:scale-75 transition-transform flex items-center justify-center w-[20px] h-[20px]"
                    >
                      –
                    </button>

                    {/* Quantity Number */}
                    <span className="text-[14px] sm:text-[15px] font-medium text-[#021B17] leading-none select-none">
                      {item.quantity}
                    </span>

                    {/* Plus Button */}
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, 1)}
                      aria-label="Increase quantity"
                      className="text-[18px] text-[#021B17] font-medium leading-none cursor-pointer active:scale-75 transition-transform flex items-center justify-center w-[20px] h-[20px]"
                    >
                      +
                    </button>
                  </div>

                  {/* Line Item Total (e.g. "24 AED") */}
                  <div className="flex items-baseline shrink-0">
                    <span className="text-[20px] sm:text-[27.3px] font-semibold text-[#021B17] leading-none tracking-tight">
                      {item.itemTotal}
                    </span>
                    <span className="text-[13px] sm:text-[16px] font-normal text-[#021B17] leading-none ml-[3px] sm:ml-[4px]">
                      AED
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Full-Width "Add" Button (36px height) */}
        <button
          type="button"
          onClick={() => router.push("/menu")}
          className="w-full max-w-[399px] h-[36px] rounded-[89px] bg-[#CCD9D3] text-[#32433B] text-[16px] font-medium flex items-center justify-center cursor-pointer active:scale-[0.98] transition-all hover:bg-[#c2d0c9]"
        >
          Add
        </button>

        {/* Minimum Order Delivery Notice */}
        <p className="text-center text-[15px] italic text-[#000000] leading-[18px] pt-1">
          Minimum order for delivery is 20 AED
        </p>

        {/* Bill Breakdown */}
        <div className="w-full max-w-[399px] flex flex-col gap-[10px] pt-2 px-[4px]">
          {/* Subtotal Row */}
          <div className="flex justify-between items-center text-[16px] text-[#021B17]">
            <span>
              Subtotal ({totalItemsCount} {totalItemsCount === 1 ? "item" : "items"})
            </span>
            <span className="font-medium">{subtotal} AED</span>
          </div>

          {/* Discount Row */}
          <div className="flex justify-between items-center text-[16px] text-[#021B17]">
            <span>Discount</span>
            <span className="font-medium">{discount} AED</span>
          </div>

          {/* Divider */}
          <div className="h-[1px] bg-[#E6E6E6] w-full my-0.5" />

          {/* Total Row */}
          <div className="flex justify-between items-center">
            <span className="text-[24px] font-semibold text-[#32433B]">Total</span>
            <span className="text-[24px] font-bold text-[#021B17]">
              {finalTotal} AED
            </span>
          </div>
        </div>
      </main>

      {/* ========================================================= */}
      {/* 4. FIXED FLOATING "ORDER ALL" CTA PILL (Syncs w/ Navbar)  */}
      {/* ========================================================= */}
      <button
        type="button"
        onClick={handleProceedToOrder}
        className={`fixed left-1/2 -translate-x-1/2 z-40 w-[calc(100%-32px)] sm:w-[calc(100%-40px)] max-w-[390px] h-[45px] rounded-[54px] flex items-center justify-center cursor-pointer transition-all duration-[350ms] ease-[cubic-bezier(0.34,1.45,0.64,1)] ${
          isNavVisible
            ? "bottom-[calc(101px+env(safe-area-inset-bottom,0px))]"
            : "bottom-[calc(20px+env(safe-area-inset-bottom,0px))]"
        }`}
        style={{
          background: "linear-gradient(180deg, #1BB29E 0%, #016766 100%)",
          boxShadow: "0px 3px 6.6px rgba(0, 0, 0, 0.25), inset 0px 2px 1.8px #71E1CC",
        }}
      >
        <span className="text-[18px] font-semibold leading-[22px] text-[#FFFFFF]">
          Order All
        </span>
      </button>

      {/* ========================================================= */}
      {/* 5. LIQUID GLASS BOTTOM NAVIGATION DOCK (Tab 3 Active)     */}
      {/* ========================================================= */}
      <FloatingBottomNav activeTabOverride="cart" />

      {/* ========================================================= */}
      {/* 6. PRESERVED DELIVERY DETAILS MODAL (2km geofencing)      */}
      {/* ========================================================= */}
      <DeliveryDetailsModal
        isOpen={isDeliveryOpen}
        onClose={() => setIsDeliveryOpen(false)}
        product={orderBatchSummary}
      />
    </div>
  );
}
