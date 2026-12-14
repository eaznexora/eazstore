"use client";

import React, { useState } from "react";
import {
  Calendar,
  BookOpen,
  Sparkles,
  Info,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Share2,
} from "lucide-react";
import {
  TIMETABLE_FIRST_ASHRA,
  TIMETABLE_SECOND_ASHRA,
  TIMETABLE_THIRD_ASHRA,
  ASHRA_DATA,
  DAILY_DUAS,
  TimetableDay,
} from "@/data/ramadanData";
import { LiquidGlassCard } from "@/components/ui/LiquidGlassCard";

type ActiveTab = "timetable" | "daily-duas" | "ashrahs";

export const TimetableTabsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("timetable");
  const [currentAshraIndex, setCurrentAshraIndex] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const ashraTables: Record<number, TimetableDay[]> = {
    0: TIMETABLE_FIRST_ASHRA,
    1: TIMETABLE_SECOND_ASHRA,
    2: TIMETABLE_THIRD_ASHRA,
  };

  const currentAshraInfo = ASHRA_DATA[currentAshraIndex];
  const currentTableData = ashraTables[currentAshraIndex];

  const handlePrevAshra = () => {
    setCurrentAshraIndex((prev) => (prev > 0 ? prev - 1 : 2));
  };

  const handleNextAshra = () => {
    setCurrentAshraIndex((prev) => (prev < 2 ? prev + 1 : 0));
  };

  const handleCopyDua = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section className="px-4 mt-8">
      {/* Segmented Liquid Glass Pill Tab Switcher */}
      <div className="relative p-1.5 rounded-full bg-white/80 border border-[#E5EAE6] backdrop-blur-xl shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.9),0_6px_20px_rgba(11,59,43,0.06)] flex items-center justify-between mb-4">
        {[
          { id: "timetable", label: "Timetable", icon: Calendar },
          { id: "daily-duas", label: "Daily Duas", icon: BookOpen },
          { id: "ashrahs", label: "Duas of Ashrahs", icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ActiveTab)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-full text-[12px] font-semibold transition-all duration-300 ${
                isActive
                  ? "bg-emerald-900 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_12px_rgba(11,59,43,0.25)]"
                  : "text-emerald-900/70 hover:text-emerald-950 hover:bg-cream-100/60"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-gold-400" : "text-emerald-800/60"}`} />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Timetable */}
      {activeTab === "timetable" && (
        <LiquidGlassCard
          variant="cream"
          className="rounded-3xl p-4 sm:p-5 border border-[#E5EAE6] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.85),0_12px_32px_rgba(11,59,43,0.06)]"
        >
          {/* Ashra Header with info icon & arrows */}
          <div className="flex items-center justify-between pb-3.5 border-b border-[#EBEFEA] mb-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-emerald-900/10 text-emerald-900">
                <Info className="w-3.5 h-3.5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-emerald-950 flex items-center gap-2">
                  <span>{currentAshraInfo.name}</span>
                  <span className="text-[11px] font-sans font-medium text-gold-700 bg-gold-400/15 px-2 py-0.5 rounded-full">
                    {currentAshraInfo.theme.split(" ")[2] || currentAshraInfo.theme}
                  </span>
                </h3>
                <p className="text-[10.5px] text-emerald-800/70 font-medium">
                  {currentAshraInfo.daysRange} • {currentAshraInfo.datesRange}
                </p>
              </div>
            </div>

            {/* Left / Right Arrow Controls */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrevAshra}
                aria-label="Previous Ashra"
                className="flex items-center justify-center w-7 h-7 rounded-full bg-white border border-[#DEE5E0] text-emerald-900 hover:bg-cream-100 active:scale-95 transition-all shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextAshra}
                aria-label="Next Ashra"
                className="flex items-center justify-center w-7 h-7 rounded-full bg-white border border-[#DEE5E0] text-emerald-900 hover:bg-cream-100 active:scale-95 transition-all shadow-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Clean 5-Column Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5EAE6] text-[10.5px] font-bold text-emerald-900/60 uppercase tracking-wider">
                  <th className="py-2 px-1 text-center">Ramadan</th>
                  <th className="py-2 px-2">Date</th>
                  <th className="py-2 px-1">Day</th>
                  <th className="py-2 px-2 text-right">Sehri</th>
                  <th className="py-2 px-2 text-right">Iftar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F4F1] text-[12px]">
                {currentTableData.map((row) => (
                  <tr
                    key={row.dayNumber}
                    className={`transition-colors ${
                      row.isToday
                        ? "bg-emerald-900/5 font-semibold"
                        : "hover:bg-cream-50"
                    }`}
                  >
                    <td className="py-2.5 px-1 text-center">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] ${
                          row.isToday
                            ? "bg-emerald-900 text-white font-bold shadow-sm"
                            : "text-emerald-950 font-medium bg-cream-200/60"
                        }`}
                      >
                        {row.dayNumber}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-emerald-950 font-medium whitespace-nowrap">
                      {row.date}
                    </td>
                    <td className="py-2.5 px-1 text-emerald-800/70 whitespace-nowrap">
                      {row.dayOfWeek}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-medium text-emerald-900 whitespace-nowrap">
                      {row.sehri}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-bold text-emerald-950 whitespace-nowrap">
                      <span className="text-emerald-950 bg-emerald-100/60 px-1.5 py-0.5 rounded">
                        {row.iftar}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Timetable Sub-note */}
          <div className="pt-3 mt-2 border-t border-[#EAEFEA] flex items-center justify-between text-[11px] text-emerald-800/60">
            <span>* Dubai Islamic Affairs (IACAD) standard timings</span>
            <span className="font-semibold text-gold-700">GST (+04:00)</span>
          </div>
        </LiquidGlassCard>
      )}

      {/* Tab 2: Daily Duas */}
      {activeTab === "daily-duas" && (
        <div className="space-y-3">
          {DAILY_DUAS.map((dua) => (
            <LiquidGlassCard
              key={dua.id}
              variant="cream"
              className="rounded-3xl p-4 sm:p-5 border border-[#E5EAE6] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.85),0_8px_20px_rgba(11,59,43,0.05)]"
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#EBEFEA]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-gold-500" />
                  <h3 className="font-serif font-bold text-sm text-emerald-950">
                    {dua.title}
                  </h3>
                </div>
                <button
                  onClick={() =>
                    handleCopyDua(
                      dua.id,
                      `${dua.title}\n${dua.arabic}\n${dua.transliteration}\n"${dua.english}"`
                    )
                  }
                  className="p-1.5 rounded-full bg-white hover:bg-cream-100 border border-[#DEE5E0] text-emerald-800 transition-colors shadow-sm"
                  aria-label="Copy Dua"
                >
                  {copiedId === dua.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-emerald-800" />
                  )}
                </button>
              </div>

              <div className="rounded-xl bg-gradient-to-b from-[#FAF8F3] to-[#F5EFE3] border border-gold-500/25 p-3.5 text-right my-2">
                <p className="font-arabic text-lg sm:text-xl font-bold text-emerald-950 leading-loose">
                  {dua.arabic}
                </p>
                <p className="text-[11.5px] italic text-emerald-900/80 font-medium mt-1 text-left">
                  {dua.transliteration}
                </p>
              </div>

              <p className="text-[12.5px] text-emerald-950/90 font-serif leading-relaxed mt-2">
                &ldquo;{dua.english}&rdquo;
              </p>

              <div className="flex items-center justify-between text-[10.5px] text-emerald-800/70 pt-2.5 mt-2 border-t border-[#EEF3EF]">
                <span className="font-semibold text-gold-700">{dua.reference}</span>
                <span>{dua.occasion}</span>
              </div>
            </LiquidGlassCard>
          ))}
        </div>
      )}

      {/* Tab 3: Duas of Ashrahs */}
      {activeTab === "ashrahs" && (
        <div className="space-y-4">
          {ASHRA_DATA.map((ashra) => (
            <LiquidGlassCard
              key={ashra.number}
              variant="cream"
              className="rounded-3xl p-5 border border-[#E5EAE6] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.85),0_10px_24px_rgba(11,59,43,0.06)]"
            >
              {/* Ashra Badge & Theme */}
              <div className="flex items-center justify-between pb-3 border-b border-[#EBEFEA] mb-3">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-7 h-7 rounded-full bg-emerald-900 text-gold-400 font-bold text-xs">
                    {ashra.number}
                  </span>
                  <div>
                    <h3 className="font-serif font-bold text-base text-emerald-950">
                      {ashra.name}
                    </h3>
                    <p className="text-[11px] font-semibold text-gold-700">
                      {ashra.theme}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10.5px] font-medium text-emerald-800/70 block">
                    {ashra.daysRange}
                  </span>
                  <span className="text-[10px] text-emerald-800/60 block">
                    {ashra.datesRange}
                  </span>
                </div>
              </div>

              {/* Calligraphy Container */}
              <div className="relative rounded-2xl bg-gradient-to-b from-[#FAF8F3] to-[#F5EFE3] border border-gold-500/30 p-4 text-center my-3">
                <p className="font-arabic text-xl sm:text-2xl font-bold text-emerald-950 leading-loose">
                  {ashra.arabicDua}
                </p>
                <p className="text-[11.5px] italic text-emerald-900/80 font-medium mt-1">
                  {ashra.transliteration}
                </p>
              </div>

              {/* Translation & Meaning */}
              <div className="space-y-2 mt-3 text-center">
                <p className="text-[13px] font-serif font-medium text-emerald-950/90 leading-relaxed">
                  &ldquo;{ashra.englishTranslation}&rdquo;
                </p>
                <p className="text-[11.5px] text-emerald-800/75 leading-normal">
                  {ashra.meaning}
                </p>
              </div>

              {/* Virtue Quote */}
              <div className="mt-3 pt-2.5 border-t border-[#EEF2EF] text-[11px] italic text-emerald-900/70 text-center">
                {ashra.virtue}
              </div>
            </LiquidGlassCard>
          ))}
        </div>
      )}
    </section>
  );
};

export default TimetableTabsSection;
