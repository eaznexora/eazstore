"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/context/ProfileContext";
import { useOrder } from "@/context/OrderContext";
import { ProductDetailsItem } from "@/components/home/ProductDetailsModal";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import {
  calculateDistanceKm,
  MAX_DELIVERY_RADIUS_KM,
} from "@/utils/geofence";

interface DeliveryDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  product?: ProductDetailsItem | null;
  onAddItems?: () => void;
}

type LocationStatus = "checking" | "eligible" | "out_of_range" | "denied";

export const DeliveryDetailsModal: React.FC<DeliveryDetailsModalProps> = ({
  isOpen,
  onClose,
  onBack,
  product,
  onAddItems,
}) => {
  const router = useRouter();
  const { profile, updateProfile } = useProfile();
  const { items: orderItems, finalTotal, showConfirmedAlert } = useOrder();
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [shouldRender, setShouldRender] = useState<boolean>(isOpen);

  useBodyScrollLock(shouldRender);

  // Form Fields
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [saveForFuture, setSaveForFuture] = useState<boolean>(true);
  const [errors, setErrors] = useState<{
    name?: boolean;
    phone?: boolean;
    address?: boolean;
  }>({});

  // Pre-fill saved profile details (or reset to empty) when modal opens
  useEffect(() => {
    if (isOpen && profile) {
      setName(profile.name || "");
      const cleanedPhone = (profile.phone || "").replace(/^\+971\s*/, "");
      setPhone(cleanedPhone);
      setAddress(profile.address || "");
      setErrors({});
    }
  }, [isOpen, profile]);

  // Geolocation & Geofencing State
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("checking");
  const [userDistance, setUserDistance] = useState<number | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isManualVerified, setIsManualVerified] = useState<boolean>(false);

  // Check Location Function
  const checkLocation = useCallback(() => {
    setLocationStatus("checking");

    // Check for testing query params (e.g. ?geo=eligible, ?geo=out_of_range, ?geo=denied)
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const geoParam = params.get("geo");
      if (geoParam === "eligible") {
        setUserDistance(1.2);
        setUserCoords({ lat: 25.1012, lng: 55.1789 });
        setLocationStatus("eligible");
        setIsManualVerified(false);
        return;
      }
      if (geoParam === "out_of_range") {
        setUserDistance(4.8);
        setUserCoords({ lat: 25.125, lng: 55.201 });
        setLocationStatus("out_of_range");
        setIsManualVerified(false);
        return;
      }
      if (geoParam === "denied") {
        setLocationStatus("denied");
        return;
      }
    }

    if (typeof window === "undefined" || !navigator.geolocation) {
      setLocationStatus("denied");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords({ lat, lng });
        const distance = calculateDistanceKm(lat, lng);
        setUserDistance(distance);

        if (distance <= MAX_DELIVERY_RADIUS_KM) {
          setLocationStatus("eligible");
          setIsManualVerified(false);
        } else {
          setLocationStatus("out_of_range");
          setIsManualVerified(false);
        }
      },
      (err) => {
        console.warn("Geolocation access denied or unavailable:", err.message);
        setLocationStatus("denied");
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60000,
      }
    );
  }, []);

  // Modal Lifecycle & Geolocation Auto-Trigger
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
      checkLocation();
    } else if (shouldRender) {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender, checkLocation]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 190);
  };

  const handleBack = () => {
    setIsClosing(true);
    setTimeout(() => {
      if (onBack) {
        onBack();
      } else {
        onClose();
      }
    }, 190);
  };

  const handleAddItems = () => {
    setIsClosing(true);
    setTimeout(() => {
      if (onAddItems) {
        onAddItems();
      } else {
        onClose();
        router.push("/menu");
      }
    }, 190);
  };

  const handleConfirmOrder = () => {
    // If explicitly out of range and not manually verified, block order placement
    if (locationStatus === "out_of_range" && !isManualVerified) {
      return;
    }

    const newErrors = {
      name: !name.trim(),
      phone: !phone.trim(),
      address: !address.trim(),
    };
    setErrors(newErrors);

    if (newErrors.name || newErrors.phone || newErrors.address) {
      return;
    }

    const cleanedNumber = phone.trim();
    const formattedPhone = cleanedNumber.startsWith("+971")
      ? cleanedNumber
      : `+971 ${cleanedNumber}`;

    // Save to profile store if checkbox is checked
    if (saveForFuture) {
      updateProfile({
        name: name.trim(),
        phone: formattedPhone,
        address: address.trim(),
      });
    }

    const isBatchOrder =
      product?.id === "order-summary-batch" && orderItems.length > 0;

    const itemLines: string[] = [];
    let grandTotal = 0;

    if (isBatchOrder) {
      orderItems.forEach((it) => {
        itemLines.push(`• ${it.quantity}x ${it.title} (${it.itemTotal} AED)`);
        if (it.selectedAddons && it.selectedAddons.length > 0) {
          const addonsText = it.selectedAddons
            .map((a) => `${it.quantity}x ${a.name}`)
            .join(", ");
          itemLines.push(`  └ Add-ons: ${addonsText}`);
        }
      });
      grandTotal = finalTotal;
    } else {
      const qty = product?.quantity && product.quantity > 0 ? product.quantity : 1;
      const numericPrice =
        parseFloat((product?.price || "0").replace(/[^0-9.]/g, "")) || 0;
      itemLines.push(
        `• ${qty}x ${product?.title || "Order Item"} (${numericPrice} AED)`
      );
      if (product?.selectedAddons && product.selectedAddons.length > 0) {
        const addonsText = product.selectedAddons
          .map((a) => `${qty}x ${a.name}`)
          .join(", ");
        itemLines.push(`  └ Add-ons: ${addonsText}`);
      }
      grandTotal = numericPrice;
    }

    const orderText = [
      `*New Order — Qissa Restaurant & Grill*`,
      ``,
      `*Customer:* ${name.trim()}`,
      `*Phone:* ${formattedPhone}`,
      `*Address:* ${address.trim()}`,
      ``,
      `*Items:*`,
      ...itemLines,
      ``,
      `*Total:* ${grandTotal} AED (Free Barsha Heights Delivery)`,
    ].join("\n");

    window.open(
      `https://wa.me/971544243690?text=${encodeURIComponent(orderText)}`,
      "_blank"
    );

    const confirmedLines = isBatchOrder
      ? orderItems.map((it) => `${it.quantity}x ${it.title}`)
      : [`${product?.quantity || 1}x ${product?.title || "Order Item"}`];

    handleClose();
    setTimeout(() => {
      showConfirmedAlert(confirmedLines);
    }, 220);
  };

  if (!shouldRender) return null;

  const isOrderBlocked = locationStatus === "out_of_range" && !isManualVerified;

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
        {/* 2. Modal Container (398px max-width, max-h-[90vh], py-[10px], rounded-[34px]) */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Delivery Details"
          onClick={(e) => e.stopPropagation()}
          className={`pointer-events-auto w-full max-w-[398px] max-h-[90vh] overflow-y-auto overscroll-contain touch-pan-y no-scrollbar py-[10px] rounded-[34px] flex flex-col items-center relative isolate select-none figma-delivery-details-glass ${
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
            borderRadius: "34px",
          }}
        >
          {/* Top Header Row (w-full h-[50px] px-[16px] flex flex-row justify-between items-center) */}
          <div className="w-full h-[50px] px-[16px] flex flex-row justify-between items-center shrink-0">
            <span className="text-[19px] font-medium text-[#05352C] leading-[22px] tracking-[-0.43px]">
              Delivery Details
            </span>

            <div className="flex items-center gap-[10px]">
              {/* Back Button (50px x 50px rounded-[48px]) */}
              <button
                onClick={handleBack}
                aria-label="Back to Product Details"
                className="w-[50px] h-[50px] rounded-[48px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                style={{
                  background: "rgba(109, 109, 119, 0.3)",
                }}
              >
                <svg
                  width="10"
                  height="17"
                  viewBox="0 0 10 17"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M8.5 1.5L1.5 8.5L8.5 15.5"
                    stroke="#1A1A1A"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {/* Close Button (50px x 50px rounded-[48px]) */}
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

          {/* 3 Pill Form Fields Stack (w-full px-[16px] flex flex-col gap-[10px]) */}
          <div className="w-full px-[16px] flex flex-col gap-[10px]">
            {/* Field 1 — Name */}
            <div className="h-[77px] flex flex-col gap-[5px]">
              <label
                htmlFor="delivery-name"
                className="text-[14px] font-normal leading-[20px] tracking-[-0.43px] text-[#1A1A1A]"
              >
                Enter Your Name
              </label>
              <div
                className={`w-full h-[52px] rounded-[26px] bg-[#FFFFFF] px-[16px] flex items-center border transition-colors ${
                  errors.name ? "border-red-400 bg-red-50/20" : "border-transparent"
                }`}
              >
                <input
                  id="delivery-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: false }));
                  }}
                  className="w-full bg-transparent text-[17px] leading-[20px] tracking-[-0.43px] text-[#000000] placeholder:text-[rgba(60,60,67,0.3)] outline-none"
                />
              </div>
            </div>

            {/* Field 2 — Contact Number */}
            <div className="h-[77px] flex flex-col gap-[5px]">
              <label
                htmlFor="delivery-phone"
                className="text-[14px] font-normal leading-[20px] tracking-[-0.43px] text-[#1A1A1A]"
              >
                Enter Your Contact Number
              </label>
              <div
                className={`w-full h-[52px] rounded-[26px] bg-[#FFFFFF] px-[16px] flex flex-row items-center gap-[10px] border transition-colors ${
                  errors.phone ? "border-red-400 bg-red-50/20" : "border-transparent"
                }`}
              >
                <span className="text-[17px] font-normal leading-[20px] tracking-[-0.43px] text-[#000000] shrink-0">
                  +971
                </span>
                <input
                  id="delivery-phone"
                  type="tel"
                  placeholder="5X XXX XXXX"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: false }));
                  }}
                  className="w-full bg-transparent text-[17px] leading-[20px] tracking-[-0.43px] text-[#000000] placeholder:text-[rgba(60,60,67,0.3)] outline-none"
                />
              </div>
            </div>

            {/* Field 3 — Delivery Address */}
            <div className="h-[77px] flex flex-col gap-[5px]">
              <label
                htmlFor="delivery-address"
                className="text-[14px] font-normal leading-[20px] tracking-[-0.43px] text-[#1A1A1A]"
              >
                Enter Delivery Address
              </label>
              <div
                className={`w-full h-[52px] rounded-[26px] bg-[#FFFFFF] px-[16px] flex items-center border transition-colors ${
                  errors.address ? "border-red-400 bg-red-50/20" : "border-transparent"
                }`}
              >
                <input
                  id="delivery-address"
                  type="text"
                  placeholder="Building, Floor, Room / Street in Barsha Heights"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address) setErrors((prev) => ({ ...prev, address: false }));
                  }}
                  className="w-full bg-transparent text-[17px] leading-[20px] tracking-[-0.43px] text-[#000000] placeholder:text-[rgba(60,60,67,0.3)] outline-none"
                />
              </div>
            </div>

            {/* Save These Details for Future Use Checkbox */}
            <label
              htmlFor="save-for-future"
              className="flex items-center gap-[10px] pt-1 px-1 cursor-pointer select-none"
            >
              <div
                className={`w-[20px] h-[20px] rounded-[6px] flex items-center justify-center border transition-all ${
                  saveForFuture
                    ? "bg-[#165F52] border-[#165F52]"
                    : "bg-white border-gray-300"
                }`}
              >
                <input
                  id="save-for-future"
                  type="checkbox"
                  checked={saveForFuture}
                  onChange={(e) => setSaveForFuture(e.target.checked)}
                  className="sr-only"
                />
                {saveForFuture && (
                  <svg
                    className="w-3.5 h-3.5 text-white stroke-current fill-none"
                    viewBox="0 0 24 24"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </div>
              <span className="text-[14px] font-medium text-[#1A1A1A] leading-none">
                Save these details for future use
              </span>
            </label>
          </div>

          {/* 4. Geolocation & Geofencing Verification Strip */}
          <div className="w-full px-[16px] pt-[8px] pb-[4px]">
            {/* State 1: Checking */}
            {locationStatus === "checking" && (
              <div className="w-full min-h-[35px] flex items-center justify-center gap-[7px]">
                <span className="w-2 h-2 rounded-full bg-[#568469] animate-pulse shrink-0" />
                <span className="text-[12px] italic text-[#32433B]">
                  Checking your distance from Barsha Heights...
                </span>
              </div>
            )}

            {/* State 2: Eligible (distance <= 2.0 km or manual override) */}
            {locationStatus === "eligible" && (
              <div className="w-full flex items-center justify-center">
                <div className="w-full px-[12px] py-[6px] rounded-[16px] bg-[rgba(112,171,144,0.22)] border border-[#568469]/30 flex items-center justify-center gap-[6px] text-center">
                  <svg
                    width="13"
                    height="10"
                    viewBox="0 0 13 10"
                    fill="none"
                    className="shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M1.5 5L4.5 8L11.5 1.5"
                      stroke="#0F493F"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="text-[12px] font-medium text-[#0F493F] leading-tight">
                    {userDistance !== null
                      ? `Within Delivery Zone (${userDistance} km away) • Free Delivery in 30 Mins`
                      : `Within Barsha Heights Delivery Zone • Free Delivery in 30 Mins`}
                  </span>
                </div>
              </div>
            )}

            {/* State 3: Out of Range (distance > 2.0 km) */}
            {locationStatus === "out_of_range" && !isManualVerified && (
              <div className="w-full flex flex-col items-center gap-[5px]">
                <div className="w-full px-[12px] py-[7px] rounded-[16px] bg-[#FFF2F0]/90 border border-[#D9534F]/30 text-center">
                  <p className="text-[11.5px] font-medium text-[#A94442] leading-[15px]">
                    Outside 2 km Delivery Zone ({userDistance} km away). Delivery is currently limited to Barsha Heights.
                  </p>
                </div>
                <div className="flex items-center gap-[12px] text-[11.5px]">
                  <button
                    type="button"
                    onClick={checkLocation}
                    className="text-[#165F52] font-medium underline cursor-pointer active:opacity-70"
                  >
                    Re-check Location
                  </button>
                  <span className="text-[rgba(0,0,0,0.25)]">•</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsManualVerified(true);
                      setLocationStatus("eligible");
                    }}
                    className="text-[#165F52] font-medium underline cursor-pointer active:opacity-70"
                  >
                    I&apos;m inside Barsha Heights
                  </button>
                </div>
              </div>
            )}

            {/* State 4: Denied / Unavailable */}
            {locationStatus === "denied" && !isManualVerified && (
              <div className="w-full flex flex-col items-center gap-[4px]">
                <div className="w-full px-[12px] py-[6px] rounded-[16px] bg-black/5 flex items-center justify-between gap-[8px]">
                  <span className="text-[11.5px] text-[#555555] leading-tight">
                    Location access needed to verify 2 km delivery zone
                  </span>
                  <button
                    type="button"
                    onClick={checkLocation}
                    className="text-[11.5px] text-[#165F52] font-medium underline shrink-0 cursor-pointer active:opacity-70"
                  >
                    Allow Location
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsManualVerified(true);
                    setLocationStatus("eligible");
                  }}
                  className="text-[11px] italic text-[#165F52] hover:underline cursor-pointer"
                >
                  Testing or no GPS? Click here to confirm you&apos;re in Barsha Heights
                </button>
              </div>
            )}
          </div>

          {/* Bottom Dual Action Buttons (mt-auto w-full px-[16px] py-[10px] flex flex-col gap-[10px]) */}
          <div className="mt-auto w-full px-[16px] py-[10px] flex flex-col gap-[10px]">
            {/* Primary Button: Confirm Order */}
            <button
              onClick={handleConfirmOrder}
              disabled={isOrderBlocked}
              className={`w-full h-[39px] rounded-[20px] flex items-center justify-center text-[16px] font-medium leading-[19px] text-[#FFFFFF] transition-all ${
                isOrderBlocked
                  ? "opacity-45 cursor-not-allowed pointer-events-none"
                  : "cursor-pointer active:scale-95 shadow-md"
              }`}
              style={{
                background: "linear-gradient(180deg, #32433B 0%, #2D483B 100%)",
                boxShadow: isOrderBlocked ? "none" : "inset 0px 4px 4px #63766D",
              }}
            >
              Confirm Order
            </button>

            {/* Secondary Button: Add Items */}
            <button
              onClick={handleAddItems}
              className="w-full h-[39px] rounded-[20px] bg-[#FFFFFF] text-[#165F52] text-[16px] font-medium leading-[19px] flex items-center justify-center cursor-pointer active:scale-95 transition-transform shadow-xs"
            >
              Add Items
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default DeliveryDetailsModal;
