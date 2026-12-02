"use client";

import React, { useState } from "react";
import { Maximize2, Heart } from "lucide-react";
import DuaExpandedModal from "@/components/home/DuaExpandedModal";

interface DuaSlide {
  arabic: string;
  transliteration: string;
  translation: string;
  reference: string;
}

const SEVEN_DUAS: DuaSlide[] = [
  {
    arabic: "وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ",
    transliteration: "(Wa bi-sawmi ghadin nawaytu min shahri Ramadan)",
    translation: "I intend to keep the fast for tomorrow in the blessed month of Ramadan.",
    reference: "Abu Dawud & Tirmidhi",
  },
  {
    arabic: "اللَّهُمَّ إِنِّي لَكَ صُمْتُ وَعَلَىٰ رِزْقِكَ أَفْطَرْتُ",
    transliteration: "(Allahumma inni laka sumtu wa 'ala rizqika aftartu)",
    translation: "O Allah, I fasted for You and I break my fast with Your sustenance.",
    reference: "Sunan Abu Dawud (2358)",
  },
  {
    arabic: "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ",
    transliteration: "(Dhahaba adh-dhama'u wabtallat al-'urooq wa thabata al-ajr in sha Allah)",
    translation: "The thirst is gone, the veins are moistened, and the reward is confirmed, if Allah wills.",
    reference: "Sunan Abu Dawud (2357)",
  },
  // Default Slide 4 (index 3) - Exactly matches the Figma screenshot
  {
    arabic: "رَبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ",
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
  {
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    transliteration: "(Rabbana aatina fid-dunya hasanatan wa fil-aakhirati hasanatan wa qina 'adhaban-nar)",
    translation: "Our Lord, grant us good in this world and good in the Hereafter, and save us from the torment of the Fire.",
    reference: "Qur'an – Surah Al-Baqarah (2:201)",
  },
  {
    arabic: "اللَّهُمَّ أَجِرْنَا مِنَ النَّارِ وَأَدْخِلْنَا الْجَنَّةَ",
    transliteration: "(Allahumma ajirna minan-naar wa adkhilnal-jannah)",
    translation: "O Allah, protect us from the Fire and admit us into Paradise with the righteous.",
    reference: "Sunan An-Nasa'i",
  },
];

export const DuaOfTheDay: React.FC = () => {
  const [activeSlide, setActiveSlide] = useState<number>(3); // 4th dot (index 3) active by default
  const [liked, setLiked] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [reported, setReported] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const currentDua = SEVEN_DUAS[activeSlide];

  const handleShare = () => {
    const text = `*Dua of the Day*\n\n${currentDua.arabic}\n${currentDua.transliteration}\n\n"${currentDua.translation}"\n— ${currentDua.reference}\n\nShared via Qissa Ramadan Timetable`;
    if (navigator.share) {
      navigator.share({ title: "Dua of the Day", text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleReport = () => {
    setReported(true);
    setTimeout(() => setReported(false), 3000);
  };

  return (
    <>
      <div
        className="mt-[16px] mx-[16px] bg-[#FFFFFF] rounded-[30px] p-[10px] flex flex-col gap-[15px] select-none relative overflow-hidden"
      style={{
        border: "1px solid #FFFFFF",
        boxShadow: "0px 3px 4px rgba(0, 0, 0, 0.08)",
      }}
    >
      {/* Top Header Row (height: 30px) */}
      <div className="h-[30px] flex items-center justify-between">
        <span className="text-[16px] font-medium text-[#05352C] px-[10px] leading-none">
          Dua of the day
        </span>

        {/* Right 2 Circular Buttons (30px x 30px) */}
        <div className="flex items-center gap-[10px]">
          {/* Maximize / Expand Button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label="Expand view"
            className="w-[30px] h-[30px] rounded-[50px] flex items-center justify-center active:scale-95 transition-transform"
            style={{
              background:
                "linear-gradient(180deg, #FFFFFF 0%, #EEEFED 35.1%, #EEEFED 65%, #FFFFFF 100%)",
              border: "0.5px solid rgba(0, 0, 0, 0.07)",
              boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09)",
            }}
          >
            <Maximize2 className="w-[14px] h-[14px] text-[rgba(0,0,0,0.63)]" />
          </button>

          {/* Heart / Favorite Button */}
          <button
            onClick={() => setLiked(!liked)}
            aria-label="Favorite"
            className="w-[30px] h-[30px] rounded-[50px] flex items-center justify-center active:scale-95 transition-transform"
            style={{
              background:
                "linear-gradient(180deg, #FFFFFF 0%, #EEEFED 35.1%, #EEEFED 65%, #FFFFFF 100%)",
              border: "0.5px solid rgba(0, 0, 0, 0.07)",
              boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09)",
            }}
          >
            <Heart
              className={`w-[15px] h-[15px] transition-colors ${
                liked
                  ? "fill-[#E02424] text-[#E02424]"
                  : "text-[rgba(39,42,41,0.63)]"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Center Dua Content */}
      <div className="flex flex-col items-center text-center px-[4px] min-h-[92px] justify-center transition-all duration-300">
        <p className="font-arabic text-[24px] font-bold text-[#32433B] leading-snug tracking-wide">
          {currentDua.arabic}
        </p>
        <p className="text-[12px] text-[rgba(0,0,0,0.63)] font-normal mt-[3px] leading-tight">
          {currentDua.transliteration}
        </p>
        <p className="text-[10px] leading-[12px] text-[rgba(0,0,0,0.63)] font-normal max-w-[290px] mx-auto mt-[4px]">
          {currentDua.translation}
        </p>
        <p className="text-[9px] text-[#7D7D6D] font-normal mt-[4px] leading-none">
          {currentDua.reference}
        </p>
      </div>

      {/* 7-Dot Pagination Indicator (gap: 10px, centered) */}
      <div className="flex items-center justify-center gap-[10px]">
        {SEVEN_DUAS.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setActiveSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`w-[7px] h-[7px] rounded-full transition-all duration-200 ${
              activeSlide === idx
                ? "bg-[#000000] scale-110"
                : "bg-[rgba(60,60,67,0.3)] hover:bg-[rgba(60,60,67,0.5)]"
            }`}
          />
        ))}
      </div>

      {/* Bottom Action Buttons Row (gap: 10px, height: 39px) */}
      <div className="flex items-center gap-[10px] h-[39px]">
        {/* Left Button (Report) */}
        <button
          onClick={handleReport}
          className="flex-1 h-[35px] rounded-[20px] bg-[#F3F3F3] hover:bg-[#eaeaea] active:scale-[0.99] flex items-center justify-center transition-all"
        >
          <span className="text-[12px] text-[#165F52] font-medium leading-none">
            {reported ? "Reported" : "Report"}
          </span>
        </button>

        {/* Right Button (Share to Status) */}
        <button
          onClick={handleShare}
          className="flex-1 h-[39px] rounded-[20px] active:scale-[0.99] flex items-center justify-center transition-all"
          style={{
            background: "linear-gradient(180deg, #32433B 0%, #2D483B 100%)",
            boxShadow: "inset 0px 4px 4px #63766D",
          }}
        >
          <span className="text-[16px] text-white font-medium leading-none">
            {copied ? "Copied!" : "Share to Status"}
          </span>
        </button>
      </div>
    </div>

    {/* Expanded Dua Liquid Glass Modal */}
    <DuaExpandedModal
      isOpen={isExpanded}
      onClose={() => setIsExpanded(false)}
      initialSlide={1}
    />
  </>
  );
};

export default DuaOfTheDay;
