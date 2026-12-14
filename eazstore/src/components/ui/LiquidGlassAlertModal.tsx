"use client";

import React from "react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

export interface LiquidGlassAlertProps {
  isOpen: boolean;
  title: string;
  items: string[];
  secondaryLabel: string;
  onSecondaryAction: () => void;
  primaryLabel: string;
  onPrimaryAction: () => void;
  onClose?: () => void;
}

export const LiquidGlassAlertModal: React.FC<LiquidGlassAlertProps> = ({
  isOpen,
  title,
  items,
  secondaryLabel,
  onSecondaryAction,
  primaryLabel,
  onPrimaryAction,
  onClose,
}) => {
  useBodyScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose || onSecondaryAction}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-[2px] p-4 select-none touch-none overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Glass Container (w-[300px] min-h-[206px] p-[14px] rounded-[34px]) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="ios-alert-spring w-[300px] min-h-[206px] p-[14px] rounded-[34px] flex flex-col justify-between gap-[10px] relative overflow-hidden"
        style={{
          background:
            "linear-gradient(0deg, rgba(191, 191, 191, 0.1), rgba(191, 191, 191, 0.1)), rgba(255, 255, 255, 0.72)",
          backdropFilter: "blur(22px) saturate(160%)",
          WebkitBackdropFilter: "blur(22px) saturate(160%)",
          boxShadow:
            "1.25px 0px 0px -0.75px #DBDBDB, -1.25px 0px 0px -0.75px #DBDBDB, 0px 0px 0px 0.5px #DBDBDB, 0px 8px 48px rgba(0, 0, 0, 0.25), inset 0px 24px 12px -22px rgba(40, 40, 40, 0.25), inset 0px -24px 12px -22px rgba(40, 40, 40, 0.25)",
        }}
      >
        {/* Title & Item List Stack */}
        <div className="w-full pt-[8px] px-[8px] pb-[18px] flex flex-col items-start gap-[10px]">
          <h3 className="text-[17px] font-normal leading-[22px] tracking-[-0.43px] text-[#000000]">
            {title}
          </h3>

          <div className="w-full flex flex-col items-start gap-[2px]">
            {items.map((line, index) => (
              <p
                key={index}
                className="text-[17px] font-normal leading-[22px] tracking-[-0.43px] text-[#000000] break-words w-full"
              >
                {line}
              </p>
            ))}
          </div>
        </div>

        {/* Bottom Dual Pill Buttons (w-full h-[48px] flex flex-row items-center gap-[8px]) */}
        <div className="w-full h-[48px] flex flex-row items-center gap-[8px]">
          {/* Left Secondary Pill */}
          <button
            type="button"
            onClick={onSecondaryAction}
            className="flex-1 h-[48px] px-[12px] rounded-[100px] bg-[#CCD9D3] flex items-center justify-center text-[16px] sm:text-[17px] font-medium tracking-[-0.43px] text-[#000000] cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
          >
            {secondaryLabel}
          </button>

          {/* Right Primary Teal Pill */}
          <button
            type="button"
            onClick={onPrimaryAction}
            className="flex-1 h-[48px] px-[12px] rounded-[100px] flex items-center justify-center text-[16px] sm:text-[17px] font-medium tracking-[-0.43px] text-[#FFFFFF] cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
            style={{
              background: "linear-gradient(180deg, #1BB29E 0%, #016766 100%)",
            }}
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LiquidGlassAlertModal;
