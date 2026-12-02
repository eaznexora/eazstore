"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, Star, ShoppingBag, Eye, X } from "lucide-react";
import { RAMADAN_SPECIAL_ITEMS, DishItem } from "@/data/ramadanData";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

export const RamadanSpecialCarousel: React.FC = () => {
  const [selectedDish, setSelectedDish] = useState<DishItem | null>(null);

  useBodyScrollLock(!!selectedDish);

  const handleOrder = (dish: DishItem) => {
    const message = encodeURIComponent(
      `*New Order — Qissa Restaurant & Grill*\n\n• 1x ${dish.title} (${dish.price})\n\n*Total:* ${dish.price} (Free Barsha Heights Delivery)`
    );
    window.open(`https://wa.me/971544243690?text=${message}`, "_blank");
  };

  return (
    <section className="mt-7">
      {/* Section Header */}
      <div className="flex items-center justify-between px-5 mb-3.5">
        <div>
          <h2 className="text-[17px] font-bold text-emerald-950 tracking-tight font-serif">
            Ramadan Special
          </h2>
          <p className="text-[11.5px] text-emerald-800/70 font-medium">
            Live charcoal grills & festive delicacies
          </p>
        </div>

        <a
          href="#featured-menu"
          className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-850 hover:text-emerald-950 transition-colors"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Horizontal Scrollable Carousel */}
      <div className="flex gap-3.5 overflow-x-auto no-scrollbar px-4 pb-3 snap-x snap-mandatory">
        {RAMADAN_SPECIAL_ITEMS.map((dish) => (
          <div
            key={dish.id}
            className="shrink-0 w-[240px] sm:w-[260px] snap-start"
          >
            <LiquidGlassCard
              variant="cream"
              interactive
              className="rounded-3xl p-3 h-full flex flex-col justify-between border border-[#E5EAE6] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.85),0_8px_20px_rgba(11,59,43,0.06)]"
            >
              <div>
                {/* Image & Badges */}
                <div className="relative w-full h-36 rounded-2xl overflow-hidden bg-cream-200 mb-3">
                  <Image
                    src={dish.image}
                    alt={dish.title}
                    fill
                    sizes="(max-width: 480px) 260px, 300px"
                    className="object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

                  {/* Tag Pill */}
                  <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-emerald-950/80 backdrop-blur-md border border-white/20 text-[10px] font-semibold tracking-wide text-gold-300">
                    {dish.tag}
                  </div>

                  {/* Rating Pill */}
                  <div className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10.5px] font-bold text-white">
                    <Star className="w-3 h-3 text-gold-400 fill-gold-400" />
                    <span>{dish.rating}</span>
                  </div>
                </div>

                {/* Title & Price */}
                <div className="flex items-start justify-between gap-1 mb-1">
                  <h3 className="font-serif font-bold text-[15px] text-emerald-950 leading-snug">
                    {dish.title}
                  </h3>
                  <span className="font-bold text-[13px] text-gold-700 shrink-0">
                    {dish.price}
                  </span>
                </div>

                {/* Short 2-Line Description */}
                <p className="text-[11.5px] leading-relaxed text-emerald-900/75 line-clamp-2 mb-3">
                  {dish.description}
                </p>
              </div>

              {/* Action Buttons: Dark Emerald "Order" + Light "View" */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EEF2EE]">
                <button
                  onClick={() => setSelectedDish(dish)}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-full bg-white hover:bg-cream-100 text-emerald-950 text-[11.5px] font-semibold border border-[#DEE5E0] shadow-sm transition-all"
                >
                  <Eye className="w-3.5 h-3.5 text-emerald-700" />
                  <span>View</span>
                </button>

                <button
                  onClick={() => handleOrder(dish)}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-full bg-emerald-900 hover:bg-emerald-850 text-white text-[11.5px] font-semibold shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_10px_rgba(11,59,43,0.2)] active:scale-95 transition-all"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-gold-400" />
                  <span>Order</span>
                </button>
              </div>
            </LiquidGlassCard>
          </div>
        ))}
      </div>

      {/* Dish Quick-View Modal */}
      {selectedDish && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity"
        >
          <div className="relative w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-white/60 overflow-hidden">
            <button
              onClick={() => setSelectedDish(null)}
              className="absolute top-3 right-3 z-10 flex items-center justify-center w-8 h-8 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative w-full h-48 rounded-2xl overflow-hidden mb-4">
              <Image
                src={selectedDish.image}
                alt={selectedDish.title}
                fill
                className="object-cover"
              />
              <div className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-black/60 text-[11px] font-semibold text-gold-400">
                {selectedDish.tag}
              </div>
            </div>

            <div className="flex items-center justify-between mb-2">
              <h3 className="font-serif text-lg font-bold text-emerald-950">
                {selectedDish.title}
              </h3>
              <span className="font-bold text-base text-gold-700">
                {selectedDish.price}
              </span>
            </div>

            <p className="text-[12.5px] text-emerald-900/80 leading-relaxed mb-5">
              {selectedDish.description}
            </p>

            <button
              onClick={() => {
                handleOrder(selectedDish);
                setSelectedDish(null);
              }}
              className="w-full py-3 rounded-full bg-emerald-900 hover:bg-emerald-850 text-white font-semibold text-[13px] tracking-wide flex items-center justify-center gap-2 shadow-lg"
            >
              <ShoppingBag className="w-4 h-4 text-gold-400" />
              <span>Order via WhatsApp ({selectedDish.price})</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default RamadanSpecialCarousel;
