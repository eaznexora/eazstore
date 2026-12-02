"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useOrder } from "@/context/OrderContext";
import { assetPath } from "@/utils/assetPath";
import { AddOrStepperButton } from "@/components/ui/AddOrStepperButton";
import FloatingBottomNav from "@/components/ui/FloatingBottomNav";
import HamburgerMenuModal from "@/components/home/HamburgerMenuModal";
import LocateQissaModal from "@/components/home/LocateQissaModal";
import ContactUsModal from "@/components/home/ContactUsModal";
import ProductDetailsModal, {
  ProductDetailsItem,
} from "@/components/home/ProductDetailsModal";
import DeliveryDetailsModal from "@/components/home/DeliveryDetailsModal";
import { Check } from "lucide-react";

// Meal Timing Card Data
interface MealTimingItem {
  id: string;
  title: string;
  timeStart: string;
  timeEnd: string;
  category: string;
  img: string;
}

const MEAL_TIMINGS: MealTimingItem[] = [
  {
    id: "breakfast",
    title: "Breakfast",
    timeStart: "7:00 AM",
    timeEnd: "12:00 PM",
    category: "Breakfast",
    img: "/images/breakfast.png",
  },
  {
    id: "lunch",
    title: "Lunch",
    timeStart: "12:00 PM",
    timeEnd: "4:00 PM",
    category: "Lunch",
    img: "/images/lunch.png",
  },
  {
    id: "snacks",
    title: "Snacks",
    timeStart: "4:00 PM",
    timeEnd: "7:00 PM",
    category: "Snacks",
    img: "/images/snacks.png",
  },
  {
    id: "dinner",
    title: "Dinner",
    timeStart: "7:00 PM",
    timeEnd: "12:00 AM",
    category: "Dinner",
    img: "/images/dinner.png",
  },
];

// Featured Dishes Carousel Slides
interface FeaturedDishSlide {
  card1: ProductDetailsItem;
  card2: ProductDetailsItem;
}

const FEATURED_SLIDES: FeaturedDishSlide[] = [
  {
    card1: {
      id: "chicken-dum-biryani",
      title: "Chicken Dum Biryani",
      desc: "Aromatic basmati rice layered with tender spiced chicken.",
      price: "24 AED",
      serves: "2 People",
      image: "/images/chicken-biryani.jpg",
    },
    card2: {
      id: "chicken-mandi",
      title: "Chicken Mandi",
      desc: "Smoky roasted chicken served over fragrant saffron mandi rice.",
      price: "28 AED",
      serves: "2 People",
      image: "/images/chicken-mandi.jpg",
    },
  },
  {
    card1: {
      id: "mutton-mandi",
      title: "Mutton Mandi",
      desc: "Slow-cooked tender lamb shank served atop wood-smoked mandi rice.",
      price: "38 AED",
      serves: "2 People",
      image: "/images/mutton-mandi.jpg",
    },
    card2: {
      id: "hyderabadi-biryani",
      title: "Hyderabadi Biryani",
      desc: "Authentic Nizam-style kachchi dum biryani with royal spices.",
      price: "26 AED",
      serves: "2 People",
      image: "/images/Hyderabadi-biryani.jpg",
    },
  },
  {
    card1: {
      id: "shawarma-chicken",
      title: "Chicken Shawarma Platter",
      desc: "Spit-roasted chicken shaved thin with garlic toum and warm kuboos.",
      price: "22 AED",
      serves: "1-2 People",
      image: "/images/shawarma-chicken.jpg",
    },
    card2: {
      id: "kerala-special-biryani",
      title: "Kerala Special Biryani",
      desc: "Malabar-style Kaima rice with roasted spices, ghee, and succulent chicken.",
      price: "28 AED",
      serves: "2 People",
      image: "/images/kerala-biryani.jpg",
    },
  },
];

// 6 Suggestions For You Items (Real Best Sellers from Restaurant Catalog)
const SUGGESTIONS_PRODUCTS: ProductDetailsItem[] = [
  {
    id: "chicken-dum-biryani",
    title: "Chicken Dum Biryani",
    desc: "Aromatic basmati rice slow-cooked on dum with tender spiced chicken.",
    price: "24 AED",
    serves: "2 People",
    image: "/images/chicken-biryani.jpg",
  },
  {
    id: "chicken-mandi",
    title: "Chicken Mandi",
    desc: "Smoky roasted chicken served over fragrant saffron mandi rice.",
    price: "28 AED",
    serves: "2 People",
    image: "/images/chicken-mandi.jpg",
  },
  {
    id: "schezwan-friedrice",
    title: "Schezwan Fried Rice",
    desc: "Wok-tossed aromatic rice fired up with red chilli Schezwan sauce.",
    price: "20 AED",
    serves: "2 People",
    image: "/images/schezwan-friedrice.jpg",
  },
  {
    id: "shawarma-chicken",
    title: "Chicken Shawarma Platter",
    desc: "Juicy spit-roasted marinated chicken shaved thin with creamy toum.",
    price: "22 AED",
    serves: "1-2 People",
    image: "/images/shawarma-chicken.jpg",
  },
  {
    id: "payam-pori",
    title: "Kerala Pazham Pori",
    desc: "Golden, crispy batter-fried ripe Nendran banana fritters.",
    price: "10 AED",
    serves: "1-2 People",
    image: "/images/payam-pori.jpg",
  },
  {
    id: "cheese-cake",
    title: "Classic Cheesecake",
    desc: "Velvety baked cream cheese slice on a buttery biscuit crust.",
    price: "18 AED",
    serves: "1 Person",
    image: "/images/cheese-cake.jpg",
  },
];

export default function HomePage() {
  const router = useRouter();

  // Modals State
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLocateOpen, setIsLocateOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductDetailsItem | null>(null);
  const [isDeliveryOpen, setIsDeliveryOpen] = useState(false);
  const { addItem } = useOrder();
  const [deliveryProduct, setDeliveryProduct] = useState<ProductDetailsItem | null>(null);

  // Featured Carousel State
  const [currentSlide, setCurrentSlide] = useState(0);

  // Suggestions Toggle State (grid | rows)
  const [viewMode, setViewMode] = useState<"grid" | "rows">("grid");

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: "Qissa Restaurant & Grill — Digital Menu",
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast("Page link copied to clipboard!");
    }
  };

  const handleAddToCart = (product: ProductDetailsItem) => {
    addItem({
      dishId: product.id,
      title: product.title,
      price: product.price,
      serves: product.serves,
      image: product.image,
      quantity: 1,
    });
  };

  const handleOpenDetails = (product: ProductDetailsItem) => {
    router.push(`/dish/${product.id}`);
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % FEATURED_SLIDES.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + FEATURED_SLIDES.length) % FEATURED_SLIDES.length);
  };

  return (
    <div className="relative w-full flex-1 flex flex-col bg-[#F4F6F3] min-h-screen">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-full bg-[#165F52] text-white text-[13px] font-medium shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <Check className="w-4 h-4 stroke-[2.5]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Content Area: Scrolls smoothly over the clean #F4F6F3 background */}
      <div className="relative z-10 flex flex-col pb-[calc(105px+env(safe-area-inset-bottom,0px))]">
        {/* ========================================================= */}
        {/* SECTION 1: HERO SECTION (min-h-[277px] relative)          */}
        {/* ========================================================= */}
        <section className="relative w-full min-h-[277px] overflow-hidden select-none flex flex-col justify-start">
          {/* Background Image: /images/hero-bg.png */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={assetPath("/images/hero-bg.png")}
            alt="Qissa Hero Background"
            className="w-full h-full object-cover object-center pointer-events-none absolute inset-0"
            onError={(e) => {
              (e.target as HTMLElement).style.display = "none";
            }}
          />

          {/* Top-Right Action Circles (top-[17px] right-[16px] flex items-center gap-[12px] sm:gap-[15px]) */}
          <div className="absolute top-[17px] right-[16px] flex items-center gap-[12px] sm:gap-[15px] z-20">
            {/* Share Button (50px × 50px rounded-full) */}
            <button
              onClick={handleShare}
              aria-label="Share"
              className="w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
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
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FFFFFF"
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

            {/* Hamburger Menu Button (50px × 50px rounded-full) */}
            <button
              onClick={() => setIsMenuOpen(true)}
              aria-label="Menu"
              className="w-[50px] h-[50px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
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
                width="20"
                height="16"
                viewBox="0 0 20 16"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="2" y1="2" x2="18" y2="2" />
                <line x1="2" y1="8" x2="18" y2="8" />
                <line x1="2" y1="14" x2="18" y2="14" />
              </svg>
            </button>
          </div>

          {/* Left Hero Content Stack */}
          <div className="relative pt-[32px] pb-[20px] pl-[16px] pr-[12px] w-full max-w-[66%] sm:max-w-[245px] flex flex-col items-start gap-[9px] sm:gap-[10px] z-20">
            {/* Brand Logo: /images/qissa-logo.png (w-[146px] sm:w-[161px] h-[58px] sm:h-[64px] object-contain) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetPath("/images/qissa-logo.png")}
              alt="Qissa Restaurant & Grill"
              className="w-[146px] sm:w-[161px] h-[58px] sm:h-[64px] object-contain object-left"
              onError={(e) => {
                // Inline text fallback if logo fails to load
                (e.target as HTMLElement).style.display = "none";
              }}
            />

            {/* Headline (20px/22px, font-medium, leading-[25px]/[27px], #FFFFFF) */}
            <h1 className="text-[20px] sm:text-[22px] font-medium leading-[25px] sm:leading-[27px] text-[#FFFFFF] tracking-tight">
              A Taste Worth Coming Back For.
            </h1>

            {/* Subtext (11.5px/12px, font-normal, leading-[15px], #FFFFFF) */}
            <p className="text-[11.5px] sm:text-[12px] font-normal leading-[15px] text-[#FFFFFF]">
              Enjoy Indian, Arabic, Indo-Chinese & Continental favourites, freshly prepared for you
            </p>

            {/* Primary CTA Button (w-full max-w-[227px] h-[32px] rounded-[89px] px-[12px] py-[5px]) */}
            <a
              href="https://wa.me/971556182340"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full max-w-[227px] h-[32px] rounded-[89px] px-[12px] py-[5px] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              style={{
                background: "#165F52",
                boxShadow: "inset 0px 1px 2.1px rgba(255, 255, 255, 0.49)",
              }}
            >
              <span className="text-[12px] font-normal text-[#FFFFFF] leading-none text-center whitespace-nowrap">
                Enquire on WhatsApp
              </span>
            </a>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 2: MEAL TIMING 2x2 GRID (mt-[11px] px-[15.5px])  */}
        {/* ========================================================= */}
        <section className="mt-[11px] px-[15.5px] grid grid-cols-2 gap-[10px] select-none">
          {MEAL_TIMINGS.map((meal) => (
            <div
              key={meal.id}
              onClick={() => router.push(`/meals/${meal.id}`)}
              className="w-full h-[104px] sm:h-[110px] rounded-[20px] py-[10px] px-[12px] sm:px-[15px] flex flex-col justify-between items-start relative overflow-hidden cursor-pointer active:scale-[0.98] transition-transform group"
              style={{
                background:
                  "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.65) 100%)",
                boxShadow:
                  "0px 3px 4px rgba(0, 0, 0, 0.18), inset 0px 2px 3.1px #FFFFFF",
                backdropFilter: "blur(1.75px)",
                WebkitBackdropFilter: "blur(1.75px)",
              }}
            >
              {/* Card Background PNG */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={assetPath(meal.img)}
                alt={meal.title}
                className="w-full h-full object-cover absolute inset-0 pointer-events-none transition-transform duration-500 group-hover:scale-105"
              />

              {/* Text Overlaid Cleanly on the Left (z-10) */}
              <div className="relative z-10 flex flex-col justify-between h-full pointer-events-none">
                {/* Title (15px, font-medium, #394B43) */}
                <h3 className="text-[15px] font-medium leading-none text-[#394B43]">
                  {meal.title}
                </h3>

                {/* Time Stacked Cleanly (12px, font-medium, leading-[130%], #394B43) */}
                <div className="text-[12px] font-medium leading-[130%] text-[#394B43] flex flex-col">
                  <span>{meal.timeStart}</span>
                  <span>{meal.timeEnd}</span>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* ========================================================= */}
        {/* SECTION 3: FEATURED DISHES CAROUSEL SECTION (mt-[11px])   */}
        {/* ========================================================= */}
        <section
          className="mt-[11px] w-full min-h-[468px] p-[15px] flex flex-col justify-center gap-[16px] relative overflow-hidden bg-[#0B3529] select-none"
          style={{
            backgroundImage: `url('${assetPath("/images/ramadan-special-bg.png")}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Subtle Ambient Radial Glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(ellipse at 50% -10%, rgba(212, 175, 55, 0.45) 0%, transparent 60%)",
            }}
            aria-hidden="true"
          />

          {/* Header Row (w-full h-[32px] flex justify-between items-center) */}
          <div className="relative z-10 w-full h-[32px] flex justify-between items-center">
            {/* Left Title: 20px, font-medium, leading-[22px], tracking-[-0.43px], #FFFFFF */}
            <h2 className="text-[20px] font-medium leading-[22px] tracking-[-0.43px] text-[#FFFFFF]">
              Featured Dishes
            </h2>

            {/* Right Pill Button: View All */}
            <button
              onClick={() => router.push("/menu")}
              className="w-[84px] h-[32px] rounded-[49px] bg-[#41615B] hover:bg-[#34514b] text-[#FFFFFF] text-[15px] font-medium flex items-center justify-center cursor-pointer active:scale-95 transition-all"
            >
              View All
            </button>
          </div>

          {/* 2-Column Dish Cards (w-full grid grid-cols-2 gap-[10px] sm:gap-[20px]) */}
          <div className="relative z-10 w-full grid grid-cols-2 gap-[10px] sm:gap-[20px]">
            {/* Card 1 */}
            {(() => {
              const dish = FEATURED_SLIDES[currentSlide].card1;
              return (
                <div
                  key={dish.id}
                  className="w-full h-auto min-h-[300px] sm:min-h-[338px] p-[10px] rounded-[25px] flex flex-col justify-between gap-[8px]"
                  style={{
                    background: "linear-gradient(180deg, #1D4C3D 0%, #205B4A 100%)",
                    border: "0.5px solid rgba(255, 255, 255, 0.48)",
                    boxShadow:
                      "0px 5px 8.3px rgba(0, 0, 0, 0.17), inset 0px 3px 5.5px rgba(255, 255, 255, 0.35), inset 0px -4px 5.5px rgba(255, 255, 255, 0.22)",
                    backdropFilter: "blur(5.85px)",
                    WebkitBackdropFilter: "blur(5.85px)",
                  }}
                >
                  {/* Square Dish Image */}
                  <div className="w-full aspect-square sm:aspect-auto sm:h-[169px] rounded-[20px] overflow-hidden bg-black/20 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={assetPath(dish.image)}
                      alt={dish.title}
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?q=80&w=600&auto=format&fit=crop";
                      }}
                    />
                  </div>

                  {/* Text & Actions Stack */}
                  <div className="flex flex-col gap-[7px] w-full pt-[2px]">
                    <div>
                      <h3 className="text-[14px] sm:text-[15px] font-medium leading-[18px] text-[#FFFFFF] line-clamp-1">
                        {dish.title}
                      </h3>
                      <p className="text-[11.5px] sm:text-[12px] italic font-normal leading-[15px] text-[#FFFFFF] mt-[1px] line-clamp-2 min-h-[30px]">
                        {dish.desc}
                      </p>
                    </div>

                    {/* Gold "Order" Pill */}
                    <button
                      onClick={() => handleOpenDetails(dish)}
                      className="w-full h-[36px] rounded-[89px] bg-[#F0DAA6] hover:bg-[#fae7ba] active:scale-95 transition-all text-[#094339] text-[15px] sm:text-[18px] font-medium flex items-center justify-center cursor-pointer"
                      style={{
                        boxShadow: "inset 0px 3px 5.5px #FDF4DD",
                      }}
                    >
                      Order
                    </button>

                    {/* Translucent "View" Pill */}
                    <button
                      onClick={() => handleOpenDetails(dish)}
                      className="w-full h-[33px] rounded-[49px] bg-[rgba(9,67,57,0.34)] hover:bg-[rgba(9,67,57,0.5)] active:scale-95 transition-all border border-[rgba(255,255,255,0.31)] text-[#FFFFFF] text-[15px] sm:text-[18px] font-medium flex items-center justify-center cursor-pointer"
                    >
                      View
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Card 2 */}
            {(() => {
              const dish = FEATURED_SLIDES[currentSlide].card2;
              return (
                <div
                  key={dish.id}
                  className="w-full h-auto min-h-[300px] sm:min-h-[338px] p-[10px] rounded-[25px] flex flex-col justify-between gap-[8px]"
                  style={{
                    background: "linear-gradient(180deg, #1D4C3D 0%, #205B4A 100%)",
                    border: "0.5px solid rgba(255, 255, 255, 0.48)",
                    boxShadow:
                      "0px 5px 8.3px rgba(0, 0, 0, 0.17), inset 0px 3px 5.5px rgba(255, 255, 255, 0.35), inset 0px -4px 5.5px rgba(255, 255, 255, 0.22)",
                    backdropFilter: "blur(5.85px)",
                    WebkitBackdropFilter: "blur(5.85px)",
                  }}
                >
                  {/* Square Dish Image */}
                  <div className="w-full aspect-square sm:aspect-auto sm:h-[169px] rounded-[20px] overflow-hidden bg-black/20 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={assetPath(dish.image)}
                      alt={dish.title}
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop";
                      }}
                    />
                  </div>

                  {/* Text & Actions Stack */}
                  <div className="flex flex-col gap-[7px] w-full pt-[2px]">
                    <div>
                      <h3 className="text-[14px] sm:text-[15px] font-medium leading-[18px] text-[#FFFFFF] line-clamp-1">
                        {dish.title}
                      </h3>
                      <p className="text-[11.5px] sm:text-[12px] font-normal leading-[15px] text-[#FFFFFF] mt-[1px] line-clamp-2 min-h-[30px]">
                        {dish.desc}
                      </p>
                    </div>

                    {/* Gold "Order" Pill */}
                    <button
                      onClick={() => handleOpenDetails(dish)}
                      className="w-full h-[36px] rounded-[89px] bg-[#F0DAA6] hover:bg-[#fae7ba] active:scale-95 transition-all text-[#094339] text-[15px] sm:text-[18px] font-medium flex items-center justify-center cursor-pointer"
                      style={{
                        boxShadow: "inset 0px 3px 5.5px #FDF4DD",
                      }}
                    >
                      Order
                    </button>

                    {/* Translucent "View" Pill */}
                    <button
                      onClick={() => handleOpenDetails(dish)}
                      className="w-full h-[33px] rounded-[49px] bg-[rgba(9,67,57,0.34)] hover:bg-[rgba(9,67,57,0.5)] active:scale-95 transition-all border border-[rgba(255,255,255,0.31)] text-[#FFFFFF] text-[15px] sm:text-[18px] font-medium flex items-center justify-center cursor-pointer"
                    >
                      View
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Bottom Carousel Controls (w-full h-[36px] flex justify-between items-center) */}
          <div className="relative z-10 w-full h-[36px] flex justify-between items-center px-[5px]">
            {/* Left < Frosted Circle (36px × 36px) */}
            <button
              onClick={handlePrevSlide}
              aria-label="Previous slide"
              className="w-[36px] h-[36px] rounded-full flex items-center justify-center bg-[rgba(255,255,255,0.18)] hover:bg-[rgba(255,255,255,0.28)] border border-[rgba(255,255,255,0.25)] text-white cursor-pointer active:scale-90 transition-all"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            {/* Center 3-Dot Indicator */}
            <div className="flex items-center gap-[6px]">
              {FEATURED_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`rounded-full transition-all cursor-pointer ${
                    currentSlide === idx
                      ? "w-[8px] h-[8px] bg-[#FFFFFF]"
                      : "w-[6px] h-[6px] bg-[rgba(255,255,255,0.3)] hover:bg-[rgba(255,255,255,0.5)]"
                  }`}
                />
              ))}
            </div>

            {/* Right > Frosted Circle (36px × 36px) */}
            <button
              onClick={handleNextSlide}
              aria-label="Next slide"
              className="w-[36px] h-[36px] rounded-full flex items-center justify-center bg-[rgba(255,255,255,0.18)] hover:bg-[rgba(255,255,255,0.28)] border border-[rgba(255,255,255,0.25)] text-white cursor-pointer active:scale-90 transition-all"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 4: SPECIAL OFFERS & "SUGGESTIONS FOR YOU" GRID   */}
        {/* ========================================================= */}
        <section className="mt-[16px] px-[15.5px] flex flex-col select-none">
          {/* 1. Promotional Banner (w-full h-[188px] rounded-[25px] overflow-hidden) */}
          <a
            href="https://wa.me/971556182340?text=Assalam%20Alaikum%2C%20I%20would%20like%20to%20know%20more%20about%20Qissa%20Special%20Dining%20Offers"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Qissa Special Dining Offers"
            className="w-full h-[188px] rounded-[25px] overflow-hidden relative block shadow-sm cursor-pointer group active:scale-[0.99] transition-transform"
          >
            {/* Exported Figma banner PNG with fallback to special-offers-banner.png */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetPath("/images/special-dining-offers.png")}
              alt="Qissa — Special Dining Offers"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                const img = e.target as HTMLImageElement;
                if (!img.src.includes("special-offers-banner.png")) {
                  img.src = assetPath("/images/special-offers-banner.png");
                }
              }}
            />

            {/* Gradient fallback layout underneath image */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#062A1F] via-[#0B3B2B] to-[#124E3B] p-5 flex flex-col justify-between text-white -z-10">
              <div>
                <p className="text-[10px] tracking-[0.2em] font-semibold text-[#E5C16C] uppercase">
                  QISSA RESTAURANT & GRILL
                </p>
                <h3 className="text-xl font-bold font-serif text-white mt-1">
                  Special Dining Offers
                </h3>
                <p className="text-[11.5px] text-white/80 max-w-[240px] mt-1 leading-snug">
                  Enjoy our signature dishes at exclusive offers, only at QISSA.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#165F52] text-white text-[11px] font-medium border border-white/20">
                  Order Now on WhatsApp →
                </span>
              </div>
            </div>
          </a>

          {/* 2. "Suggestions for you" Header & Grid/Rows Toggle (py-[15px] w-full min-h-[62px]) */}
          <div className="py-[15px] w-full min-h-[62px] flex justify-between items-center gap-2">
            {/* Left Heading: 18.5px/21px, font-medium, leading-[24px], #000000 */}
            <h2 className="text-[18.5px] sm:text-[21px] font-medium leading-[24px] text-[#000000]">
              Suggestions for you
            </h2>

            {/* Right Segmented Toggle (w-[136px] sm:w-[155px] h-[32px] p-[2px] rounded-[59px] bg-[#FFFFFF] flex items-center shadow-sm relative isolate shrink-0) */}
            <div className="w-[136px] sm:w-[155px] h-[32px] p-[2px] rounded-[59px] bg-[#FFFFFF] flex items-center shadow-sm relative isolate shrink-0">
              {/* Sliding Pill Indicator with spring transition */}
              <div
                className="absolute top-[2px] bottom-[2px] w-[calc(50%-2px)] rounded-[1000px] bg-[#32433B] shadow-[0px_2px_20px_rgba(0,0,0,0.06)] pointer-events-none transition-transform duration-[380ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                style={{
                  transform:
                    viewMode === "grid"
                      ? "translateX(0px)"
                      : "translateX(calc(100%))",
                  left: "2px",
                }}
              />
              {/* Grid Toggle Button */}
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`relative z-10 h-[28px] flex-1 rounded-[1000px] text-[13.33px] font-medium tracking-[-0.08px] transition-colors duration-200 cursor-pointer flex items-center justify-center ${
                  viewMode === "grid" ? "text-[#FFFFFF]" : "text-[#000000]"
                }`}
              >
                Grid
              </button>

              {/* Rows Toggle Button */}
              <button
                type="button"
                onClick={() => setViewMode("rows")}
                className={`relative z-10 h-[28px] flex-1 rounded-[1000px] text-[13.33px] font-medium tracking-[-0.08px] transition-colors duration-200 cursor-pointer flex items-center justify-center ${
                  viewMode === "rows" ? "text-[#FFFFFF]" : "text-[#000000]"
                }`}
              >
                Rows
              </button>
            </div>
          </div>

          {/* 3. 6-Card (3x2) Suggestions Grid or Rows */}
          {viewMode === "grid" ? (
            <div className="grid grid-cols-2 gap-[9px] w-full justify-items-center">
              {SUGGESTIONS_PRODUCTS.map((dish, idx) => (
                <div
                  key={`grid-${dish.id}-${idx}`}
                  className="ios-card-morph w-full max-w-[195px] h-auto min-h-[340px] sm:min-h-[376px] p-[10px] rounded-[25px] flex flex-col items-center gap-[8px] sm:gap-[10px] box-border"
                  style={{
                    animationDelay: `${idx * 40}ms`,
                    background:
                      "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 29.33%, rgba(255, 255, 255, 0.72) 100%)",
                    border: "0.5px solid rgba(255, 255, 255, 0.2)",
                    boxShadow:
                      "0px 5px 5px rgba(0, 0, 0, 0.12), inset 0px 1px 2px #FFFFFF",
                    backdropFilter: "blur(9.35px)",
                    WebkitBackdropFilter: "blur(9.35px)",
                  }}
                >
                  {/* 1. Product Image (aspect-square sm:h-[174px] rounded-[20px] object-cover shrink-0) */}
                  <div
                    onClick={() => handleOpenDetails(dish)}
                    className="w-full aspect-square sm:aspect-auto sm:h-[174px] rounded-[20px] overflow-hidden bg-black/5 shrink-0 cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={assetPath(dish.image)}
                      alt={dish.title}
                      className="w-full h-full rounded-[20px] object-cover hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600&auto=format&fit=crop";
                      }}
                    />
                  </div>

                  {/* 2. Content & Action Stack */}
                  <div className="w-full flex-1 flex flex-col items-start gap-[6px] sm:gap-[7px] min-w-0">
                    {/* Dish Title */}
                    <h3
                      onClick={() => handleOpenDetails(dish)}
                      className="w-full min-h-[34px] text-[14px] sm:text-[15px] font-medium leading-[17px] sm:leading-[18px] text-[#021B17] line-clamp-2 cursor-pointer hover:underline"
                    >
                      {dish.title}
                    </h3>

                    {/* Serving Pill & Price Row */}
                    <div className="w-full min-h-[22px] flex flex-row justify-between items-center gap-[4px]">
                      {/* Left Serving Badge */}
                      <div className="px-[6px] sm:px-[8px] h-[19px] rounded-[58px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center shrink min-w-0">
                        <span className="text-[10.5px] sm:text-[11.5px] italic font-normal leading-none text-[#0F493F] whitespace-nowrap truncate">
                          {dish.serves}
                        </span>
                      </div>

                      {/* Right Price */}
                      <span className="text-[14px] sm:text-[17px] font-semibold leading-[20px] text-right text-[#021B17] whitespace-nowrap shrink-0">
                        {dish.price}
                      </span>
                    </div>

                    {/* Italic Description */}
                    <p className="w-full min-h-[42px] text-[11.5px] sm:text-[12px] italic font-normal leading-[14px] sm:leading-[15px] text-[rgba(0,0,0,0.63)] line-clamp-3">
                      {dish.desc}
                    </p>

                    {/* Dual Stacked Action Buttons */}
                    <div className="w-full flex flex-col items-start gap-[5px] mt-auto pt-[2px]">
                      {/* Top Button: Add / Stepper */}
                      <AddOrStepperButton
                        dishId={dish.id}
                        title={dish.title}
                        price={dish.price}
                        serves={dish.serves}
                        image={dish.image}
                        variant="grid"
                        textSizeClass="text-[14px] sm:text-[16px]"
                      />

                      {/* Bottom Button: Order Now */}
                      <button
                        type="button"
                        onClick={() => handleOpenDetails(dish)}
                        className="w-full h-[31px] py-[5px] px-[12px] rounded-[89px] bg-[#32433B] hover:bg-[#25322c] border border-[rgba(103,103,103,0.34)] shadow-[inset_0px_1px_2.1px_rgba(255,255,255,0.49)] flex items-center justify-center text-[14px] sm:text-[16px] font-normal leading-[19px] text-[#FFFFFF] cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
                      >
                        Order Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Rows Layout: Horizontal Row Card */
            <div className="flex flex-col gap-[12px] w-full">
              {SUGGESTIONS_PRODUCTS.map((dish, idx) => (
                <div
                  key={`row-${dish.id}-${idx}`}
                  className="ios-card-morph w-full h-auto min-h-[164px] sm:h-[187px] p-[10px] rounded-[25px] flex flex-col justify-center gap-[10px] box-border"
                  style={{
                    animationDelay: `${idx * 40}ms`,
                    background:
                      "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 29.33%, rgba(255, 255, 255, 0.72) 100%)",
                    border: "0.5px solid rgba(255, 255, 255, 0.2)",
                    boxShadow:
                      "0px 5px 5px rgba(0, 0, 0, 0.12), inset 0px 1px 2px #FFFFFF",
                    backdropFilter: "blur(9.35px)",
                    WebkitBackdropFilter: "blur(9.35px)",
                  }}
                >
                  {/* Top Content Row */}
                  <div className="w-full min-h-[104px] sm:h-[125px] flex flex-row justify-between items-start gap-[10px]">
                    {/* Left Square Image */}
                    <div
                      onClick={() => handleOpenDetails(dish)}
                      className="w-[104px] h-[104px] sm:w-[126px] sm:h-[125px] rounded-[20px] overflow-hidden bg-black/5 shrink-0 cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={assetPath(dish.image)}
                        alt={dish.title}
                        className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = assetPath("/images/chicken-biryani.jpg");
                        }}
                      />
                    </div>

                    {/* Right Info Stack */}
                    <div className="flex-1 min-h-[104px] sm:h-[125px] py-[2px] sm:py-[6px] flex flex-col justify-between items-start min-w-0 gap-[4px]">
                      <h3
                        onClick={() => handleOpenDetails(dish)}
                        className="text-[16px] sm:text-[18px] font-medium leading-[20px] sm:leading-[22px] text-[#021B17] truncate w-full cursor-pointer"
                      >
                        {dish.title}
                      </h3>

                      <div className="w-full flex flex-row justify-between items-center gap-[6px]">
                        <div className="px-[7px] sm:px-[8px] h-[19px] rounded-[58px] bg-[rgba(112,171,144,0.37)] flex items-center justify-center shrink min-w-0">
                          <span className="text-[11px] sm:text-[12px] italic font-normal leading-none text-[#0F493F] whitespace-nowrap truncate">
                            {dish.serves}
                          </span>
                        </div>
                        <span className="text-[17px] sm:text-[20px] font-semibold leading-[22px] text-[#021B17] whitespace-nowrap shrink-0">
                          {dish.price}
                        </span>
                      </div>

                      <p className="text-[11.5px] sm:text-[12px] italic font-normal leading-[15px] text-[rgba(0,0,0,0.63)] line-clamp-2">
                        {dish.desc}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Side-by-Side Buttons (h-[31px], gap-[5px]) */}
                  <div className="w-full h-[31px] flex flex-row items-center gap-[5px]">
                    <AddOrStepperButton
                      dishId={dish.id}
                      title={dish.title}
                      price={dish.price}
                      serves={dish.serves}
                      image={dish.image}
                      variant="row"
                      textSizeClass="text-[14px] sm:text-[16px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleOpenDetails(dish)}
                      className="flex-1 h-[31px] rounded-[89px] bg-[#32433B] hover:bg-[#25322c] border border-[rgba(103,103,103,0.34)] shadow-[inset_0px_1px_2.1px_rgba(255,255,255,0.49)] flex items-center justify-center text-[14px] sm:text-[16px] font-normal text-[#FFFFFF] cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
                    >
                      Order Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. Bottom Full-Width CTA Button: "View Our Complete Menu" */}
          <div className="py-[15px] w-full">
            <button
              onClick={() => router.push("/menu")}
              className="w-full h-[39px] rounded-[20px] bg-[#32433B] hover:bg-[#25322c] active:scale-95 transition-all text-[#FFFFFF] text-[16px] font-medium flex items-center justify-center cursor-pointer"
              style={{
                boxShadow: "inset 0px 4px 4px rgba(255, 255, 255, 0.24)",
              }}
            >
              View Our Complete Menu
            </button>
          </div>
        </section>
      </div>

      {/* Floating Bottom Navigation Bar (Dock: 363px x 75px, rounded-[25px]) */}
      <FloatingBottomNav />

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

      {/* Interactive Product Details Liquid Glass Modal */}
      <ProductDetailsModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
        onAddToCart={(product) => {
          handleAddToCart(product);
        }}
        onOrderNow={(product) => {
          setDeliveryProduct(product);
          setSelectedProduct(null);
          setIsDeliveryOpen(true);
        }}
      />

      {/* Interactive Delivery Details Liquid Glass Modal (with 2 km Barsha Heights Geofencing) */}
      <DeliveryDetailsModal
        isOpen={isDeliveryOpen}
        onClose={() => {
          setIsDeliveryOpen(false);
          setDeliveryProduct(null);
        }}
        onBack={() => {
          setIsDeliveryOpen(false);
          setSelectedProduct(deliveryProduct);
        }}
        product={deliveryProduct}
      />
    </div>
  );
}
