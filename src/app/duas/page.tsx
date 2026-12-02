"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, ChevronLeft, Maximize2, Heart, Check } from "lucide-react";
import FloatingBottomNav from "@/components/ui/FloatingBottomNav";
import { DuaExpandedModal, DuaItem } from "@/components/home/DuaExpandedModal";

// Featured Duas Carousel List
const FEATURED_DUAS: DuaItem[] = [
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

// 2 Fasting Duas
const IFTAR_DUA: DuaItem = {
  arabic: "اللَّهُمَّ إِنِّي لَكَ صُمْتُ وَبِكَ آمَنْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ",
  transliteration: "(Allahumma inni laka sumtu wa bika aamantu wa 'ala rizqika aftartu)",
  translation: "O Allah, I fasted for You and in You I believe and with Your provision I break my fast.",
  reference: "Sunan Abu Dawud (2358)",
};

const SEHRI_DUA: DuaItem = {
  arabic: "وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ",
  transliteration: "(Wa bisawmi ghadin nawaytu min shahri ramadan)",
  translation: "And I intend to fast tomorrow for the month of Ramadan.",
  reference: "Traditional Supplication (Niyyah)",
};

interface AdhkarItem {
  id: string;
  title: string;
  subtitle: string;
  dua: DuaItem;
}

interface AdhkarSection {
  id: string;
  title: string;
  items: AdhkarItem[];
}

const ADHKAR_SECTIONS: AdhkarSection[] = [
  {
    id: "daily-adhkars",
    title: "Daily Adhkars",
    items: [
      {
        id: "daily-1",
        title: "Dua for Forgiveness & Mercy",
        subtitle: "Seeking Allah's boundless mercy and pardon.",
        dua: {
          arabic: "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
          transliteration: "(Rabbana zalamna anfusana wa il-lam taghfir lana wa tarhamna lana-kunanna minal-khasirin)",
          translation: "Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers.",
          reference: "Qur'an – Surah Al-A'raf (7:23)",
        },
      },
      {
        id: "daily-2",
        title: "Dua for Guidance & Piety",
        subtitle: "Asking for guidance, righteousness, and contentment.",
        dua: {
          arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى",
          transliteration: "(Allahumma inni as'alukal-huda wat-tuqa wal-'afafa wal-ghina)",
          translation: "O Allah, I ask You for guidance, piety, chastity, and self-sufficiency.",
          reference: "Sahih Muslim (2721)",
        },
      },
      {
        id: "daily-3",
        title: "Dua for Parents",
        subtitle: "Praying for mercy upon our parents as they raised us.",
        dua: {
          arabic: "رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
          transliteration: "(Rabbir-hamhuma kama rabbayani saghira)",
          translation: "My Lord, have mercy upon them as they brought me up when I was small.",
          reference: "Qur'an – Surah Al-Isra (17:24)",
        },
      },
      {
        id: "daily-4",
        title: "Dua Before Eating",
        subtitle: "Recited before starting any meal or drink.",
        dua: {
          arabic: "بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ",
          transliteration: "(Bismillahi wa 'ala barakatillah)",
          translation: "In the name of Allah and upon the blessing of Allah.",
          reference: "Mustadrak al-Hakim (7084)",
        },
      },
      {
        id: "daily-5",
        title: "Dua After Completing a Meal",
        subtitle: "Thanking Allah for providing food and sustenance.",
        dua: {
          arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ",
          transliteration: "(Al-hamdu lillahilladhi at'amana wa saqana wa ja'alana muslimeen)",
          translation: "Praise be to Allah Who has fed us and given us drink and made us Muslims.",
          reference: "Sunan Abu Dawud (3850)",
        },
      },
    ],
  },
  {
    id: "during-morning",
    title: "During Morning",
    items: [
      {
        id: "morning-1",
        title: "Morning Remembrance (Asbahna)",
        subtitle: "Acknowledging the new morning under Allah's sovereignty.",
        dua: {
          arabic: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ",
          transliteration: "(Asbahna wa asbahal-mulku lillahi wal-hamdu lillah)",
          translation: "We have reached the morning and the kingdom belongs to Allah, and all praise is for Allah.",
          reference: "Sahih Muslim (2723)",
        },
      },
      {
        id: "morning-2",
        title: "Dua for Beneficial Knowledge",
        subtitle: "Asking for useful knowledge, pure provision, and accepted deeds.",
        dua: {
          arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا",
          transliteration: "(Allahumma inni as'aluka 'ilman nafi'an wa rizqan tayyiban wa 'amalan mutaqabbala)",
          translation: "O Allah, I ask You for knowledge that is of benefit, a good provision, and deeds that are accepted.",
          reference: "Sunan Ibn Majah (925)",
        },
      },
      {
        id: "morning-3",
        title: "Sayyid al-Istighfar (Master Supplication)",
        subtitle: "The supreme morning prayer seeking forgiveness.",
        dua: {
          arabic: "اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ",
          transliteration: "(Allahumma anta Rabbi la ilaha illa anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika ma-stata'tu)",
          translation: "O Allah, You are my Lord, none has the right to be worshipped but You. You created me and I am Your slave, and I keep my covenant and my promise to You as much as I can.",
          reference: "Sahih al-Bukhari (6306)",
        },
      },
      {
        id: "morning-4",
        title: "Dua for Complete Protection",
        subtitle: "Seeking refuge from harm in the earth and heavens.",
        dua: {
          arabic: "بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
          transliteration: "(Bismillahil-ladhi la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Alim)",
          translation: "In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, All-Knowing.",
          reference: "Sunan Abi Dawud (5088)",
        },
      },
      {
        id: "morning-5",
        title: "Dua for Well-Being (Afiyah)",
        subtitle: "Asking for health and safety in religion, worldly life, and family.",
        dua: {
          arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ",
          transliteration: "(Allahumma inni as'alukal-'afiyata fid-dunya wal-akhirah)",
          translation: "O Allah, I ask You for well-being in this world and the Hereafter.",
          reference: "Sunan Ibn Majah (3871)",
        },
      },
    ],
  },
  {
    id: "during-evening",
    title: "During Evening",
    items: [
      {
        id: "evening-1",
        title: "Evening Remembrance (Amsayna)",
        subtitle: "Entering the evening with praise and gratitude to Allah.",
        dua: {
          arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ",
          transliteration: "(Amsayna wa amsal-mulku lillahi wal-hamdu lillah)",
          translation: "We have reached the evening and the kingdom belongs to Allah, and all praise is for Allah.",
          reference: "Sahih Muslim (2723)",
        },
      },
      {
        id: "evening-2",
        title: "Dua for Relief from Anxiety",
        subtitle: "Seeking protection from worry, grief, and hardship.",
        dua: {
          arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ",
          transliteration: "(Allahumma inni a'udhu bika minal-hammi wal-hazani wal-'ajzi wal-kasal)",
          translation: "O Allah, I seek refuge in You from anxiety, sorrow, disability, and laziness.",
          reference: "Sahih al-Bukhari (2893)",
        },
      },
      {
        id: "evening-3",
        title: "Dua for Sunset & Night Peace",
        subtitle: "Asking for the goodness of the coming night.",
        dua: {
          arabic: "اللَّهُمَّ هَذَا إِقْبَالُ لَيْلِكَ وَإِدْبَارُ نَهَارِكَ وَأَصْوَاتُ دُعَاتِكَ فَاغْفِرْ لِي",
          transliteration: "(Allahumma hadha iqbalu laylika wa idbaru naharika wa aswatu du'atika faghfir li)",
          translation: "O Allah, this is the arrival of Your night, the departure of Your day, and the voices of Your callers, so forgive me.",
          reference: "Sunan Abi Dawud (530)",
        },
      },
      {
        id: "evening-4",
        title: "Dua for Gratitude",
        subtitle: "Thanking Allah for all blessings bestowed throughout the day.",
        dua: {
          arabic: "اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَكَ",
          transliteration: "(Allahumma ma amsa bi min ni'matin aw bi-ahadin min khalqika faminka wahdaka la sharika lak)",
          translation: "O Allah, whatever blessing has reached me or any of Your creation this evening is from You alone, without partner.",
          reference: "Sunan Abi Dawud (5073)",
        },
      },
      {
        id: "evening-5",
        title: "Dua for Laylatul Qadr",
        subtitle: "Asking Allah for pardon during the blessed nights.",
        dua: {
          arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
          transliteration: "(Allahumma innaka 'afuwwun tuhibbul-'afwa fa'fu 'anni)",
          translation: "O Allah, You are Most Forgiving and You love to forgive, so forgive me.",
          reference: "Jami' at-Tirmidhi (3513)",
        },
      },
    ],
  },
  {
    id: "during-night",
    title: "During Night",
    items: [
      {
        id: "night-1",
        title: "Dua Before Sleeping",
        subtitle: "Recited when lying down to rest for the night.",
        dua: {
          arabic: "بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي وَبِكَ أَرْفَعُهُ",
          transliteration: "(Bismika Rabbi wada'tu janbi wa bika arfa'uh)",
          translation: "In Your name my Lord, I lie down and in Your name I rise.",
          reference: "Sahih al-Bukhari (6320)",
        },
      },
      {
        id: "night-2",
        title: "Ayat al-Kursi Protection",
        subtitle: "Seeking divine guardianship throughout the night.",
        dua: {
          arabic: "اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ",
          transliteration: "(Allahu la ilaha illa Huwal-Hayyul-Qayyum, la ta'khudhuhu sinatun wa la nawm)",
          translation: "Allah! There is no deity except Him, the Ever-Living, the Sustainer of all existence.",
          reference: "Qur'an – Surah Al-Baqarah (2:255)",
        },
      },
      {
        id: "night-3",
        title: "Dua Upon Waking Up",
        subtitle: "Praising Allah who gives life after sleep.",
        dua: {
          arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
          transliteration: "(Al-hamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushoor)",
          translation: "Praise be to Allah Who gave us life after causing us to die, and to Him is the resurrection.",
          reference: "Sahih al-Bukhari (6312)",
        },
      },
    ],
  },
];

export default function DuasPage() {
  const router = useRouter();

  // Featured Carousel State
  const [activeFeaturedIndex, setActiveFeaturedIndex] = useState<number>(1); // Default index 1 (Rabbi'ghfir warham)
  const [featuredLiked, setFeaturedLiked] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [activeModalDua, setActiveModalDua] = useState<DuaItem | null>(null);
  const [activeModalTitle, setActiveModalTitle] = useState<string>("Dua of the day");

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("modal") === "true") {
        setActiveModalDua(FEATURED_DUAS[1]);
        setActiveModalTitle("Dua of the day");
        setIsModalOpen(true);
      }
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const currentFeatured = FEATURED_DUAS[activeFeaturedIndex];

  const handlePrevFeatured = () => {
    setActiveFeaturedIndex((prev) =>
      prev > 0 ? prev - 1 : FEATURED_DUAS.length - 1
    );
  };

  const handleNextFeatured = () => {
    setActiveFeaturedIndex((prev) =>
      prev < FEATURED_DUAS.length - 1 ? prev + 1 : 0
    );
  };

  const handleReport = () => {
    showToast("Feedback submitted to team.");
  };

  const handleShareStatus = () => {
    const text = `*Dua of the Day*\n\n${currentFeatured.arabic}\n${currentFeatured.transliteration}\n\n"${currentFeatured.translation}"\n— ${currentFeatured.reference}\n\nShared via Qissa Ramadan Timetable`;
    if (navigator.share) {
      navigator.share({ title: "Dua of the Day", text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      showToast("Dua copied to clipboard!");
    }
  };

  const openDuaModal = (dua: DuaItem, title: string) => {
    setActiveModalDua(dua);
    setActiveModalTitle(title);
    setIsModalOpen(true);
  };

  return (
    <div className="w-full max-w-[430px] mx-auto min-h-screen relative pb-[115px] select-none flex flex-col overflow-x-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] bg-[#05352C] text-white text-[13px] font-medium py-2 px-4 rounded-full shadow-lg flex items-center gap-2 transition-all">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Fixed Top Header (83px, #32433B) */}
      <header className="w-full h-[83px] bg-[#32433B] relative shrink-0 z-20">
        {/* Left Brand Logo */}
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

        {/* Right Circular Back Button (50px x 50px locked at right: 16px, top: 18px) */}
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

        {/* Gold Accent Divider Bar */}
        <div className="w-full h-[5px] bg-[#A06D2A] shrink-0" />

        {/* 2. Main Vertical Content Stack */}
        <main className="mt-[11px] px-[16px] flex flex-col gap-[16px] w-full min-w-0 flex-1">
          {/* A. Featured "Dua of the day" Card */}
          <section
            aria-label="Dua of the day"
            className="w-full min-h-[360px] h-auto p-[10px] rounded-[30px] bg-[#FFFFFF] border border-[#FFFFFF] flex flex-col justify-between items-center shadow-xs min-w-0"
          >
            {/* Top Row (h: 30px) */}
            <div className="w-full h-[30px] flex justify-between items-center">
              <span className="px-[10px] text-[16px] font-medium tracking-[-0.43px] text-[#05352C]">
                Dua of the day
              </span>
              <div className="flex items-center gap-[10px]">
                {/* Expand Circle (30px x 30px) */}
                <button
                  onClick={() =>
                    openDuaModal(currentFeatured, "Dua of the day")
                  }
                  aria-label="Expand Dua view"
                  className="w-[30px] h-[30px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                  style={{
                    background:
                      "linear-gradient(180deg, #FFFFFF 0%, #EEEFED 35.1%, #EEEFED 65%, #FFFFFF 100%)",
                    border: "0.5px solid rgba(0, 0, 0, 0.07)",
                  }}
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#737373]" />
                </button>

                {/* Favorite Heart Circle (30px x 30px) */}
                <button
                  onClick={() => setFeaturedLiked((prev) => !prev)}
                  aria-label="Favorite Dua"
                  className="w-[30px] h-[30px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                  style={{
                    background:
                      "linear-gradient(180deg, #FFFFFF 0%, #EEEFED 35.1%, #EEEFED 65%, #FFFFFF 100%)",
                    border: "0.5px solid rgba(0, 0, 0, 0.07)",
                  }}
                >
                  <Heart
                    className={`w-3.5 h-3.5 transition-colors ${
                      featuredLiked
                        ? "fill-rose-500 text-rose-500"
                        : "text-[#737373]"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Divider Line */}
            <div className="my-[5px] w-full h-[1px] bg-[#E6E6E6]" />

            {/* Center Dua Display */}
            <div className="flex-1 w-full flex flex-col justify-center items-center text-center gap-[4px] px-[8px]">
              <p
                dir="rtl"
                className="text-[24px] font-bold leading-[28px] text-[#32433B] font-serif"
              >
                {currentFeatured.arabic}
              </p>
              <p className="text-[12px] leading-[15px] text-[rgba(0,0,0,0.63)] mt-1 font-serif">
                {currentFeatured.transliteration}
              </p>
              <p className="text-[10px] leading-[12px] text-[rgba(0,0,0,0.63)] max-w-[310px] mt-0.5">
                {currentFeatured.translation}
              </p>
              <p className="text-[9px] leading-[11px] text-[#7D7D6D] mt-0.5">
                {currentFeatured.reference}
              </p>
            </div>

            {/* Pagination Row (h: 36px) */}
            <div className="w-full h-[36px] flex justify-between items-center px-[4px]">
              {/* Left < */}
              <button
                onClick={handlePrevFeatured}
                aria-label="Previous Dua"
                className="w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(229, 229, 229, 0.56) 0%, rgba(238, 239, 237, 0.56) 65%, rgba(255, 255, 255, 0.56) 100%)",
                  border: "0.36px solid rgba(0, 0, 0, 0.07)",
                  boxShadow:
                    "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px 0.72px 0.72px #FFFFFF",
                }}
              >
                <ChevronLeft className="w-4 h-4 text-[rgba(0,0,0,0.63)] stroke-[2.5]" />
              </button>

              {/* 3-Dot Indicator */}
              <div className="flex items-center gap-[6px]">
                {FEATURED_DUAS.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveFeaturedIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`rounded-full transition-all ${
                      idx === activeFeaturedIndex
                        ? "w-[8px] h-[8px] bg-[#000000]"
                        : "w-[6px] h-[6px] bg-[rgba(60,60,67,0.3)]"
                    }`}
                  />
                ))}
              </div>

              {/* Right > */}
              <button
                onClick={handleNextFeatured}
                aria-label="Next Dua"
                className="w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(229, 229, 229, 0.56) 0%, rgba(238, 239, 237, 0.56) 65%, rgba(255, 255, 255, 0.56) 100%)",
                  border: "0.36px solid rgba(0, 0, 0, 0.07)",
                  boxShadow:
                    "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px 0.72px 0.72px #FFFFFF",
                }}
              >
                <ChevronRight className="w-4 h-4 text-[rgba(0,0,0,0.63)] stroke-[2.5]" />
              </button>
            </div>

            {/* Bottom Action Buttons (h: 39px) */}
            <div className="w-full h-[39px] flex items-center gap-[10px] mt-[6px]">
              <button
                onClick={handleReport}
                className="flex-1 h-[35px] rounded-[20px] bg-[#F3F3F3] text-[#165F52] text-[12px] font-normal flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                Report
              </button>
              <button
                onClick={handleShareStatus}
                className="flex-1 h-[39px] rounded-[20px] bg-gradient-to-b from-[#32433B] to-[#2D483B] shadow-[inset_0px_4px_4px_#63766D] text-[#FFFFFF] text-[14px] sm:text-[16px] font-normal flex items-center justify-center cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
              >
                Share to Status
              </button>
            </div>
          </section>

          {/* B. 2-Column Ramadan Fasting Quick Cards */}
          <section
            aria-label="Ramadan Fasting Duas"
            className="grid grid-cols-2 gap-[10px] sm:gap-[16px] w-full min-w-0"
          >
            {/* Card 1: Iftar Dua */}
            <div className="min-h-[137px] h-auto p-[12px] sm:p-[16px] rounded-[25px] bg-[#FFFFFF] flex flex-col justify-between items-start gap-[8px] shadow-xs min-w-0">
              <div className="flex flex-col gap-[4px] w-full min-w-0">
                <h3 className="text-[14.5px] sm:text-[16px] font-medium leading-[18px] sm:leading-[19px] text-[#021B17] break-words">
                  Dua at the Time of Iftar
                </h3>
                <p className="text-[10px] leading-[12px] text-[rgba(0,0,0,0.63)] line-clamp-2">
                  A beautiful dua to recite when breaking your fast.
                </p>
              </div>
              <button
                onClick={() =>
                  openDuaModal(IFTAR_DUA, "Dua at the Time of Iftar")
                }
                className="w-full h-[27px] rounded-[20px] bg-gradient-to-b from-[#32433B] to-[#2D483B] shadow-[inset_0px_4px_4px_#63766D] text-[#FFFFFF] text-[13px] sm:text-[14px] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                Read
              </button>
            </div>

            {/* Card 2: Sehri Dua */}
            <div className="min-h-[137px] h-auto p-[12px] sm:p-[16px] rounded-[25px] bg-[#FFFFFF] flex flex-col justify-between items-start gap-[8px] shadow-xs min-w-0">
              <div className="flex flex-col gap-[4px] w-full min-w-0">
                <h3 className="text-[14.5px] sm:text-[16px] font-medium leading-[18px] sm:leading-[19px] text-[#021B17] break-words">
                  Dua for Sehri (Fasting)
                </h3>
                <p className="text-[10px] leading-[12px] text-[rgba(0,0,0,0.63)] line-clamp-2">
                  Intention dua to recite when beginning the fast.
                </p>
              </div>
              <button
                onClick={() =>
                  openDuaModal(SEHRI_DUA, "Dua for Sehri (Fasting)")
                }
                className="w-full h-[27px] rounded-[20px] bg-gradient-to-b from-[#32433B] to-[#2D483B] shadow-[inset_0px_4px_4px_#63766D] text-[#FFFFFF] text-[13px] sm:text-[14px] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                Read
              </button>
            </div>
          </section>

          {/* C. 4 Categorized Adhkar Sections */}
          {ADHKAR_SECTIONS.map((section) => (
            <section
              key={section.id}
              aria-label={section.title}
              className="flex flex-col gap-[10px] w-full min-w-0"
            >
              <h2 className="text-[16px] font-medium text-[#05352C] px-[2px]">
                {section.title}
              </h2>
              <div className="flex flex-col gap-[10px] w-full min-w-0">
                {section.items.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => openDuaModal(item.dua, item.title)}
                    className="w-full min-h-[56px] py-[10px] px-[16px] rounded-[20px] bg-[#FFFFFF] flex flex-row items-center justify-between gap-[8px] cursor-pointer active:scale-[0.99] transition-transform shadow-xs min-w-0"
                  >
                    {/* Left Text Stack */}
                    <div className="flex-1 flex flex-col gap-[4px] pr-2 min-w-0">
                      <span className="text-[16px] font-medium leading-[19px] text-[#021B17] truncate">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-normal leading-[12px] text-[rgba(0,0,0,0.63)] line-clamp-1">
                        {item.subtitle}
                      </span>
                    </div>

                    {/* Right Circular Chevron Pill */}
                    <div
                      className="w-[36px] h-[36px] rounded-[36px] shrink-0 flex items-center justify-center"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(229, 229, 229, 0.56) 0%, rgba(238, 239, 237, 0.56) 65%, rgba(255, 255, 255, 0.56) 100%)",
                        border: "0.36px solid rgba(0, 0, 0, 0.07)",
                        boxShadow:
                          "0px 0px 1.512px rgba(0, 0, 0, 0.09), inset 0px 0.72px 0.72px #FFFFFF",
                      }}
                    >
                      <ChevronRight className="w-4 h-4 text-[rgba(0,0,0,0.63)] stroke-[2.5]" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </main>

        {/* 3. Expanded Dua Modal */}
        <DuaExpandedModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          customDua={activeModalDua}
          modalTitle={activeModalTitle}
        />

        {/* 4. Floating Bottom Liquid Glass Dock (3rd squircle active) */}
        <FloatingBottomNav activeTabOverride="dua" />
      </div>
    );
}
