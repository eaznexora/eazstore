"use client";

import React, { useState, useMemo, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useOrder } from "@/context/OrderContext";
import { assetPath } from "@/utils/assetPath";
import { AddOrStepperButton } from "@/components/ui/AddOrStepperButton";
import FloatingBottomNav from "@/components/ui/FloatingBottomNav";
import ProductDetailsModal, {
  ProductDetailsItem,
} from "@/components/home/ProductDetailsModal";
import DeliveryDetailsModal from "@/components/home/DeliveryDetailsModal";
import HamburgerMenuModal from "@/components/home/HamburgerMenuModal";
import { Check } from "lucide-react";

// ==========================================
// 1. DATA MODELS & CATEGORIES
// ==========================================
export type MenuCategoryName =
  | "Biryani & Pulao"
  | "Arabic & Mandi"
  | "Indian Curries & Breads"
  | "Indo-Chinese"
  | "Snacks & Chai"
  | "Desserts & Coffee";

export interface MenuItem {
  id: string;
  title: string;
  category: MenuCategoryName;
  serves: string;
  price: string;
  desc: string;
  image: string;
}

interface CategoryInfo {
  id: string;
  name: MenuCategoryName;
  image: string;
  desc: string;
}

const CATEGORIES_DATA: CategoryInfo[] = [
  {
    id: "cat-biryani-pulao",
    name: "Biryani & Pulao",
    image: "/images/cat-biryani-real.png",
    desc: "Fragrant long-grain basmati rice layered with aromatic spices, slow-cooked meats, and coastal flavours.",
  },
  {
    id: "cat-arabic-mandi",
    name: "Arabic & Mandi",
    image: "/images/cat-arabic-real.png",
    desc: "Traditional Arabian slow-roasted meats, fragrant spiced rice, and smoky shawarma favourites.",
  },
  {
    id: "cat-indian-curries",
    name: "Indian Curries & Breads",
    image: "/images/cat-curries-real.png",
    desc: "Rich homestyle gravies, spiced minced delicacies, and flaky Malabar parottas.",
  },
  {
    id: "cat-indo-chinese",
    name: "Indo-Chinese",
    image: "/images/cat-chinese-real.png",
    desc: "Wok-tossed noodles, fiery Schezwan rice, and bold Indo-Chinese gravies.",
  },
  {
    id: "cat-snacks-chai",
    name: "Snacks & Chai",
    image: "/images/cat-snacks-real.png",
    desc: "Crispy evening fritters, authentic Kerala Pazham Pori, and freshly brewed Karak tea.",
  },
  {
    id: "cat-desserts-coffee",
    name: "Desserts & Coffee",
    image: "/images/cat-desserts-real.png",
    desc: "Indulgent slices and freshly brewed coffee to end your meal on a sweet note.",
  },
];

// All 23 Authentic Restaurant Products
const ALL_MENU_ITEMS: MenuItem[] = [
  // 1. BIRYANI & PULAO
  {
    id: "chicken-dum-biryani",
    title: "Chicken Dum Biryani",
    category: "Biryani & Pulao",
    serves: "2 People",
    price: "24 AED",
    desc: "Aromatic basmati rice slow-cooked on dum with tender spiced chicken and saffron.",
    image: "/images/chicken-biryani.jpg",
  },
  {
    id: "hyderabadi-biryani",
    title: "Hyderabadi Biryani",
    category: "Biryani & Pulao",
    serves: "2 People",
    price: "26 AED",
    desc: "Authentic Nizam-style kachchi dum biryani infused with caramelized onions, mint, and royal spices.",
    image: "/images/Hyderabadi-biryani.jpg",
  },
  {
    id: "kerala-special-biryani",
    title: "Kerala Special Biryani",
    category: "Biryani & Pulao",
    serves: "2 People",
    price: "28 AED",
    desc: "Malabar-style short-grain Kaima rice layered with roasted spices, ghee, and succulent chicken.",
    image: "/images/kerala-biryani.jpg",
  },
  {
    id: "chicken-pulao",
    title: "Chicken Pulao",
    category: "Biryani & Pulao",
    serves: "2 People",
    price: "22 AED",
    desc: "Light, fragrant yakhni-infused basmati rice cooked with juicy chicken pieces and whole spices.",
    image: "/images/chicken-pulao.jpg",
  },
  {
    id: "mutton-pulao",
    title: "Mutton Pulao",
    category: "Biryani & Pulao",
    serves: "2 People",
    price: "30 AED",
    desc: "Slow-simmered tender mutton broth rice delicacy finished with browned onions and ghee.",
    image: "/images/mutton-pulao.jpg",
  },
  {
    id: "prawns-pulao",
    title: "Prawns Pulao",
    category: "Biryani & Pulao",
    serves: "2 People",
    price: "32 AED",
    desc: "Coastal-spiced juicy prawns tossed with fragrant basmati rice, curry leaves, and herbs.",
    image: "/images/prawns-pulao.jpg",
  },

  // 2. ARABIC & MANDI
  {
    id: "chicken-mandi",
    title: "Chicken Mandi",
    category: "Arabic & Mandi",
    serves: "2 People",
    price: "28 AED",
    desc: "Smoky, fall-off-the-bone Yemeni roasted chicken served over fragrant saffron mandi rice.",
    image: "/images/chicken-mandi.jpg",
  },
  {
    id: "mutton-mandi",
    title: "Mutton Mandi",
    category: "Arabic & Mandi",
    serves: "2 People",
    price: "38 AED",
    desc: "Slow-cooked tender lamb shank served atop aromatic wood-smoked mandi rice and nuts.",
    image: "/images/mutton-mandi.jpg",
  },
  {
    id: "majboos",
    title: "Chicken Majboos",
    category: "Arabic & Mandi",
    serves: "2 People",
    price: "26 AED",
    desc: "Traditional Gulf-spiced rice simmered with loomi (dried lime), saffron, and roasted chicken.",
    image: "/images/majboos.jpg",
  },
  {
    id: "shawarma-chicken",
    title: "Chicken Shawarma Platter",
    category: "Arabic & Mandi",
    serves: "1-2 People",
    price: "22 AED",
    desc: "Juicy spit-roasted marinated chicken shaved thin with creamy toum, pickles, and warm kuboos.",
    image: "/images/shawarma-chicken.jpg",
  },
  {
    id: "mutton-shawarma",
    title: "Mutton Shawarma Platter",
    category: "Arabic & Mandi",
    serves: "1-2 People",
    price: "26 AED",
    desc: "Tender spiced lamb shawarma carved fresh and served with tahini, sumac onions, and flatbread.",
    image: "/images/mutton-shawarma.jpg",
  },

  // 3. INDIAN CURRIES & BREADS
  {
    id: "keema",
    title: "Mutton Keema Masala",
    category: "Indian Curries & Breads",
    serves: "2 People",
    price: "25 AED",
    desc: "Slow-cooked minced mutton simmered with ginger, green chillies, garam masala, and fresh coriander.",
    image: "/images/keema.jpg",
  },
  {
    id: "egg-masala",
    title: "Egg Masala Curry",
    category: "Indian Curries & Breads",
    serves: "1-2 People",
    price: "16 AED",
    desc: "Boiled farm eggs simmered in a rich roasted onion, tomato, and Malabar spice gravy.",
    image: "/images/egg-masala.jpg",
  },
  {
    id: "parotta",
    title: "Malabar Parotta (2 Pcs)",
    category: "Indian Curries & Breads",
    serves: "1 Person",
    price: "6 AED",
    desc: "Crispy, multi-layered flaky flatbread griddled golden—perfect companion for keema and egg masala.",
    image: "/images/parotta.jpg",
  },

  // 4. INDO-CHINESE
  {
    id: "schezwan-friedrice",
    title: "Schezwan Fried Rice",
    category: "Indo-Chinese",
    serves: "2 People",
    price: "20 AED",
    desc: "Wok-tossed aromatic rice fired up with house-made red chilli Schezwan sauce and crunchy veggies.",
    image: "/images/schezwan-friedrice.jpg",
  },
  {
    id: "schezwan-noodles",
    title: "Schezwan Noodles",
    category: "Indo-Chinese",
    serves: "2 People",
    price: "20 AED",
    desc: "Hakka noodles tossed on high flame with fiery Schezwan pepper paste, garlic, and spring onions.",
    image: "/images/schezwan-noodles.jpg",
  },
  {
    id: "manchurian-gravy",
    title: "Manchurian Gravy",
    category: "Indo-Chinese",
    serves: "2 People",
    price: "22 AED",
    desc: "Crispy golden dumplings simmered in a savory soy, ginger, garlic, and coriander Manchurian sauce.",
    image: "/images/manchurian-gravy.jpg",
  },

  // 5. SNACKS & CHAI
  {
    id: "payam-pori",
    title: "Kerala Pazham Pori",
    category: "Snacks & Chai",
    serves: "1-2 People",
    price: "10 AED",
    desc: "Golden, crispy batter-fried ripe Nendran banana fritters—the iconic Malabar tea-time classic.",
    image: "/images/payam-pori.jpg",
  },
  {
    id: "onion-bhajiye",
    title: "Crispy Onion Bhajiye",
    category: "Snacks & Chai",
    serves: "2 People",
    price: "10 AED",
    desc: "Crunchy spiced onion fritters fried golden and served hot with tangy mint-tamarind chutney.",
    image: "/images/onion-bhajiye.jpg",
  },
  {
    id: "Tea",
    title: "Qissa Karak Tea",
    category: "Snacks & Chai",
    serves: "1 Person",
    price: "5 AED",
    desc: "Rich, aromatic cardamom and saffron brewed milk tea—strong, creamy, and comforting.",
    image: "/images/Tea.jpg",
  },

  // 6. DESSERTS & COFFEE
  {
    id: "cheese-cake",
    title: "Classic Cheesecake",
    category: "Desserts & Coffee",
    serves: "1 Person",
    price: "18 AED",
    desc: "Velvety baked cream cheese slice on a buttery biscuit crust with a rich berry glaze.",
    image: "/images/cheese-cake.jpg",
  },
  {
    id: "chocolate-pastry",
    title: "Rich Chocolate Pastry",
    category: "Desserts & Coffee",
    serves: "1 Person",
    price: "15 AED",
    desc: "Moist dark Belgian chocolate sponge layered with silky chocolate ganache.",
    image: "/images/chocolate-pastry.jpg",
  },
  {
    id: "Coffee",
    title: "Artisan Brewed Coffee",
    category: "Desserts & Coffee",
    serves: "1 Person",
    price: "10 AED",
    desc: "Smooth, freshly brewed aromatic coffee crafted to pair with our desserts and snacks.",
    image: "/images/Coffee.jpg",
  },
];

// Popular Picks Slides for the 2-Column Emerald Carousel
const POPULAR_SLIDES = [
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
      desc: "Smoky, fall-off-the-bone roasted chicken over mandi rice.",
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

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F6F3]" />}>
      <MenuPageContent />
    </Suspense>
  );
}

function MenuPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addItem } = useOrder();

  // State management
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "rows">("grid");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [cartToast, setCartToast] = useState<{ show: boolean; title: string }>({
    show: false,
    title: "",
  });

  // Modals state
  const [selectedProduct, setSelectedProduct] = useState<ProductDetailsItem | null>(null);
  const [isDeliveryOpen, setIsDeliveryOpen] = useState(false);
  const [deliveryProduct, setDeliveryProduct] = useState<ProductDetailsItem | null>(null);
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Sticky Category Pill Bar State & Refs
  const originalCategoryStripRef = useRef<HTMLDivElement>(null);
  const stickyPillsRowRef = useRef<HTMLDivElement>(null);
  const [isStickyVisible, setIsStickyVisible] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("Biryani & Pulao");

  // Scroll listener for sticky visibility and live scroll-spy
  useEffect(() => {
    const handleScroll = () => {
      // 1. Sticky visibility: appears only after original category strip scrolls completely above the viewport
      if (originalCategoryStripRef.current) {
        const stripRect = originalCategoryStripRef.current.getBoundingClientRect();
        // When bottom of original category cards has scrolled past top edge of viewport (<= 0)
        setIsStickyVisible(stripRect.bottom <= 0);
      }

      // 2. Scroll-spy to highlight current visible section
      const sections = CATEGORIES_DATA.map((cat) => ({
        name: cat.name,
        id: cat.id,
        el: document.getElementById(`category-section-${cat.id}`),
      }));

      for (let i = sections.length - 1; i >= 0; i--) {
        const sec = sections[i];
        if (sec.el) {
          const rect = sec.el.getBoundingClientRect();
          if (rect.top <= 140) {
            setActiveCategory(sec.name);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Auto-scroll sticky pill row horizontally ONLY (never hijack vertical page scroll)
  useEffect(() => {
    const container = stickyPillsRowRef.current;
    if (!container || !isStickyVisible) return;
    const activePill = container.querySelector(
      `[data-category="${activeCategory}"]`
    ) as HTMLElement | null;

    if (activePill) {
      const targetLeft =
        activePill.offsetLeft - container.clientWidth / 2 + activePill.clientWidth / 2;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: "smooth",
      });
    }
  }, [activeCategory, isStickyVisible]);

  // Smooth scroll to category section
  const scrollToCategory = (categoryName: string, categoryId: string) => {
    setActiveCategory(categoryName);
    if (searchQuery) setSearchQuery("");
    if (selectedCategory) setSelectedCategory(null);

    setTimeout(() => {
      const el = document.getElementById(`category-section-${categoryId}`);
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const targetY = rect.top + scrollTop - 75; // 75px offset so sticky bar doesn't cover title
        window.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });
      }
    }, 40);
  };

  // Sync category from URL param if present (e.g. /menu?category=Breakfast)
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) {
      const match = CATEGORIES_DATA.find(
        (c) => c.name.toLowerCase() === cat.toLowerCase()
      );
      if (match) {
        setSelectedCategory(match.name);
      }
    }
  }, [searchParams]);

  // Handle Add to Cart (triggers global Liquid Glass Alert)
  const handleAddToCart = (dish: MenuItem | ProductDetailsItem) => {
    addItem({
      dishId: dish.id,
      title: dish.title,
      price: dish.price,
      serves: dish.serves,
      image: dish.image,
      quantity: 1,
    });
    setCartCount((prev) => prev + 1);
  };

  // Navigate to Dedicated Dish Details Page
  const handleOpenDetails = (dish: MenuItem | ProductDetailsItem) => {
    router.push(`/dish/${dish.id}`);
  };

  // Popular Picks Carousel controls
  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? POPULAR_SLIDES.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev === POPULAR_SLIDES.length - 1 ? 0 : prev + 1));
  };

  // Dynamic search and category filtering
  const filteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return CATEGORIES_DATA.map((cat) => {
      // Filter items in this category
      let items = ALL_MENU_ITEMS.filter((item) => item.category === cat.name);

      if (q) {
        items = items.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.desc.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q)
        );
      }

      return {
        ...cat,
        items,
      };
    }).filter((cat) => {
      // If a category pill is actively clicked, only show that category
      if (selectedCategory && cat.name !== selectedCategory) {
        return false;
      }
      // If searching, only show categories that have matching items
      if (q) {
        return cat.items.length > 0;
      }
      return true;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="w-full sm:max-w-[430px] sm:mx-auto min-h-screen bg-[#F4F6F3] relative pb-[calc(115px+env(safe-area-inset-bottom,0px))] select-none flex flex-col overflow-x-clip">
      {/* ========================================================= */}
      {/* STICKY COMPACT CATEGORY PILL BAR (image_a513e5.png)        */}
      {/* ========================================================= */}
      <div className="fixed top-0 left-0 right-0 flex justify-center z-30 pointer-events-none select-none">
        <div
          className={`w-full sm:max-w-[430px] transition-[transform,opacity] duration-250 ease-out ${
            isStickyVisible
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 -translate-y-full pointer-events-none"
          }`}
        >
          {/* Top Gold Accent Bar (5px) & Pale-Sage Backdrop */}
          <div className="w-full bg-[#F4F6F3]/95 backdrop-blur-md border-t-[5px] border-t-[#A06D2A] shadow-[0px_4px_14px_rgba(0,0,0,0.06)] py-[10px] px-[16px]">
            {/* Horizontal Scrollable Pill Row */}
            <div
              ref={stickyPillsRowRef}
              className="flex flex-row items-center gap-[10px] overflow-x-auto no-scrollbar"
            >
              {CATEGORIES_DATA.map((cat) => {
                const isActive = (activeCategory || "Biryani & Pulao") === cat.name;

                return (
                  <button
                    key={`sticky-${cat.id}`}
                    data-category={cat.name}
                    type="button"
                    onClick={() => scrollToCategory(cat.name, cat.id)}
                    className="h-[44px] px-[22px] rounded-[16px] text-[16px] font-medium whitespace-nowrap shrink-0 flex items-center justify-center transition-colors duration-200 ease-out cursor-pointer active:scale-95"
                    style={
                      isActive
                        ? {
                            background:
                              "linear-gradient(180deg, #32433B 0%, #24352D 100%)",
                            boxShadow:
                              "inset 0px 2px 3px rgba(255, 255, 255, 0.25), 0px 2px 6px rgba(50, 67, 59, 0.22)",
                            color: "#FFFFFF",
                          }
                        : {
                            background:
                              "linear-gradient(180deg, #ECECEC 0%, #FFFFFF 100%)",
                            border: "0.8px solid #DCDCDC",
                            boxShadow:
                              "inset 0px 3px 3px #FFFFFF, 0px 2px 5px rgba(0, 0, 0, 0.04)",
                            color: "#26352E",
                          }
                    }
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Cart Toast Notification */}
      {cartToast.show && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#165F52] text-white text-xs font-medium shadow-lg flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-emerald-300" />
          <span>Added {cartToast.title} to order</span>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. TOP EMERALD HEADER (h-[188px]) + GOLD STRIP (h-[5px])  */}
      {/* ========================================================= */}
      <header
        className="w-full h-[188px] relative z-20 overflow-hidden flex flex-col justify-between"
        style={{
          backgroundColor: "#32433B",
          backgroundImage: `url('${assetPath("/images/menu-bg.png")}')`,
          backgroundSize: "cover",
          backgroundPosition: "center right",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Top Logo Row (top-[18px] left-[16px] w-[calc(100%-32px)] h-[54px]) */}
        <div className="pt-[18px] px-[16px] w-full flex justify-between items-center">
          {/* Left Brand Logo */}
          <Link
            href="/"
            className="w-[151px] h-[54px] block transition-transform active:scale-95"
            aria-label="Qissa Home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetPath("/images/qissa-logo.png")}
              alt="Qissa Restaurant & Grill"
              className="w-[151px] h-[54px] object-contain"
            />
          </Link>
        </div>

        {/* Page Title: "Explore Our Menu" (top: 85px) */}
        <div className="px-[16px]">
          <h1 className="text-[26px] font-medium leading-[31px] text-[#FFFFFF] drop-shadow-sm">
            Explore Our Menu
          </h1>
        </div>

        {/* Working Search Bar & Filter Trigger Row (h-[50px] gap-[12px] sm:gap-[20px] pb-[8px]) */}
        <div className="px-[16px] pb-[10px] w-full flex items-center gap-[12px] sm:gap-[20px]">
          {/* Glass Search Input */}
          <div
            className="flex-1 h-[48px] rounded-[1000px] px-[14px] flex items-center gap-[10px] relative transition-all"
            style={{
              background:
                "linear-gradient(0deg, rgba(68, 68, 68, 0.6), rgba(68, 68, 68, 0.6)), linear-gradient(0deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.25)), rgba(0, 0, 0, 0.25)",
              backgroundBlendMode: "plus-lighter, normal, normal",
              boxShadow:
                "1.25px 0px 0px -0.75px #D0D0D0, -1.25px 0px 0px -0.75px #D0D0D0, 0px 0px 0px 0.5px #E8E8E8, 0px 8px 15px rgba(0, 0, 0, 0.02)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
            }}
          >
            {/* Left Search Icon (21px × 21px, #FFFFFF) */}
            <svg
              className="w-[21px] h-[21px] text-white shrink-0 stroke-current fill-none"
              viewBox="0 0 24 24"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>

            {/* Live Search Input */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Place Holder"
              className="w-full bg-transparent text-[#FFFFFF] placeholder:text-white/85 text-[16px] outline-none"
            />

            {/* Clear Button */}
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center text-xs cursor-pointer active:scale-90"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Right Circular Filter Button (50px × 50px rounded-[50px]) */}
          <button
            type="button"
            onClick={() => {
              if (selectedCategory) {
                setSelectedCategory(null);
              } else {
                setIsFilterOpen(true);
              }
            }}
            aria-label="Filter menu"
            className="w-[50px] h-[50px] rounded-[50px] shrink-0 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
            style={{
              background:
                "linear-gradient(180deg, rgba(229, 229, 229, 0.3) 0%, rgba(238, 239, 237, 0.3) 65%, rgba(255, 255, 255, 0.3) 100%)",
              border: "0.5px solid rgba(0, 0, 0, 0.07)",
              boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09), inset 0px 1px 1px #FFFFFF",
              backdropFilter: "blur(2px)",
              WebkitBackdropFilter: "blur(2px)",
            }}
          >
            <svg
              className="w-[17px] h-[12px] text-white stroke-current fill-none"
              viewBox="0 0 17 12"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="1" y1="1" x2="16" y2="1" />
              <line x1="3.5" y1="6" x2="13.5" y2="6" />
              <line x1="6" y1="11" x2="11" y2="11" />
            </svg>
          </button>
        </div>
      </header>

      {/* Gold Divider Strip (h: 5px, bg: #A06D2A) */}
      <div className="w-full h-[5px] bg-[#A06D2A] shrink-0 z-20" />

      {/* ========================================================= */}
      {/* 3. HORIZONTAL CATEGORY CARDS STRIP                        */}
      {/* ========================================================= */}
      <section
        ref={originalCategoryStripRef}
        className="mt-[13px] pl-[16px] pr-[16px] flex flex-row items-center gap-[8px] overflow-x-auto no-scrollbar relative z-10 shrink-0"
      >
        {CATEGORIES_DATA.map((cat) => {
          const isActive = (activeCategory || "Biryani & Pulao") === cat.name;

          return (
            <div
              key={cat.id}
              onClick={() => scrollToCategory(cat.name, cat.id)}
              className={`min-w-[102px] max-w-[115px] h-[138px] p-[8px] rounded-[15px] shrink-0 flex flex-col items-center justify-between cursor-pointer transition-transform active:scale-95 ${
                isActive ? "ring-2 ring-[#32433B]" : ""
              }`}
              style={{
                background: "linear-gradient(180deg, #ECECEC 0%, #FFFFFF 100%)",
                border: isActive ? "1px solid #32433B" : "1px solid #D0D0D0",
                boxShadow: "inset 0px 4px 3.4px #FFFFFF",
              }}
            >
              {/* Category Image (w-[80px] h-[80px] rounded-[10px] object-cover) */}
              <div className="w-[80px] h-[80px] rounded-[10px] overflow-hidden bg-black/5 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={assetPath(cat.image)}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = assetPath("/images/chicken-biryani.jpg");
                  }}
                />
              </div>

              {/* Category Name */}
              <span className="text-[13px] font-medium leading-[15px] text-[#32433B] text-center line-clamp-2 px-0.5">
                {cat.name}
              </span>
            </div>
          );
        })}
      </section>

      {/* ========================================================= */}
      {/* 4. "POPULAR PICKS" DARK EMERALD CAROUSEL (h-[453px])      */}
      {/* ========================================================= */}
      <section
        className="mt-[18px] w-full min-h-[453px] py-[20px] px-[15px] flex flex-col justify-center gap-[16px] relative overflow-hidden bg-[#0B3529] select-none z-10"
        style={{
          backgroundImage: `url('${assetPath("/images/ramadan-special-bg.png")}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Header: "Popular Picks" (20px, font-medium, #FFFFFF) */}
        <div className="h-[22px] w-full flex justify-between items-center">
          <h2 className="text-[20px] font-medium leading-[22px] tracking-[-0.43px] text-[#FFFFFF]">
            Popular Picks
          </h2>
        </div>

        {/* 2-Column Dish Cards (w-full grid grid-cols-2 gap-[10px] sm:gap-[20px]) */}
        <div className="w-full grid grid-cols-2 gap-[10px] sm:gap-[20px]">
          {[POPULAR_SLIDES[currentSlide].card1, POPULAR_SLIDES[currentSlide].card2].map(
            (dish) => (
              <div
                key={dish.id}
                className="h-auto min-h-[296px] sm:min-h-[323px] p-[10px] rounded-[25px] flex flex-col items-center justify-between gap-[8px] box-border text-center"
                style={{
                  background: "linear-gradient(180deg, #1D4C3D 0%, #205B4A 100%)",
                  border: "0.5px solid rgba(255, 255, 255, 0.48)",
                  boxShadow:
                    "0px 5px 8.3px rgba(0, 0, 0, 0.17), inset 0px 3px 5.5px rgba(255, 255, 255, 0.35), inset 0px -4px 5.5px rgba(255, 255, 255, 0.22)",
                }}
              >
                {/* Dish Image (aspect-square sm:h-[169px] w-full rounded-[20px] object-cover) */}
                <div className="w-full aspect-square sm:aspect-auto sm:h-[169px] rounded-[20px] overflow-hidden bg-black/10 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={assetPath(dish.image)}
                    alt={dish.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = assetPath("/images/chicken-biryani.png");
                    }}
                  />
                </div>

                {/* Title & Subtitle Stack */}
                <div className="w-full flex flex-col items-center gap-[4px] px-1">
                  <h3 className="text-[14px] sm:text-[15px] font-medium leading-tight text-[#FFFFFF] line-clamp-1 w-full">
                    {dish.title}
                  </h3>
                  <p className="text-[11.5px] sm:text-[12px] font-normal leading-snug text-[#FFFFFF]/85 line-clamp-2">
                    {dish.desc}
                  </p>
                </div>

                {/* Dual Buttons Stack */}
                <div className="w-full flex flex-col items-center gap-[6px]">
                  {/* Gold "Order" Pill */}
                  <button
                    type="button"
                    onClick={() => handleOpenDetails(dish)}
                    className="w-full h-[29px] rounded-[89px] bg-[#F0DAA6] shadow-[inset_0px_3px_5.5px_#FDF4DD] text-[#094339] text-[14.5px] sm:text-[16px] font-medium flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  >
                    Order
                  </button>

                  {/* Translucent "View" Pill */}
                  <button
                    type="button"
                    onClick={() => handleOpenDetails(dish)}
                    className="w-full h-[25px] rounded-[49px] bg-[rgba(9,67,57,0.34)] border border-[rgba(255,255,255,0.31)] text-[#FFFFFF] text-[12px] font-medium flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  >
                    View
                  </button>
                </div>
              </div>
            )
          )}
        </div>

        {/* Carousel Navigation (h-[36px] w-full flex justify-between items-center) */}
        <div className="h-[36px] w-full flex justify-between items-center px-2">
          {/* Left Arrow Circle */}
          <button
            type="button"
            onClick={handlePrevSlide}
            aria-label="Previous slide"
            className="w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform text-white"
            style={{
              background:
                "linear-gradient(180deg, rgba(229, 229, 229, 0.25) 0%, rgba(255, 255, 255, 0.25) 100%)",
              border: "0.5px solid rgba(255, 255, 255, 0.3)",
              boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09)",
              backdropFilter: "blur(2px)",
            }}
          >
            <svg
              className="w-4 h-4 text-white stroke-current fill-none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Dots Indicator */}
          <div className="flex items-center gap-[6px]">
            {POPULAR_SLIDES.map((_, i) => (
              <span
                key={i}
                className={`rounded-full transition-all duration-300 ${
                  currentSlide === i
                    ? "w-[8px] h-[8px] bg-[#FFFFFF]"
                    : "w-[6px] h-[6px] bg-[rgba(255,255,255,0.3)]"
                }`}
              />
            ))}
          </div>

          {/* Right Arrow Circle */}
          <button
            type="button"
            onClick={handleNextSlide}
            aria-label="Next slide"
            className="w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform text-white"
            style={{
              background:
                "linear-gradient(180deg, rgba(229, 229, 229, 0.25) 0%, rgba(255, 255, 255, 0.25) 100%)",
              border: "0.5px solid rgba(255, 255, 255, 0.3)",
              boxShadow: "0px 0px 2.1px rgba(0, 0, 0, 0.09)",
              backdropFilter: "blur(2px)",
            }}
          >
            <svg
              className="w-4 h-4 text-white stroke-current fill-none"
              viewBox="0 0 24 24"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. "COMPLETE MENU" HEADER + GRID / ROWS TOGGLE            */}
      {/* ========================================================= */}
      <section className="px-[16px] relative z-10">
        {/* Section Header (py-[15px] w-full min-h-[62px] flex justify-between items-center gap-2) */}
        <div className="py-[15px] w-full min-h-[62px] flex justify-between items-center gap-2">
          <h2 className="text-[20px] sm:text-[24px] font-medium leading-[26px] sm:leading-[29px] text-[#000000]">
            Complete Menu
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

        {/* Categorized Menu Sections */}
        {filteredCategories.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <p className="text-lg font-medium">No dishes found</p>
            <p className="text-sm mt-1">Try searching for something else or clearing filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory(null);
              }}
              className="mt-4 px-4 py-2 rounded-full bg-[#32433B] text-white text-xs font-medium"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredCategories.map((category) => (
            <div
              key={category.id}
              id={`category-section-${category.id}`}
              style={{ scrollMarginTop: "75px" }}
              className="mb-[24px] flex flex-col gap-[9px]"
            >
              {/* Category Title Card (w-full min-h-[97px] py-[13px] px-[16px] rounded-[22px] bg-[#FFFFFF]) */}
              <div className="w-full min-h-[97px] py-[13px] px-[16px] rounded-[22px] bg-[#FFFFFF] flex flex-col items-start gap-[8px] shadow-[0px_2px_12px_rgba(0,0,0,0.04)]">
                <h3 className="text-[24px] font-medium leading-[26px] tracking-[-0.43px] text-[#32433B]">
                  {category.name}
                </h3>
                <p className="text-[14px] italic font-normal leading-[17px] text-[rgba(0,0,0,0.63)]">
                  {category.desc}
                </p>
              </div>

              {/* Category Products: Grid View */}
              {viewMode === "grid" ? (
                <div className="grid grid-cols-2 gap-[9px] w-full justify-items-center">
                  {category.items.map((dish, idx) => (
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
                      {/* Product Image */}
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
                            (e.target as HTMLImageElement).src = assetPath("/images/chicken-biryani.png");
                          }}
                        />
                      </div>

                      {/* Content & Action Stack */}
                      <div className="w-full flex-1 flex flex-col items-start gap-[6px] sm:gap-[7px] min-w-0">
                        {/* Dish Title */}
                        <h4
                          onClick={() => handleOpenDetails(dish)}
                          className="w-full min-h-[34px] text-[14px] sm:text-[15px] font-medium leading-[17px] sm:leading-[18px] text-[#021B17] line-clamp-2 cursor-pointer hover:underline"
                        >
                          {dish.title}
                        </h4>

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
                /* Category Products: Horizontal Row Card */
                <div className="flex flex-col gap-[12px] w-full">
                  {category.items.map((dish, idx) => (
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
                          <h4
                            onClick={() => handleOpenDetails(dish)}
                            className="text-[16px] sm:text-[18px] font-medium leading-[20px] sm:leading-[22px] text-[#021B17] truncate w-full cursor-pointer hover:underline"
                          >
                            {dish.title}
                          </h4>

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
                          className="flex-1 h-[31px] rounded-[89px] bg-[#32433B] hover:bg-[#25322c] border border-[rgba(103,103,103,0.34)] shadow-[inset_0px_1px_2.1px_rgba(255,255,255,0.49)] text-[14px] sm:text-[16px] font-normal text-[#FFFFFF] flex items-center justify-center cursor-pointer active:scale-95 transition-transform whitespace-nowrap"
                        >
                          Order Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </section>

      {/* ========================================================= */}
      {/* 6. FLOATING BOTTOM LIQUID GLASS DOCK (Untouched Component)*/}
      {/* ========================================================= */}
      <FloatingBottomNav activeTabOverride="menu" cartCount={cartCount} />

      {/* ========================================================= */}
      {/* 7. PRESERVED MODALS                                       */}
      {/* ========================================================= */}
      {/* Liquid Glass Product Details Modal */}
      <ProductDetailsModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
        onOrderNow={(product) => {
          setDeliveryProduct(product);
          setSelectedProduct(null);
          setIsDeliveryOpen(true);
        }}
      />

      {/* Liquid Glass Delivery Details Modal (with Barsha Heights 2km geofencing) */}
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

      {/* Liquid Glass Hamburger Menu Modal */}
      <HamburgerMenuModal
        isOpen={isHamburgerOpen}
        onClose={() => setIsHamburgerOpen(false)}
      />
    </div>
  );
}
