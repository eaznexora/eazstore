"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FloatingBottomNav from "@/components/ui/FloatingBottomNav";
import HamburgerMenuModal from "@/components/home/HamburgerMenuModal";
import AboutTimetableModal from "@/components/home/AboutTimetableModal";
import LocateQissaModal from "@/components/home/LocateQissaModal";
import ContactUsModal from "@/components/home/ContactUsModal";

interface TimetableRow {
  ramadan: number;
  date: string;
  day: string;
  sehriTime: string;
  sehriPeriod: string;
  iftarTime: string;
  iftarPeriod: string;
}

interface AshraCardData {
  id: string;
  title: string;
  duaArabic: string;
  duaTransliteration: string;
  rows: TimetableRow[];
}

const ASHRA_CARDS: AshraCardData[] = [
  {
    id: "first-ashra",
    title: "First Ashra",
    duaArabic: "رَبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ",
    duaTransliteration: "(Rabbi’ghfir warham wa anta khayrur-rāḥimīn)",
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
    id: "second-ashra",
    title: "Second Ashra",
    duaArabic: "أَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ وَأَتُوبُ إِلَيْهِ",
    duaTransliteration: "(Astaghfirullāha rabbī min kulli dhanbin wa atūbu ilayh)",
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
    id: "third-ashra",
    title: "Third Ashra",
    duaArabic: "اللَّهُمَّ أَجِرْنِي مِنَ النَّارِ",
    duaTransliteration: "(Allāhumma ajirnī minan-nār)",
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

export default function TimetablePage() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLocateOpen, setIsLocateOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [activeInfoAshra, setActiveInfoAshra] = useState<number | null>(null);

  const handleShareAshra = (title: string) => {
    const text = `*Qissa Ramadan Timetable - ${title}*\nDubai, UAE Timings\n\nView complete timetable at: ${window.location.href}`;
    if (navigator.share) {
      navigator.share({ title, text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
    }
  };

  return (
    <div className="w-full sm:max-w-[430px] mx-auto min-h-screen bg-[#F4F6F3] relative pb-[110px] select-none flex flex-col">
      {/* 1. Top Header Bar (w-full h-[83px] bg-[#32433B] relative) */}
      <header className="w-full h-[83px] bg-[#32433B] relative z-20">
        {/* Left Brand Logo (w: 151px, h: 54px) positioned at absolute left-[16px] top-[16px] */}
        <Link
          href="/"
          className="absolute left-[16px] top-[16px] w-[151px] h-[54px] block transition-opacity hover:opacity-90 active:scale-95"
          aria-label="Qissa Home"
        >
          <img
            src="/qissa/images/qissa-logo.png"
            alt="Qissa Restaurant & Grill"
            className="w-[151px] h-[54px] object-contain"
          />
        </Link>

        {/* Right Circular Back/Home Button (50px x 50px rounded-full) at absolute right-[16px] top-[18px] */}
        <button
          onClick={() => router.push("/")}
          aria-label="Back to home"
          className="absolute right-[16px] top-[18px] w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
          style={{
            background:
              "linear-gradient(180deg, rgba(229, 229, 229, 0.13) 0%, rgba(238, 239, 237, 0.13) 65%, rgba(255, 255, 255, 0.13) 100%)",
            border: "0.5px solid rgba(0, 0, 0, 0.07)",
            boxShadow:
              "0px 0px 2.1px rgba(0, 0, 0, 0.09), inset 0px 1px 1px #FFFFFF",
            backdropFilter: "blur(2px)",
            WebkitBackdropFilter: "blur(2px)",
          }}
        >
          <svg
            className="w-[18px] h-[18px] text-white stroke-current fill-none"
            viewBox="0 0 24 24"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </header>

      {/* Gold Accent Divider Bar (w-full h-[5px] bg-[#A06D2A]) */}
      <div className="w-full h-[5px] bg-[#A06D2A] shrink-0" />

      {/* 2. Main Vertical Stack (mt-[11px] px-[11.5px] flex flex-col gap-[19px]) */}
      <main className="mt-[11px] px-[11.5px] flex flex-col gap-[19px] relative z-10">
        {/* Ashra 1: First Ashra Timetable Card */}
        {renderAshraCard(ASHRA_CARDS[0], 0, activeInfoAshra, setActiveInfoAshra, handleShareAshra)}

        {/* Promo Banner 1 (between Ashra 1 & 2) */}
        <a
          href="https://wa.me/971501234567?text=Assalam%20Alaikum%2C%20I%20would%20like%20to%20enquire%20about%20Qissa%20Ramadan%20Special%20Offers"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-[125px] rounded-[25px] overflow-hidden shadow-sm block active:scale-[0.99] transition-transform"
          aria-label="View Ramadan Special Offers on WhatsApp"
        >
          <img
            src="/qissa/images/special-offers-banner.png"
            alt="Ramadan Special Offers"
            className="w-full h-full object-cover"
          />
        </a>

        {/* Ashra 2: Second Ashra Timetable Card */}
        {renderAshraCard(ASHRA_CARDS[1], 1, activeInfoAshra, setActiveInfoAshra, handleShareAshra)}

        {/* Promo Banner 2 (between Ashra 2 & 3) */}
        <a
          href="https://wa.me/971501234567?text=Assalam%20Alaikum%2C%20I%20would%20like%20to%20enquire%20about%20Qissa%20Ramadan%20Special%20Offers"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-[125px] rounded-[25px] overflow-hidden shadow-sm block active:scale-[0.99] transition-transform"
          aria-label="View Ramadan Special Offers on WhatsApp"
        >
          <img
            src="/qissa/images/special-offers-banner.png"
            alt="Ramadan Special Offers"
            className="w-full h-full object-cover"
          />
        </a>

        {/* Ashra 3: Third Ashra Timetable Card */}
        {renderAshraCard(ASHRA_CARDS[2], 2, activeInfoAshra, setActiveInfoAshra, handleShareAshra)}
      </main>

      {/* Floating Bottom Navigation Bar (Dock: 363px x 75px, rounded-[25px]) */}
      <FloatingBottomNav activeTabOverride="timetable" />

      {/* Interactive Hamburger Menu Liquid Glass Popover */}
      <HamburgerMenuModal
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onLocateClick={() => setIsLocateOpen(true)}
        onContactClick={() => setIsContactOpen(true)}
      />

      {/* Interactive Locate Qissa Liquid Glass Modal */}
      <LocateQissaModal
        isOpen={isLocateOpen}
        onClose={() => setIsLocateOpen(false)}
      />

      {/* Interactive Contact Us Liquid Glass Modal */}
      <ContactUsModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
      />
    </div>
  );
}

function renderAshraCard(
  ashra: AshraCardData,
  index: number,
  activeInfoAshra: number | null,
  setActiveInfoAshra: (idx: number | null) => void,
  handleShareAshra: (title: string) => void
) {
  return (
    <div key={ashra.id} className="relative w-full select-none">
      {/* About Timetable Liquid Glass Popover (blooming from the "i" button) */}
      <AboutTimetableModal
        isOpen={activeInfoAshra === index}
        onClose={() => setActiveInfoAshra(null)}
      />

      {/* Timetable Card Container (rounded-[25px] overflow-hidden shadow-sm border border-black/5) */}
      <div className="w-full rounded-[25px] overflow-hidden shadow-sm border border-black/5 bg-white">
        {/* 1. Header (h: 114px, bg: #32433B) */}
        <div className="h-[114px] bg-[#32433B] rounded-t-[25px] text-white flex flex-col justify-between p-[12px] relative overflow-hidden">
          {/* Top Row: Info (i), Ashra Title, Share */}
          <div className="h-[36px] flex items-center justify-between w-full">
            {/* Left Info Circle (36x36) */}
            <button
              onClick={() => setActiveInfoAshra(index)}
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
              {ashra.title}
            </h2>

            {/* Right Share Circle (36x36) */}
            <button
              onClick={() => handleShareAshra(ashra.title)}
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

          {/* Bottom Ashra Dua Strip (h: 68px) */}
          <div className="h-[68px] flex flex-col items-center justify-center text-center px-[4px]">
            <p className="font-arabic text-[19px] sm:text-[20px] font-normal text-white leading-tight">
              {ashra.duaArabic}
            </p>
            <p className="text-[11px] text-[#E6DECC] font-normal italic tracking-wide mt-[3px]">
              {ashra.duaTransliteration}
            </p>
          </div>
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
          {ashra.rows.map((row, idx) => {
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

                {/* Date (whitespace-nowrap ensures '14 Feb' never wraps) */}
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
    </div>
  );
}
