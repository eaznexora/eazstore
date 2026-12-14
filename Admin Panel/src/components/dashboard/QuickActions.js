"use client";

import { useState } from "react";
import Link from "next/link";
import AddCategoryModal from "@/components/modals/AddCategoryModal";
import { adminAssetPath } from "@/lib/api";

const QUICK_ACTIONS = [
  {
    id: "add-dish",
    line1: "Add a",
    line2: "Dish",
    icon: adminAssetPath("/icons/add a dish.svg"),
    iconClass: "w-[27px] h-[27px]",
    href: "/menu/add",
  },
  {
    id: "add-category",
    line1: "Add a",
    line2: "Category",
    icon: adminAssetPath("/icons/category.svg"),
    iconClass: "w-[26px] h-[26px]",
    modal: "category",
  },
  {
    id: "add-special",
    line1: "Add Today\u2019s",
    line2: "Special",
    icon: adminAssetPath("/icons/special.svg"),
    iconClass: "w-[28px] h-[28px]",
    href: "/special-items",
  },
  {
    id: "update-banner",
    line1: "Update",
    line2: "Banner",
    icon: adminAssetPath("/icons/banner.svg"),
    iconClass: "w-[24px] h-[24px]",
    href: "/banners",
  },
];

export default function QuickActions({ onDataChange }) {
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  return (
    <>
      <section className="mt-[11px] md:mt-0 w-full flex flex-col gap-[11px]">
        <h2 className="w-full h-[22px] font-medium text-[18px] leading-[22px] text-black">
          Quick Actions
        </h2>

        <div className="w-full h-[94.5px] flex flex-row gap-[7px]">
          {QUICK_ACTIONS.map((action) => {
            const cardContent = (
              <>
                <div className="h-[28px] flex items-center justify-center shrink-0">
                  <img
                    src={action.icon}
                    alt={`${action.line1} ${action.line2}`}
                    className={`${action.iconClass} object-contain`}
                  />
                </div>

                <span className="w-[83.5px] h-[34px] font-normal text-[14px] leading-[17px] text-center text-black">
                  {action.line1}
                  <br />
                  {action.line2}
                </span>
              </>
            );

            const sharedClass =
              "box-border flex-1 min-w-0 h-[94.5px] px-[5px] py-[15px] gap-[7px] flex flex-col items-center justify-start rounded-[20px] cursor-pointer active:scale-[0.97] transition-transform";
            const sharedStyle = {
              background:
                "linear-gradient(180deg, #E5E5E5 0%, #E7E7E7 53.85%, #F0EEEE 100%)",
            };

            if (action.href) {
              return (
                <Link
                  key={action.id}
                  href={action.href}
                  style={sharedStyle}
                  className={sharedClass}
                >
                  {cardContent}
                </Link>
              );
            }

            return (
              <button
                key={action.id}
                type="button"
                onClick={() => {
                  if (action.modal === "category") setIsCategoryModalOpen(true);
                }}
                style={sharedStyle}
                className={sharedClass}
              >
                {cardContent}
              </button>
            );
          })}
        </div>
      </section>

      <AddCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onCreated={() => onDataChange?.()}
      />
    </>
  );
}
