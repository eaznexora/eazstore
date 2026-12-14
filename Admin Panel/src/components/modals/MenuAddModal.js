"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { adminAssetPath } from "@/lib/api";

export default function MenuAddModal({
  isOpen,
  onClose,
  onAddCategory,
  onBulkUpload,
}) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setIsMounted(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    } else if (isMounted) {
      setIsVisible(false);
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = setTimeout(() => {
        setIsMounted(false);
        closeTimerRef.current = null;
      }, 200);
    }
  }, [isOpen, isMounted]);

  useEffect(() => {
    if (isMounted) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMounted, onClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!isMounted) return null;

  return (
    <div
      onClick={onClose}
      style={{
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? "auto" : "none",
        transition: "opacity 0.25s ease",
      }}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/15 px-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-modal-title"
        onClick={(e) => e.stopPropagation()}
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "scale(1)" : "scale(0.88)",
          transition: isVisible
            ? "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease-out"
            : "transform 0.2s cubic-bezier(0.4, 0, 1, 1), opacity 0.16s ease-in",
        }}
        className="w-[314px] rounded-[34px] py-[10px] flex flex-col relative overflow-hidden bg-white/75 backdrop-blur-2xl shadow-[1.25px_0px_0px_-0.75px_#DBDBDB,-1.25px_0px_0px_-0.75px_#DBDBDB,0px_0px_0px_0.5px_#DBDBDB,0px_8px_48px_rgba(0,0,0,0.25),inset_0px_40px_10px_-40px_rgba(40,40,40,0.35),inset_0px_-40px_10px_-40px_rgba(40,40,40,0.35)]"
      >
        {/* Header Row */}
        <div className="px-4 h-[50px] flex items-center justify-between">
          <h2
            id="add-modal-title"
            className="text-[17px] font-medium text-[#021B17]"
          >
            Add
          </h2>

          <button
            type="button"
            aria-label="Close add modal"
            onClick={onClose}
            className="w-[50px] h-[50px] rounded-full bg-[#6D6D77]/30 flex items-center justify-center hover:bg-[#6D6D77]/40 transition-colors cursor-pointer active:scale-[0.96]"
          >
            <img
              src={adminAssetPath("/icons/buttons/cross.svg")}
              alt="Close"
              className="w-[17px] h-[17px] object-contain"
            />
          </button>
        </div>

        {/* Subtitle / Description Row */}
        <div className="px-4 py-1.5">
          <p className="text-[16px] leading-[22px] tracking-[-0.43px] text-black font-normal">
            A message should be a short, complete sentence.
          </p>
        </div>

        {/* Stacked Action Buttons */}
        <div className="px-4 pt-4 pb-1 flex flex-col gap-[6px]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onAddCategory?.();
            }}
            className="w-full h-[39px] rounded-[20px] text-[16px] font-medium flex items-center justify-center transition-transform active:scale-[0.98] bg-[#34C759] hover:bg-[#2DB84E] text-white cursor-pointer"
          >
            Add a New Category
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              router.push("/menu/add");
            }}
            className="w-full h-[39px] rounded-[20px] text-[16px] font-medium flex items-center justify-center transition-transform active:scale-[0.98] bg-[#0088FF] hover:bg-[#0077E6] text-white cursor-pointer"
          >
            Add a New Dish
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onBulkUpload?.();
            }}
            className="w-full h-[39px] rounded-[20px] text-[16px] font-medium flex items-center justify-center transition-transform active:scale-[0.98] bg-[#D1DBD6] hover:bg-[#C3CFC9] text-[#252727] cursor-pointer"
          >
            Bulk Upload
          </button>
        </div>
      </div>
    </div>
  );
}
