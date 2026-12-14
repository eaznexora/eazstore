"use client";

import React from "react";
import { Sparkles, Utensils, Moon, Gift } from "lucide-react";
import { RESTAURANT_INFO } from "@/data/ramadanData";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";

export const SpecialOffersBanner: React.FC = () => {
  const whatsappUrl = `https://wa.me/${RESTAURANT_INFO.whatsapp.replace(
    /[^0-9]/g,
    ""
  )}?text=${encodeURIComponent(
    "Assalam Alaikum, I would like to order from the Ramadan Special Offers (Iftar & Sehri Kits) from Qissa Restaurant."
  )}`;

  return (
    <section className="px-4 mt-8">
      <LiquidGlassCard
        variant="emerald"
        className="rounded-3xl p-6 relative overflow-hidden text-white border border-emerald-600/40 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.35),0_18px_40px_-8px_rgba(6,31,23,0.45)]"
      >
        {/* Decorative Background Glows */}
        <div
          className="pointer-events-none absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-gold-500/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-10 -top-10 w-44 h-44 rounded-full bg-emerald-400/15 blur-3xl"
          aria-hidden="true"
        />

        {/* Header Tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-gold-300 text-[11px] font-semibold tracking-wider uppercase mb-3">
          <Sparkles className="w-3 h-3 text-gold-400" />
          <span>Exclusive Ramadan Feasts</span>
        </div>

        {/* Headline */}
        <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white mb-2 leading-snug">
          Ramadan Special Offers
        </h2>

        {/* Subtitle */}
        <p className="text-[12.5px] leading-relaxed text-cream-100/90 font-light mb-5 max-w-sm">
          Curated Iftar & Sehri Kits, signature dishes, and slow-roasted charcoal platters handcrafted for memorable family gatherings.
        </p>

        {/* 3 Value Proposition Pills */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          <div className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-center">
            <Utensils className="w-4 h-4 text-gold-300 mb-1" />
            <span className="text-[11px] font-semibold text-white tracking-wide">
              Iftar Kits
            </span>
            <span className="text-[9px] text-cream-100/70">Family boxes</span>
          </div>

          <div className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-center">
            <Moon className="w-4 h-4 text-gold-300 mb-1" />
            <span className="text-[11px] font-semibold text-white tracking-wide">
              Sehri Kits
            </span>
            <span className="text-[9px] text-cream-100/70">Pre-dawn energy</span>
          </div>

          <div className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-center">
            <Gift className="w-4 h-4 text-gold-300 mb-1" />
            <span className="text-[11px] font-semibold text-white tracking-wide">
              Special Offers
            </span>
            <span className="text-[9px] text-cream-100/70">Up to 20% off</span>
          </div>
        </div>

        {/* Action Button: Order Now on WhatsApp */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group w-full py-3.5 px-5 rounded-full bg-cream-50 hover:bg-white text-emerald-950 font-bold text-[13px] tracking-wide flex items-center justify-center gap-2.5 transition-all shadow-[inset_0_1.5px_1px_rgba(255,255,255,1),0_8px_20px_rgba(0,0,0,0.25)] hover:shadow-[0_10px_25px_rgba(212,175,55,0.4)] active:scale-[0.98]"
        >
          {/* WhatsApp Icon */}
          <div className="flex items-center justify-center w-5 h-5 rounded-full bg-[#25D366] text-white shadow-sm">
            <svg
              className="w-3.5 h-3.5 fill-current"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
            </svg>
          </div>
          <span>Order Now on WhatsApp</span>
        </a>
      </LiquidGlassCard>
    </section>
  );
};

export default SpecialOffersBanner;
