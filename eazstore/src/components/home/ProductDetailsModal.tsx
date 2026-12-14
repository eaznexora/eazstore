"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { resolveStoreImage } from "@/lib/api";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useOrder } from "@/context/OrderContext";

export interface ProductDetailsAddon {
  id: string;
  name: string;
  price: number;
}

export interface ProductDetailsItem {
  id: string;
  title: string;
  desc: string;
  price: string;
  serves: string;
  image: string;
  includedItems?: string[];
  quantity?: number;
  selectedAddons?: ProductDetailsAddon[];
}

interface ProductDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: ProductDetailsItem | null;
  onAddToCart?: (product: ProductDetailsItem) => void;
  onOrderNow?: (product: ProductDetailsItem) => void;
}

const DEFAULT_INCLUDED_ITEMS: Record<string, string[]> = {
  default: [
    "Chicken Biryani",
    "Assorted Fruits",
    "Chicken Samosa",
    "Fresh Salad",
    "Dates",
    "Grilled Chicken",
    "Raita, Chutney",
    "Chicken Biryani",
  ],
  "Ramadan Iftar Kit": [
    "Chicken Biryani",
    "Assorted Fruits",
    "Chicken Samosa",
    "Fresh Salad",
    "Dates",
    "Grilled Chicken",
    "Raita, Chutney",
    "Chicken Biryani",
  ],
  "Ramadan Sehri Kit": [
    "Awadhi Beef Nihari",
    "Fresh Laban",
    "Lachha Parathas",
    "Khidri Dates",
    "Spiced Egg Bhurji",
    "Diced Melons",
    "Sweet Vermicelli",
    "Mint Chai",
  ],
  "Tandoori Chicken": [
    "Tandoori Chicken Leg",
    "Mint Chutney",
    "Chicken Breast Cut",
    "Pickled Onions",
    "Charcoal Spices",
    "Lemon Wedges",
    "Saffron Naan",
    "Garlic Dip",
  ],
  "Mixed Grill Platter": [
    "Lamb Seekh Kebab",
    "Saffron Naan",
    "Shish Taouk",
    "Garlic Toum",
    "Charred Lamb Chops",
    "Grilled Tomatoes",
    "Bihari Boti",
    "Hummus & Pickles",
  ],
  "Chicken Dum Biryani": [
    "Dum Basmati Rice",
    "Mirchi Ka Salan",
    "Tender Chicken",
    "Cucumber Raita",
    "Saffron Essence",
    "Caramelized Onions",
    "Boiled Egg",
    "Mint Coriander",
  ],
  "Pistachio Kunafa": [
    "Crisp Kataifi Crust",
    "Orange Blossom",
    "Akawi Cheese Core",
    "Rose Petals",
    "Crushed Pistachio",
    "Sugar Syrup",
    "Fresh Clotted Cream",
    "Cardamom Aroma",
  ],
  "Charcoal Lamb Chops": [
    "NZ Lamb Cutlets",
    "Saffron Naan",
    "Pomegranate Glaze",
    "Mint Chutney",
    "Crushed Coriander",
    "Charred Lemon",
    "Charcoal Marinade",
    "Pickled Onions",
  ],
  "Saffron Royal Malai Tikka": [
    "Boneless Chicken",
    "Saffron Naan",
    "Clotted Cream",
    "Mint Chutney",
    "Cashew Purée",
    "Cardamom Aroma",
    "Iranian Saffron",
    "Pickled Radish",
  ],
};

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  isOpen,
  onClose,
  product,
  onAddToCart,
  onOrderNow,
}) => {
  const router = useRouter();
  const { addItem } = useOrder();
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [shouldRender, setShouldRender] = useState<boolean>(isOpen);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useBodyScrollLock(shouldRender);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
    } else if (shouldRender) {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 190);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  if (!shouldRender || !product) return null;

  const currentProduct = product;
  const itemsToDisplay =
    currentProduct.includedItems ||
    DEFAULT_INCLUDED_ITEMS[currentProduct.title] ||
    DEFAULT_INCLUDED_ITEMS.default;

  const handleShare = () => {
    const text = `*${currentProduct.title} - COCO N CURRY*\n${currentProduct.price} • ${currentProduct.serves}\n${currentProduct.desc}\n\nView details: ${window.location.href}`;
    if (navigator.share) {
      navigator.share({ title: currentProduct.title, text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      showToast("Product link copied to clipboard!");
    }
  };

  const handleOrderNow = () => {
    if (!currentProduct) return;
    if (onOrderNow) {
      onOrderNow(currentProduct);
      return;
    }
    addItem(
      {
        id: currentProduct.id,
        dishId: currentProduct.id,
        title: currentProduct.title,
        price: currentProduct.price,
        serves: currentProduct.serves,
        image: currentProduct.image,
        quantity: currentProduct.quantity || 1,
        selectedAddons: currentProduct.selectedAddons || [],
      },
      { silent: true }
    );
    setIsClosing(false);
    onClose();
    router.push("/orders");
  };

  const handleAddToCartClick = () => {
    if (onAddToCart) {
      onAddToCart(currentProduct);
      showToast(`Added ${currentProduct.title} to cart!`);
      return;
    }
    addItem(
      {
        id: currentProduct.id,
        dishId: currentProduct.id,
        title: currentProduct.title,
        price: currentProduct.price,
        serves: currentProduct.serves,
        image: currentProduct.image,
        quantity: currentProduct.quantity || 1,
        selectedAddons: currentProduct.selectedAddons || [],
      },
      { silent: true }
    );
    showToast(`Added ${currentProduct.title} to cart!`);
  };

  return (
    <>
      {/* 1. Backdrop Overlay (vertically centered in viewport, click outside closes) */}
      <div
        onClick={handleClose}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-black/20 backdrop-blur-[2px] flex items-center justify-center p-[16px] touch-none overscroll-contain transition-opacity duration-200 ${
          isClosing ? "opacity-0" : "opacity-100"
        }`}
      >
        {/* 2. Modal Container (w-full max-w-[398px] max-h-[90vh] py-[10px] rounded-[34px] flex flex-col items-center relative isolate) */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Product Details"
          onClick={(e) => e.stopPropagation()}
          className={`pointer-events-auto w-full max-w-[398px] max-h-[90vh] overflow-y-auto overscroll-contain touch-pan-y no-scrollbar py-[10px] rounded-[34px] flex flex-col items-center relative isolate select-none figma-product-details-glass ${
            isClosing ? "dua-modal-close" : "dua-modal-open"
          }`}
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.88)",
            backgroundImage:
              "linear-gradient(0deg, rgba(191, 191, 191, 0.08), rgba(191, 191, 191, 0.08))",
            backdropFilter: "blur(25px) saturate(180%)",
            WebkitBackdropFilter: "blur(25px) saturate(180%)",
            border: "0.5px solid rgba(255, 255, 255, 0.65)",
            boxShadow:
              "0px 8px 40px rgba(0, 0, 0, 0.25), inset 0px 1px 1px rgba(255, 255, 255, 0.85)",
          }}
        >
          {/* Toast Notification */}
          {toastMessage && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full bg-[#165F52] text-white text-[12px] font-medium shadow-lg flex items-center gap-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Top Header Row (w-full h-[50px] px-[16px] flex flex-row justify-between items-center) */}
          <div className="w-full h-[50px] px-[16px] flex flex-row justify-between items-center shrink-0">
            <span className="text-[19px] font-medium text-[#05352C] leading-[22px] tracking-[-0.43px]">
              Product Details
            </span>

            <div className="flex items-center gap-[10px]">
              {/* Share Button (50px x 50px rounded-full) */}
              <button
                onClick={handleShare}
                aria-label="Share product"
                className="w-[50px] h-[50px] rounded-[48px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                style={{
                  background: "rgba(109, 109, 119, 0.3)",
                }}
              >
                <svg
                  width="17"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1A1A1A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </button>

              {/* Close Button (50px x 50px rounded-full) */}
              <button
                onClick={handleClose}
                aria-label="Close dialog"
                className="w-[50px] h-[50px] rounded-[48px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                style={{
                  background: "rgba(109, 109, 119, 0.3)",
                }}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 17 17"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M12.75 4.25L4.25 12.75M4.25 4.25L12.75 12.75"
                    stroke="#1A1A1A"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Top Divider Line */}
          <div className="my-[10px] mx-[16px] w-[calc(100%-32px)] h-[1px] bg-[rgba(0,0,0,0.08)] shrink-0" />

          {/* Product Hero Split Row (w-full px-[16px] flex flex-row items-start gap-[10px]) */}
          <div className="w-full px-[16px] flex flex-row items-start gap-[10px]">
            {/* Left Product Image (responsive square-ish rounded-[20px] object-cover shrink-0) */}
            <img
              src={resolveStoreImage(currentProduct.image)}
              alt={currentProduct.title}
              className="w-[128px] h-[128px] sm:w-[165px] sm:h-[164px] rounded-[20px] object-cover shrink-0"
            />

            {/* Right Product Info Stack (flex-1 py-[6px] px-[5px] flex flex-col items-start gap-[7px] min-w-0) */}
            <div className="flex-1 min-w-0 py-[4px] sm:py-[6px] px-[2px] sm:px-[5px] flex flex-col items-start gap-[7px]">
              {/* Product Title (18px, font-medium, leading-[22px], #021B17) */}
              <h3 className="text-[18px] font-medium leading-[22px] text-[#021B17]">
                {currentProduct.title}
              </h3>

              {/* Italic Description (12px, italic, leading-[15px], rgba(0, 0, 0, 0.63)) */}
              <p className="text-[12px] italic leading-[15px] text-[rgba(0,0,0,0.63)]">
                {currentProduct.desc}
              </p>

              {/* Price (18px, font-medium, leading-[22px], #021B17) */}
              <span className="text-[18px] font-medium leading-[22px] text-[#021B17]">
                {currentProduct.price}
              </span>

              {/* Serving Pill Badge (px-[10px] h-[19px] rounded-[58px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center) */}
              <div className="px-[10px] h-[19px] rounded-[58px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center">
                <span className="text-[12px] italic text-[#0F493F] leading-none">
                  {currentProduct.serves}
                </span>
              </div>
            </div>
          </div>

          {/* Middle Divider Line */}
          <div className="my-[10px] mx-[16px] w-[calc(100%-32px)] h-[1px] bg-[rgba(0,0,0,0.08)] shrink-0" />

          {/* "What’s Included" 2-Column Checklist (w-full py-[5px] flex flex-col gap-[10px]) */}
          <div className="w-full py-[5px] flex flex-col gap-[10px]">
            <h4 className="px-[16px] text-[18px] font-medium leading-[22px] text-[#32433B]">
              What’s Included
            </h4>

            <div className="w-full px-[16px] grid grid-cols-2 gap-x-[12px] gap-y-[10px]">
              {itemsToDisplay.map((item, idx) => (
                <div
                  key={idx}
                  className="h-[22px] flex flex-row items-center gap-[8px]"
                >
                  {/* Green Circle Tick (22px x 22px rounded-[39px] bg-[#568469]) */}
                  <div className="w-[22px] h-[22px] rounded-[39px] bg-[#568469] flex items-center justify-center shrink-0">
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
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <span className="text-[12.5px] sm:text-[14px] italic font-normal leading-[16px] text-[rgba(0,0,0,0.63)] truncate">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Dual Full-Width Action Buttons (mt-auto w-full px-[16px] py-[10px] flex flex-col gap-[10px]) */}
          <div className="mt-auto w-full px-[16px] py-[10px] flex flex-col gap-[10px]">
            {/* Top Button: Order Now */}
            <button
              onClick={handleOrderNow}
              className="w-full h-[39px] rounded-[20px] flex items-center justify-center text-[16px] font-medium text-[#FFFFFF] cursor-pointer active:scale-95 transition-transform"
              style={{
                background: "linear-gradient(180deg, #32433B 0%, #2D483B 100%)",
                boxShadow: "inset 0px 4px 4px #63766D",
              }}
            >
              Order Now
            </button>

            {/* Bottom Button: Add to Cart */}
            <button
              onClick={handleAddToCartClick}
              className="w-full h-[39px] rounded-[20px] bg-[#FFFFFF] text-[#165F52] text-[16px] font-medium flex items-center justify-center cursor-pointer active:scale-95 transition-transform shadow-xs"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDetailsModal;
