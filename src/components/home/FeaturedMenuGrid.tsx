"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ShoppingBag, Eye, Users, Star, ArrowRight, X, Phone, MapPin } from "lucide-react";
import { FEATURED_KITS_AND_DISHES, DishItem, RESTAURANT_INFO } from "@/data/ramadanData";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

export const FeaturedMenuGrid: React.FC = () => {
  const [selectedDish, setSelectedDish] = useState<DishItem | null>(null);

  useBodyScrollLock(!!selectedDish);

  const handleOrder = (dish: DishItem) => {
    const text = encodeURIComponent(
      `*New Order — Qissa Restaurant & Grill*\n\n• 1x ${dish.title} (${dish.price})\n\n*Total:* ${dish.price} (Free Barsha Heights Delivery)`
    );
    window.open(`https://wa.me/971544243690?text=${text}`, "_blank");
  };

  const handleViewAllMenu = () => {
    const text = encodeURIComponent(
      `Assalam Alaikum, please send me the complete Qissa Ramadan dining & catering menu.`
    );
    window.open(
      `https://wa.me/${RESTAURANT_INFO.whatsapp.replace(/[^0-9]/g, "")}?text=${text}`,
      "_blank"
    );
  };

  return (
    <section id="featured-menu" className="px-4 mt-8 pb-12">
      {/* Section Title */}
      <div className="mb-4">
        <h2 className="font-serif font-bold text-lg text-emerald-950 tracking-tight">
          Featured Ramadan Feasts
        </h2>
        <p className="text-[11.5px] text-emerald-800/70 font-medium">
          Handcrafted family kits & royal charcoal signatures
        </p>
      </div>

      {/* 2x2 Grid Cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {FEATURED_KITS_AND_DISHES.map((item) => (
          <LiquidGlassCard
            key={item.id}
            variant="cream"
            interactive
            className="rounded-3xl p-3 flex flex-col justify-between border border-[#E5EAE6] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.85),0_8px_20px_rgba(11,59,43,0.06)]"
          >
            <div>
              {/* Image with Tag & Serves Badge */}
              <div className="relative w-full h-32 rounded-2xl overflow-hidden bg-cream-200 mb-2.5">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 480px) 200px, 240px"
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

                {/* Popular / Tag Pill */}
                <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-emerald-950/85 backdrop-blur-md border border-white/20 text-[9px] font-semibold tracking-wider text-gold-300">
                  {item.tag}
                </div>

                {/* Serves Pill if available */}
                {item.serves && (
                  <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[8.5px] font-medium text-cream-100">
                    <Users className="w-2.5 h-2.5 text-gold-400" />
                    <span>{item.serves}</span>
                  </div>
                )}
              </div>

              {/* Title & Price */}
              <h3 className="font-serif font-bold text-[13.5px] text-emerald-950 leading-snug line-clamp-1 mb-0.5">
                {item.title}
              </h3>

              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-[12.5px] text-gold-700">
                  {item.price}
                </span>
                <div className="flex items-center gap-0.5 text-[10px] text-emerald-900 font-semibold">
                  <Star className="w-2.5 h-2.5 text-gold-500 fill-gold-500" />
                  <span>{item.rating}</span>
                </div>
              </div>

              {/* 3-Line Description */}
              <p className="text-[10.5px] leading-relaxed text-emerald-900/75 line-clamp-3 mb-3">
                {item.description}
              </p>
            </div>

            {/* Action Buttons: "View" pill button + "Order Now" dark green button */}
            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[#EEF2EE]">
              <button
                onClick={() => setSelectedDish(item)}
                className="inline-flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-full bg-white hover:bg-cream-100 text-emerald-950 text-[11px] font-semibold border border-[#DEE5E0] shadow-sm transition-all"
              >
                <Eye className="w-3 h-3 text-emerald-700" />
                <span>View</span>
              </button>

              <button
                onClick={() => handleOrder(item)}
                className="inline-flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-full bg-emerald-900 hover:bg-emerald-850 text-white text-[11px] font-semibold shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_3px_8px_rgba(11,59,43,0.2)] active:scale-95 transition-all"
              >
                <ShoppingBag className="w-3 h-3 text-gold-400" />
                <span>Order</span>
              </button>
            </div>
          </LiquidGlassCard>
        ))}
      </div>

      {/* Full-width dark emerald pill CTA button at bottom */}
      <button
        onClick={handleViewAllMenu}
        className="group w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-[#0B3B2B] via-[#124E3B] to-[#0B3B2B] hover:brightness-110 text-white font-bold text-[13.5px] tracking-wide flex items-center justify-center gap-2.5 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.35),0_12px_28px_rgba(11,59,43,0.35)] active:scale-[0.99] transition-all"
      >
        <span>View Our Complete Menu</span>
        <ArrowRight className="w-4 h-4 text-gold-400 group-hover:translate-x-1 transition-transform" />
      </button>

      {/* Footer Branding & Location Card */}
      <div className="mt-8 pt-6 border-t border-[#E5EAE6] text-center">
        <p className="font-serif font-bold text-sm tracking-widest text-emerald-950 uppercase mb-1">
          {RESTAURANT_INFO.name}
        </p>
        <p className="text-[11.5px] text-emerald-800/80 mb-3">
          {RESTAURANT_INFO.tagline}
        </p>

        <div className="inline-flex items-center gap-3 text-[11px] text-emerald-900/70 font-medium bg-cream-200/60 px-3.5 py-1.5 rounded-full border border-[#DEE5E0] mb-4">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-gold-600" />
            <span>Dubai, UAE</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Phone className="w-3 h-3 text-gold-600" />
            <span>{RESTAURANT_INFO.phone}</span>
          </span>
        </div>

        <p className="text-[10px] text-emerald-900/50">
          © 1448 / 2027 Qissa Restaurant & Grill. All rights reserved. 100% Halal Certified.
        </p>
      </div>

      {/* Detail Quick View Modal */}
      {selectedDish && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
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

            <div className="flex items-center justify-between mb-1">
              <h3 className="font-serif text-lg font-bold text-emerald-950">
                {selectedDish.title}
              </h3>
              <span className="font-bold text-base text-gold-700">
                {selectedDish.price}
              </span>
            </div>

            {selectedDish.serves && (
              <p className="text-[11px] font-medium text-emerald-700 mb-2">
                {selectedDish.serves}
              </p>
            )}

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

export default FeaturedMenuGrid;
