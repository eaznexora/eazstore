"use client";

import React, { useState } from "react";
import AboutTimetableModal from "@/components/home/AboutTimetableModal";

interface TimetableRow {
  ramadan: number;
  date: string;
  day: string;
  sehriTime: string;
  sehriPeriod: string;
  iftarTime: string;
  iftarPeriod: string;
}

const ASHRA_PAGES: {
  title: string;
  subtitle: string;
  theme: string;
  rows: TimetableRow[];
}[] = [
  {
    title: "First Ashra",
    subtitle: "Days of Mercy (Rehmat)",
    theme: "Days 1 – 10 • 8 Feb – 17 Feb 2027",
    rows: [
      { ramadan: 1, date: "8 Feb", day: "Mon", sehriTime: "05:04", sehriPeriod: "AM", iftarTime: "05:24", iftarPeriod: "PM" },
      { ramadan: 2, date: "9 Feb", day: "Tue", sehriTime: "05:04", sehriPeriod: "AM", iftarTime: "05:24", iftarPeriod: "PM" },
      { ramadan: 3, date: "10 Feb", day: "Wed", sehriTime: "05:04", sehriPeriod: "AM", iftarTime: "05:24", iftarPeriod: "PM" },
      { ramadan: 4, date: "11 Feb", day: "Thu", sehriTime: "05:04", sehriPeriod: "AM", iftarTime: "05:24", iftarPeriod: "PM" },
      { ramadan: 5, date: "12 Feb", day: "Fri", sehriTime: "05:04", sehriPeriod: "AM", iftarTime: "05:24", iftarPeriod: "PM" },
      { ramadan: 6, date: "13 Feb", day: "Sat", sehriTime: "05:04", sehriPeriod: "AM", iftarTime: "05:24", iftarPeriod: "PM" },
      { ramadan: 7, date: "14 Feb", day: "Sun", sehriTime: "05:04", sehriPeriod: "AM", iftarTime: "05:24", iftarPeriod: "PM" },
      { ramadan: 8, date: "15 Feb", day: "Mon", sehriTime: "05:04", sehriPeriod: "AM", iftarTime: "05:24", iftarPeriod: "PM" },
      { ramadan: 9, date: "16 Feb", day: "Tue", sehriTime: "05:04", sehriPeriod: "AM", iftarTime: "05:24", iftarPeriod: "PM" },
      { ramadan: 10, date: "17 Feb", day: "Wed", sehriTime: "05:04", sehriPeriod: "AM", iftarTime: "05:24", iftarPeriod: "PM" },
    ],
  },
  {
    title: "Second Ashra",
    subtitle: "Days of Forgiveness (Maghfirah)",
    theme: "Days 11 – 20 • 18 Feb – 27 Feb 2027",
    rows: [
      { ramadan: 11, date: "18 Feb", day: "Thu", sehriTime: "04:58", sehriPeriod: "AM", iftarTime: "05:28", iftarPeriod: "PM" },
      { ramadan: 12, date: "19 Feb", day: "Fri", sehriTime: "04:57", sehriPeriod: "AM", iftarTime: "05:29", iftarPeriod: "PM" },
      { ramadan: 13, date: "20 Feb", day: "Sat", sehriTime: "04:56", sehriPeriod: "AM", iftarTime: "05:30", iftarPeriod: "PM" },
      { ramadan: 14, date: "21 Feb", day: "Sun", sehriTime: "04:55", sehriPeriod: "AM", iftarTime: "05:30", iftarPeriod: "PM" },
      { ramadan: 15, date: "22 Feb", day: "Mon", sehriTime: "04:54", sehriPeriod: "AM", iftarTime: "05:31", iftarPeriod: "PM" },
      { ramadan: 16, date: "23 Feb", day: "Tue", sehriTime: "04:53", sehriPeriod: "AM", iftarTime: "05:32", iftarPeriod: "PM" },
      { ramadan: 17, date: "24 Feb", day: "Wed", sehriTime: "04:52", sehriPeriod: "AM", iftarTime: "05:32", iftarPeriod: "PM" },
      { ramadan: 18, date: "25 Feb", day: "Thu", sehriTime: "04:51", sehriPeriod: "AM", iftarTime: "05:33", iftarPeriod: "PM" },
      { ramadan: 19, date: "26 Feb", day: "Fri", sehriTime: "04:50", sehriPeriod: "AM", iftarTime: "05:34", iftarPeriod: "PM" },
      { ramadan: 20, date: "27 Feb", day: "Sat", sehriTime: "04:49", sehriPeriod: "AM", iftarTime: "05:34", iftarPeriod: "PM" },
    ],
  },
  {
    title: "Third Ashra",
    subtitle: "Salvation from Hellfire (Nijaat)",
    theme: "Days 21 – 30 • 28 Feb – 9 Mar 2027",
    rows: [
      { ramadan: 21, date: "28 Feb", day: "Sun", sehriTime: "04:48", sehriPeriod: "AM", iftarTime: "05:35", iftarPeriod: "PM" },
      { ramadan: 22, date: "1 Mar", day: "Mon", sehriTime: "04:47", sehriPeriod: "AM", iftarTime: "05:36", iftarPeriod: "PM" },
      { ramadan: 23, date: "2 Mar", day: "Tue", sehriTime: "04:46", sehriPeriod: "AM", iftarTime: "05:36", iftarPeriod: "PM" },
      { ramadan: 24, date: "3 Mar", day: "Wed", sehriTime: "04:45", sehriPeriod: "AM", iftarTime: "05:37", iftarPeriod: "PM" },
      { ramadan: 25, date: "4 Mar", day: "Thu", sehriTime: "04:44", sehriPeriod: "AM", iftarTime: "05:38", iftarPeriod: "PM" },
      { ramadan: 26, date: "5 Mar", day: "Fri", sehriTime: "04:43", sehriPeriod: "AM", iftarTime: "05:38", iftarPeriod: "PM" },
      { ramadan: 27, date: "6 Mar", day: "Sat", sehriTime: "04:41", sehriPeriod: "AM", iftarTime: "05:39", iftarPeriod: "PM" },
      { ramadan: 28, date: "7 Mar", day: "Sun", sehriTime: "04:40", sehriPeriod: "AM", iftarTime: "05:40", iftarPeriod: "PM" },
      { ramadan: 29, date: "8 Mar", day: "Mon", sehriTime: "04:39", sehriPeriod: "AM", iftarTime: "05:40", iftarPeriod: "PM" },
      { ramadan: 30, date: "9 Mar", day: "Tue", sehriTime: "04:38", sehriPeriod: "AM", iftarTime: "05:41", iftarPeriod: "PM" },
    ],
  },
];

export const AshraTimetableSection: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [showInfo, setShowInfo] = useState<boolean>(false);
  const [shared, setShared] = useState<boolean>(false);

  const activeAshra = ASHRA_PAGES[currentPage];

  const handlePrev = () => {
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : ASHRA_PAGES.length - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => (prev < ASHRA_PAGES.length - 1 ? prev + 1 : 0));
  };

  const handleShare = () => {
    const text = `*Qissa Ramadan Timetable - ${activeAshra.title} (${activeAshra.theme})*\nDubai, UAE Timings\n\nView complete timetable at: ${window.location.href}`;
    if (navigator.share) {
      navigator.share({ title: activeAshra.title, text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  return (
    <section id="timetable-section" className="relative mt-[16px] px-[16px] flex flex-col gap-[9px] select-none">
      {/* About Timetable Liquid Glass Popover */}
      <AboutTimetableModal
        isOpen={showInfo}
        onClose={() => setShowInfo(false)}
      />

      {/* A. Main Timetable Container */}
      <div className="w-full rounded-[25px] overflow-hidden shadow-sm border border-black/5">
        {/* 1. Top Dark Header Bar (h: 56px, px: 10px, bg: #32433B) */}
        <div className="h-[56px] px-[10px] bg-[#32433B] flex items-center justify-between">
          {/* Left Info Circle (36x36) */}
          <button
            onClick={() => setShowInfo(true)}
            aria-label="About timetable"
            className="w-[36px] h-[36px] rounded-full flex items-center justify-center active:scale-95 transition-transform"
            style={{
              background:
                "linear-gradient(180deg, rgba(229, 229, 229, 0.41) 0%, rgba(189, 246, 236, 0.41) 65%, rgba(255, 255, 255, 0.41) 100%)",
              border: "0.36px solid rgba(0, 0, 0, 0.07)",
              boxShadow:
                "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px 0.72px 0.72px #FFFFFF",
              backdropFilter: "blur(1.44px)",
              WebkitBackdropFilter: "blur(1.44px)",
            }}
          >
            <span className="text-[18px] font-medium text-white leading-none font-serif">
              i
            </span>
          </button>

          {/* Center Ashra Title */}
          <h2 className="text-[18px] font-medium text-white leading-none tracking-tight">
            {activeAshra.title}
          </h2>

          {/* Right Share Circle (36x36) */}
          <button
            onClick={handleShare}
            aria-label="Share timetable"
            className="w-[36px] h-[36px] rounded-full flex items-center justify-center active:scale-95 transition-transform"
            style={{
              background:
                "linear-gradient(180deg, rgba(229, 229, 229, 0.41) 0%, rgba(189, 246, 236, 0.41) 65%, rgba(255, 255, 255, 0.41) 100%)",
              border: "0.36px solid rgba(0, 0, 0, 0.07)",
              boxShadow:
                "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px 0.72px 0.72px #FFFFFF",
              backdropFilter: "blur(1.44px)",
              WebkitBackdropFilter: "blur(1.44px)",
            }}
          >
            <svg
              className="w-[17px] h-[17px] text-white stroke-current fill-none"
              viewBox="0 0 24 24"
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
        </div>

        {/* 2. Table Column Header Row (h: 36px, bg: #E6DECC) */}
        <div className="h-[36px] bg-[#E6DECC] flex items-center w-full px-[4px]">
          <span className="w-[58px] shrink-0 text-center text-[15px] sm:text-[16px] font-normal text-[#000000] leading-none whitespace-nowrap">
            Ramadan
          </span>
          <span className="flex-1 min-w-[70px] text-center text-[15px] sm:text-[16px] font-normal text-[#000000] leading-none whitespace-nowrap">
            Date
          </span>
          <span className="w-[52px] shrink-0 text-center text-[15px] sm:text-[16px] font-normal text-[#000000] leading-none whitespace-nowrap">
            Day
          </span>
          <span className="w-[82px] shrink-0 text-center text-[15px] sm:text-[16px] font-normal text-[#000000] leading-none whitespace-nowrap">
            Sehri
          </span>
          <span className="w-[82px] shrink-0 text-center text-[15px] sm:text-[16px] font-normal text-[#000000] leading-none whitespace-nowrap">
            Iftar
          </span>
        </div>

        {/* 3. 10 Zebra-Striped Timetable Rows */}
        <div className="w-full flex flex-col">
          {activeAshra.rows.map((row, idx) => {
            const isOdd = idx % 2 === 0; // index 0 is Row 1 (odd) -> #FFFFFF, index 1 is Row 2 (even) -> #E6DECC
            return (
              <div
                key={row.ramadan}
                className={`h-[36px] flex items-center w-full px-[4px] transition-colors ${
                  isOdd ? "bg-[#FFFFFF]" : "bg-[#E6DECC]"
                }`}
              >
                {/* Ramadan Number */}
                <span className="w-[58px] shrink-0 text-center text-[15px] sm:text-[16px] font-normal text-[#000000] leading-none whitespace-nowrap">
                  {row.ramadan}
                </span>

                {/* Date */}
                <span className="flex-1 min-w-[70px] text-center text-[15px] sm:text-[16px] font-normal text-[#000000] leading-none whitespace-nowrap">
                  {row.date}
                </span>

                {/* Day */}
                <span className="w-[52px] shrink-0 text-center text-[15px] sm:text-[16px] font-normal text-[#000000] leading-none whitespace-nowrap">
                  {row.day}
                </span>

                {/* Sehri Time */}
                <div className="w-[82px] shrink-0 text-center text-[15px] sm:text-[16px] font-normal text-[#000000] leading-none flex items-center justify-center whitespace-nowrap">
                  <span>{row.sehriTime}</span>
                  <span className="text-[11px] font-medium text-black/90 ml-[2px]">
                    {row.sehriPeriod}
                  </span>
                </div>

                {/* Iftar Time */}
                <div className="w-[82px] shrink-0 text-center text-[15px] sm:text-[16px] font-normal text-[#000000] leading-none flex items-center justify-center whitespace-nowrap">
                  <span>{row.iftarTime}</span>
                  <span className="text-[11px] font-medium text-black/90 ml-[2px]">
                    {row.iftarPeriod}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* B. Bottom Ashra Switcher & Dots Bar (h: 36px, flex row justify-between items-center) */}
      <div className="h-[36px] flex items-center justify-between px-[4px]">
        {/* Left Previous Arrow Circle (36x36) */}
        <button
          onClick={handlePrev}
          aria-label="Previous Ashra"
          className="w-[36px] h-[36px] rounded-full flex items-center justify-center active:scale-95 transition-transform"
          style={{
            background:
              "linear-gradient(180deg, rgba(229, 229, 229, 0.56) 0%, rgba(238, 239, 237, 0.56) 65%, rgba(255, 255, 255, 0.56) 100%)",
            border: "0.36px solid rgba(0, 0, 0, 0.07)",
            boxShadow:
              "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px 0.72px 0.72px #FFFFFF",
          }}
        >
          <svg
            className="w-[16px] h-[16px] text-[rgba(0,0,0,0.63)] stroke-current fill-none"
            viewBox="0 0 24 24"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Center 3-Dot Indicator (gap: 7px) */}
        <div className="flex items-center gap-[7px]">
          {ASHRA_PAGES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentPage(idx)}
              aria-label={`Go to ${ASHRA_PAGES[idx].title}`}
              className={`rounded-full transition-all duration-200 ${
                currentPage === idx
                  ? "w-[8px] h-[8px] bg-[#000000]"
                  : "w-[6px] h-[6px] bg-[rgba(60,60,67,0.3)] hover:bg-black/60"
              }`}
            />
          ))}
        </div>

        {/* Right Next Arrow Circle (36x36) */}
        <button
          onClick={handleNext}
          aria-label="Next Ashra"
          className="w-[36px] h-[36px] rounded-full flex items-center justify-center active:scale-95 transition-transform"
          style={{
            background:
              "linear-gradient(180deg, rgba(229, 229, 229, 0.56) 0%, rgba(238, 239, 237, 0.56) 65%, rgba(255, 255, 255, 0.56) 100%)",
            border: "0.36px solid rgba(0, 0, 0, 0.07)",
            boxShadow:
              "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px 0.72px 0.72px #FFFFFF",
          }}
        >
          <svg
            className="w-[16px] h-[16px] text-[rgba(0,0,0,0.63)] stroke-current fill-none"
            viewBox="0 0 24 24"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {shared && (
        <div className="text-center text-[11px] text-[#165F52] font-medium">
          Timetable details copied to clipboard!
        </div>
      )}
    </section>
  );
};

export default AshraTimetableSection;
