"use client";

import React, { useState, useEffect } from "react";
import { Heart, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

export interface DuaItem {
  arabic: string;
  transliteration: string;
  translation: string;
  reference: string;
}

export const MODAL_DUAS: DuaItem[] = [
  {
    arabic: "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ",
    transliteration: "(Dhahaba adh-dhama'u wabtallat al-'urooq wa thabata al-ajr in sha Allah)",
    translation: "The thirst is gone, the veins are moistened, and the reward is confirmed, if Allah wills.",
    reference: "Sunan Abu Dawud (2357)",
  },
  // Default Center Slide (index 1) - Exactly matching Figma reference
  {
    arabic: "رَبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ",
    transliteration: "(Rabbi’ghfir warham wa anta khayrur-rāḥimīn)",
    translation: "O My Lord, forgive and have mercy, and You are the Best of those who show mercy.",
    reference: "Qur’an – Surah Al-Mu’minun (23:118)",
  },
  {
    arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
    transliteration: "(Allahumma innaka 'afuwwun kareemun tuhibbul 'afwa fa'fu 'anni)",
    translation: "O Allah, You are Most Forgiving and Generous; You love to forgive, so forgive me.",
    reference: "Jami' At-Tirmidhi (3513)",
  },
];

interface DuaExpandedModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSlide?: number;
  customDua?: DuaItem | null;
  duasList?: DuaItem[];
  modalTitle?: string;
}

export const DuaExpandedModal: React.FC<DuaExpandedModalProps> = ({
  isOpen,
  onClose,
  initialSlide = 1,
  customDua,
  duasList,
  modalTitle,
}) => {
  const activeList = duasList && duasList.length > 0 ? duasList : (customDua ? [customDua] : MODAL_DUAS);
  const [activeSlide, setActiveSlide] = useState<number>(initialSlide);
  const [liked, setLiked] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [shouldRender, setShouldRender] = useState<boolean>(isOpen);

  useBodyScrollLock(shouldRender);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
      setActiveSlide(initialSlide);
    } else if (shouldRender) {
      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender, initialSlide]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 190);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handlePrev = () => {
    setActiveSlide((prev) => (prev > 0 ? prev - 1 : activeList.length - 1));
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev < activeList.length - 1 ? prev + 1 : 0));
  };

  const currentDua = customDua || activeList[activeSlide] || activeList[0];

  const handleShare = () => {
    const text = `*Dua of the Day*\n\n${currentDua.arabic}\n${currentDua.transliteration}\n\n"${currentDua.translation}"\n— ${currentDua.reference}\n\nShared via Qissa Ramadan Timetable`;
    if (navigator.share) {
      navigator.share({ title: "Dua of the Day", text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      showToast("Dua copied to clipboard!");
    }
  };

  const handleReport = () => {
    showToast("Feedback submitted to team.");
  };

  if (!shouldRender) return null;

  return (
    <>
      {/* 1. Backdrop Overlay */}
      <div
        onClick={handleClose}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-black/20 backdrop-blur-[2px] touch-none overscroll-contain transition-opacity duration-200 ${
          isClosing ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* 2. Positioned Modal Container */}
      <div className="fixed inset-0 z-50 pointer-events-none flex items-start justify-center pt-[139px] px-[16px]">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dua of the day expanded view"
          className={`pointer-events-auto w-full max-w-[398px] max-h-[85vh] overflow-y-auto overscroll-contain touch-pan-y no-scrollbar min-h-[442px] py-[10px] rounded-[34px] flex flex-col items-center relative isolate select-none figma-dua-modal-glass ${
            isClosing ? "dua-modal-close" : "dua-modal-open"
          }`}
        >
          {/* Toast Notification */}
          {toastMessage && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-[#05352C] text-white text-[12px] font-medium py-1.5 px-4 rounded-full shadow-lg flex items-center gap-1.5 transition-all">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>{toastMessage}</span>
            </div>
          )}

          {/* Vertical Layout (Top to Bottom) */}
          <div className="w-full h-full flex flex-col justify-between">
            {/* Top Section */}
            <div className="w-full flex flex-col">
              {/* 1. Top Header Row (h: 50px, px: 16px) */}
              <div className="w-full h-[50px] px-[16px] flex flex-row justify-between items-center shrink-0">
                <span className="text-[19px] font-medium text-[#05352C] leading-[22px] tracking-[-0.43px] truncate pr-2">
                  {modalTitle || "Dua of the day"}
                </span>

                {/* Right Close Button (50px x 50px circular pill) */}
                <button
                  onClick={handleClose}
                  aria-label="Close dialog"
                  className="w-[50px] h-[50px] rounded-[48px] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                  style={{
                    background: "rgba(109, 109, 119, 0.3)",
                  }}
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 17 17"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M12.75 4.25L4.25 12.75M4.25 4.25L12.75 12.75"
                      stroke="#1A1A1A"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {/* 2. Divider Line */}
              <div className="w-full px-[16px] py-[10px]">
                <div className="w-full h-[1px] bg-[#E6E6E6]" />
              </div>

              {/* 3. Favorite / Heart Action Row (h: 50px, px: 16px, py: 10px, justify-end) */}
              <div className="w-full h-[50px] px-[16px] py-[10px] flex flex-row justify-end items-center">
                <button
                  onClick={() => setLiked(!liked)}
                  aria-label={liked ? "Remove from favorites" : "Add to favorites"}
                  className="w-[30px] h-[30px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(229, 229, 229, 0.56) 0%, rgba(238, 239, 237, 0.56) 65%, rgba(255, 255, 255, 0.56) 100%)",
                    border: "0.36px solid rgba(0, 0, 0, 0.07)",
                    boxShadow: "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px 0.72px 0.72px #FFFFFF",
                  }}
                >
                  <Heart
                    className={`w-[16px] h-[16px] transition-colors ${
                      liked
                        ? "fill-[#E02424] text-[#E02424]"
                        : "text-[rgba(39,42,41,0.63)]"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* 4. Center Dua Content Area */}
            <div className="flex-1 w-full px-[11px] flex flex-col justify-center items-center text-center transition-all duration-300">
              {/* Arabic Verse */}
              <p className="font-arabic text-[24px] font-bold text-[#32433B] leading-[28px] tracking-wide">
                {currentDua.arabic}
              </p>

              {/* Transliteration */}
              <p className="text-[12px] font-normal text-[rgba(0,0,0,0.63)] leading-[15px] mt-[4px]">
                {currentDua.transliteration}
              </p>

              {/* English Translation */}
              <p className="text-[10px] font-normal text-[rgba(0,0,0,0.63)] leading-[12px] max-w-[320px] mx-auto mt-[4px]">
                {currentDua.translation}
              </p>

              {/* Reference */}
              <p className="text-[9px] font-normal text-[#7D7D6D] leading-[11px] mt-[6px]">
                {currentDua.reference}
              </p>
            </div>

            {/* Bottom Controls Area */}
            <div className="w-full flex flex-col">
              {/* 5. Pagination & Prev/Next Controls Row (h: 56px, px: 16px, py: 10px) */}
              <div className="w-full h-[56px] px-[16px] py-[10px] flex flex-row justify-between items-center">
                {/* Left Prev Circle (36px x 36px rounded-full) */}
                <button
                  onClick={handlePrev}
                  aria-label="Previous dua"
                  className="w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(229, 229, 229, 0.56) 0%, rgba(238, 239, 237, 0.56) 65%, rgba(255, 255, 255, 0.56) 100%)",
                    border: "0.36px solid rgba(0, 0, 0, 0.07)",
                    boxShadow: "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px 0.72px 0.72px #FFFFFF",
                  }}
                >
                  <ChevronLeft className="w-4 h-4 text-[rgba(0,0,0,0.63)]" />
                </button>

                {/* Center Dots Pagination */}
                <div className="flex items-center justify-center gap-[7px]">
                  {activeList.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`rounded-full transition-all duration-300 cursor-pointer ${
                        activeSlide === idx
                          ? "w-[8px] h-[8px] bg-[#000000]"
                          : "w-[6px] h-[6px] bg-[rgba(60,60,67,0.3)] hover:bg-[rgba(60,60,67,0.5)]"
                      }`}
                    />
                  ))}
                </div>

                {/* Right Next Circle (36px x 36px rounded-full) */}
                <button
                  onClick={handleNext}
                  aria-label="Next dua"
                  className="w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(229, 229, 229, 0.56) 0%, rgba(238, 239, 237, 0.56) 65%, rgba(255, 255, 255, 0.56) 100%)",
                    border: "0.36px solid rgba(0, 0, 0, 0.07)",
                    boxShadow: "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px 0.72px 0.72px #FFFFFF",
                  }}
                >
                  <ChevronRight className="w-4 h-4 text-[rgba(0,0,0,0.63)]" />
                </button>
              </div>

              {/* 6. Bottom Action Buttons Row (h: 59px, px: 16px, py: 10px, gap: 10px) */}
              <div className="w-full h-[59px] px-[16px] py-[10px] flex flex-row items-center gap-[10px]">
                {/* Left Button (Report) */}
                <button
                  onClick={handleReport}
                  className="flex-1 h-[39px] rounded-[20px] bg-[#D1DBD6] text-[#165F52] text-[16px] font-normal flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                >
                  Report
                </button>

                {/* Right Button (Share to Status) */}
                <button
                  onClick={handleShare}
                  className="flex-1 h-[39px] rounded-[20px] text-[#FFFFFF] text-[16px] font-normal flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  style={{
                    background: "linear-gradient(180deg, #32433B 0%, #2D483B 100%)",
                    boxShadow: "inset 0px 4px 4px #63766D",
                  }}
                >
                  Share to Status
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DuaExpandedModal;
