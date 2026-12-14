"use client";

import React from "react";
import { useOrder } from "@/context/OrderContext";

interface AddOrStepperButtonProps {
  dishId: string;
  title: string;
  price: number | string;
  serves?: string;
  image?: string;
  variant?: "grid" | "row";
  textSizeClass?: string;
  disabled?: boolean;
  disabledLabel?: string;
}

/**
 * Renders the "Add" pill button when dish quantity is 0, and morphs into an
 * iOS segmented `- | qty | +` stepper synced two-way with OrderContext when > 0.
 */
export function AddOrStepperButton({
  dishId,
  title,
  price,
  serves = "2 People",
  image,
  variant = "grid",
  textSizeClass = "text-[16px]",
  disabled = false,
  disabledLabel = "Sold Out",
}: AddOrStepperButtonProps) {
  const { getDishQuantity, addItem, incrementDish, decrementDish } = useOrder();
  const quantity = getDishQuantity(dishId);

  const widthClass = variant === "row" ? "flex-1" : "w-full";

  if (disabled) {
    return (
      <button
        type="button"
        disabled
        className={`${widthClass} h-[29px] py-[5px] px-[12px] rounded-[89px] bg-[#E5E7EB] flex items-center justify-center ${textSizeClass} font-medium leading-[19px] text-[#6B7280] cursor-not-allowed opacity-80 whitespace-nowrap`}
      >
        {disabledLabel}
      </button>
    );
  }

  if (quantity === 0) {
    return (
      <button
        type="button"
        onClick={() =>
          addItem({
            id: dishId,
            dishId,
            title,
            price,
            serves,
            image,
            quantity: 1,
          })
        }
        className={`${widthClass} h-[29px] py-[5px] px-[25px] rounded-[89px] bg-[#CCD9D3] hover:bg-[#bccac3] flex items-center justify-center ${textSizeClass} font-normal leading-[19px] text-[#32433B] cursor-pointer active:scale-95 transition-all duration-250 ease-[cubic-bezier(0.34,1.56,0.64,1)]`}
      >
        Add
      </button>
    );
  }

  return (
    <div
      className={`${widthClass} h-[29px] rounded-[89px] bg-[#CCD9D3] flex flex-row items-center justify-between overflow-hidden transition-all duration-250 ease-[cubic-bezier(0.34,1.56,0.64,1)]`}
    >
      <button
        type="button"
        onClick={() => decrementDish(dishId)}
        aria-label={`Decrease ${title} quantity`}
        className="flex-1 h-full flex items-center justify-center text-[#32433B] text-[18px] font-medium active:bg-black/10 active:scale-95 cursor-pointer select-none transition-transform"
      >
        -
      </button>

      <span className="w-[1px] h-[18px] bg-[#32433B]/20 shrink-0" aria-hidden="true" />

      <span className="px-[12px] h-full flex items-center justify-center text-[#021B17] text-[15px] font-semibold tabular-nums select-none">
        {quantity}
      </span>

      <span className="w-[1px] h-[18px] bg-[#32433B]/20 shrink-0" aria-hidden="true" />

      <button
        type="button"
        onClick={() => incrementDish(dishId)}
        aria-label={`Increase ${title} quantity`}
        className="flex-1 h-full flex items-center justify-center text-[#32433B] text-[18px] font-medium active:bg-black/10 active:scale-95 cursor-pointer select-none transition-transform"
      >
        +
      </button>
    </div>
  );
}
