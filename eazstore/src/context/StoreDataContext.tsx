"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { resolveStoreImage, storeFetch } from "@/lib/api";
import { DISHES_MAP } from "@/data/dishesData";
import { RESTAURANT_INFO } from "@/data/ramadanData";

export interface DiscountTier {
  minAmount: number;
  discountAmount: number;
}

export interface StoreSettingsData {
  storeSlug: string;
  storeName: string;
  tagline: string;
  logoUrl: string;
  isOpen: boolean;
  location: {
    address: string;
    lat: number;
    lng: number;
    deliveryRadiusKm: number;
  };
  contact: {
    phone: string;
    whatsapp: string;
  };
  socials: {
    instagram: string;
    facebook: string;
  };
  discountRules: {
    minOrderAed: number;
    tiers: DiscountTier[];
  };
  seoTitle?: string;
  seoDescription?: string;
}

export interface StoreCategory {
  _id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  dishCount?: number;
  availableDishCount?: number;
}

export interface StoreDishAddon {
  title: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
}

export interface StoreDishIncluded {
  label: string;
  checked: boolean;
}

export interface StoreDish {
  _id: string;
  slug: string;
  title: string;
  description: string;
  categoryId:
    | string
    | {
        _id: string;
        name: string;
        slug: string;
      };
  price: number;
  currency: string;
  imageUrl: string;
  servings: string;
  prepTime: string;
  spiceLevel: string;
  timeSlots: string[];
  whatsIncluded: StoreDishIncluded[];
  addons: StoreDishAddon[];
  isAvailable: boolean;
  isFeatured: boolean;
  isSuggestion: boolean;
  isTodaysSpecial: boolean;
  sortOrder: number;
}

export interface StoreMealSlot {
  _id: string;
  slug: "breakfast" | "lunch" | "snacks" | "dinner" | string;
  title: string;
  startTime: string;
  endTime: string;
  timingLabel?: string;
  imageUrl: string;
  specialHeading: string;
  isActive: boolean;
  itemCount?: number;
  availableItemCount?: number;
}

export interface StoreBanner {
  _id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  placement:
    | "home_hero"
    | "home_featured_bg"
    | "home_offer"
    | "menu_top_banner"
    | "menu_popular_bg"
    | "orders_top_banner"
    | "profile_top_banner"
    | "timetable_promo"
    | string;
  ctaText: string;
  ctaLink: string;
  isActive: boolean;
  sortOrder: number;
}

const DEFAULT_STORE_SETTINGS: StoreSettingsData = {
  storeSlug: "coco-n-curry",
  storeName: RESTAURANT_INFO.name,
  tagline: RESTAURANT_INFO.tagline,
  logoUrl: "/images/logo-text.png",
  isOpen: true,
  location: {
    address: "Al Thanyah First - Barsha Heights - Dubai",
    lat: 25.0985,
    lng: 55.1744,
    deliveryRadiusKm: 2.0,
  },
  contact: {
    phone: RESTAURANT_INFO.phone,
    whatsapp: "971544243690",
  },
  socials: {
    instagram: "https://www.instagram.com/qissarestaurant/",
    facebook: "https://www.facebook.com/qissarestaurant/",
  },
  discountRules: {
    minOrderAed: 20,
    tiers: [
      { minAmount: 40, discountAmount: 20 },
      { minAmount: 60, discountAmount: 40 },
    ],
  },
  seoTitle: "COCO N CURRY | Digital Menu & Online Ordering",
  seoDescription:
    "Explore COCO N CURRY's fresh Indian, Arabic, Indo-Chinese & Continental menu. Order online for fast delivery.",
};

const FALLBACK_CATEGORIES: StoreCategory[] = [
  {
    _id: "cat-biryani-pulao",
    slug: "biryani-and-pulao",
    name: "Biryani & Pulao",
    imageUrl: "/images/cat-biryani-real.png",
    description:
      "Fragrant long-grain basmati rice layered with aromatic spices, slow-cooked meats, and coastal flavours.",
    sortOrder: 1,
    isActive: true,
  },
  {
    _id: "cat-arabic-mandi",
    slug: "arabic-and-mandi",
    name: "Arabic & Mandi",
    imageUrl: "/images/cat-arabic-real.png",
    description:
      "Traditional Arabian slow-roasted meats, fragrant spiced rice, and smoky shawarma favourites.",
    sortOrder: 2,
    isActive: true,
  },
  {
    _id: "cat-indian-curries",
    slug: "indian-curries-and-breads",
    name: "Indian Curries & Breads",
    imageUrl: "/images/cat-curries-real.png",
    description:
      "Rich homestyle gravies, spiced minced delicacies, and flaky Malabar parottas.",
    sortOrder: 3,
    isActive: true,
  },
  {
    _id: "cat-indo-chinese",
    slug: "indo-chinese",
    name: "Indo-Chinese",
    imageUrl: "/images/cat-chinese-real.png",
    description:
      "Wok-tossed noodles, fiery Schezwan rice, and bold Indo-Chinese gravies.",
    sortOrder: 4,
    isActive: true,
  },
  {
    _id: "cat-snacks-chai",
    slug: "snacks-and-chai",
    name: "Snacks & Chai",
    imageUrl: "/images/cat-snacks-real.png",
    description:
      "Crispy evening fritters, authentic Kerala Pazham Pori, and freshly brewed Karak tea.",
    sortOrder: 5,
    isActive: true,
  },
  {
    _id: "cat-desserts-coffee",
    slug: "desserts-and-coffee",
    name: "Desserts & Coffee",
    imageUrl: "/images/cat-desserts-real.png",
    description:
      "Indulgent slices and freshly brewed coffee to end your meal on a sweet note.",
    sortOrder: 6,
    isActive: true,
  },
];

const FALLBACK_MEAL_SLOTS: StoreMealSlot[] = [
  {
    _id: "slot-breakfast",
    slug: "breakfast",
    title: "Breakfast",
    startTime: "7:00 AM",
    endTime: "12:00 PM",
    imageUrl: "/images/breakfast.png",
    specialHeading: "Break Fast Special",
    isActive: true,
  },
  {
    _id: "slot-lunch",
    slug: "lunch",
    title: "Lunch",
    startTime: "12:00 PM",
    endTime: "4:00 PM",
    imageUrl: "/images/lunch.png",
    specialHeading: "Lunch Special",
    isActive: true,
  },
  {
    _id: "slot-snacks",
    slug: "snacks",
    title: "Snacks",
    startTime: "4:00 PM",
    endTime: "7:00 PM",
    imageUrl: "/images/snacks.png",
    specialHeading: "Snacks Special",
    isActive: true,
  },
  {
    _id: "slot-dinner",
    slug: "dinner",
    title: "Dinner",
    startTime: "7:00 PM",
    endTime: "12:00 AM",
    imageUrl: "/images/dinner.png",
    specialHeading: "Dinner Special",
    isActive: true,
  },
];

const FEATURED_SLUGS = new Set([
  "chicken-dum-biryani",
  "chicken-mandi",
  "mutton-mandi",
  "hyderabadi-biryani",
  "shawarma-chicken",
  "kerala-special-biryani",
]);

const SUGGESTION_SLUGS = new Set([
  "chicken-dum-biryani",
  "chicken-mandi",
  "schezwan-friedrice",
  "shawarma-chicken",
  "payam-pori",
  "cheese-cake",
]);

const SLOT_BY_DISH_ID: Record<string, string[]> = {
  "payam-pori": ["Breakfast", "Snacks"],
  parotta: ["Breakfast"],
  "egg-masala": ["Breakfast"],
  Tea: ["Breakfast", "Snacks"],
  Coffee: ["Breakfast"],
  "cheese-cake": ["Breakfast"],
  "chicken-dum-biryani": ["Lunch"],
  "hyderabadi-biryani": ["Lunch"],
  "kerala-special-biryani": ["Lunch"],
  "chicken-mandi": ["Lunch"],
  "chicken-pulao": ["Lunch"],
  "prawns-pulao": ["Lunch"],
  "mutton-pulao": ["Lunch", "Dinner"],
  "shawarma-chicken": ["Snacks"],
  "mutton-shawarma": ["Snacks"],
  "onion-bhajiye": ["Snacks"],
  "chocolate-pastry": ["Snacks"],
  "mutton-mandi": ["Dinner"],
  majboos: ["Dinner"],
  keema: ["Dinner"],
  "schezwan-friedrice": ["Dinner"],
  "schezwan-noodles": ["Dinner"],
  "manchurian-gravy": ["Dinner"],
};

function buildFallbackDishes(): StoreDish[] {
  const seen = new Set<string>();
  const list: StoreDish[] = [];
  let idx = 1;

  for (const dish of Object.values(DISHES_MAP)) {
    if (seen.has(dish.id)) continue;
    seen.add(dish.id);
    const cat = FALLBACK_CATEGORIES.find((c) => c.name === dish.category);

    list.push({
      _id: dish.id,
      slug: dish.id.toLowerCase(),
      title: dish.title,
      description: dish.desc,
      categoryId: cat
        ? { _id: cat._id, name: cat.name, slug: cat.slug }
        : dish.category || "",
      price: dish.price,
      currency: dish.currency || "AED",
      imageUrl: dish.image,
      servings: dish.serves,
      prepTime: dish.prepTime,
      spiceLevel: dish.spiceLevel,
      timeSlots: SLOT_BY_DISH_ID[dish.id] || [],
      whatsIncluded: (dish.whatsIncluded || []).map((label) => ({
        label,
        checked: true,
      })),
      addons: (dish.addons || []).map((a) => ({
        title: a.name,
        price: a.price,
        imageUrl: a.image,
        isAvailable: true,
      })),
      isAvailable: true,
      isFeatured: FEATURED_SLUGS.has(dish.id),
      isSuggestion: SUGGESTION_SLUGS.has(dish.id),
      isTodaysSpecial: FEATURED_SLUGS.has(dish.id),
      sortOrder: idx++,
    });
  }

  return list;
}

const FALLBACK_DISHES = buildFallbackDishes();

interface StoreDataContextType {
  storeSettings: StoreSettingsData;
  categories: StoreCategory[];
  dishes: StoreDish[];
  mealSlots: StoreMealSlot[];
  banners: StoreBanner[];
  bannerMap: Record<string, StoreBanner>;
  getBannerImage: (placement: string, fallback: string) => string;
  isLoading: boolean;
  isLiveBackend: boolean;
  refreshMenu: () => Promise<void>;
  getDishBySlugOrId: (idOrSlug: string) => StoreDish | undefined;
}

const StoreDataContext = createContext<StoreDataContextType>({
  storeSettings: DEFAULT_STORE_SETTINGS,
  categories: FALLBACK_CATEGORIES,
  dishes: FALLBACK_DISHES,
  mealSlots: FALLBACK_MEAL_SLOTS,
  banners: [],
  bannerMap: {},
  getBannerImage: (_placement, fallback) => fallback,
  isLoading: true,
  isLiveBackend: false,
  refreshMenu: async () => {},
  getDishBySlugOrId: () => undefined,
});

export const StoreDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [storeSettings, setStoreSettings] =
    useState<StoreSettingsData>(DEFAULT_STORE_SETTINGS);
  const [categories, setCategories] =
    useState<StoreCategory[]>(FALLBACK_CATEGORIES);
  const [dishes, setDishes] = useState<StoreDish[]>(FALLBACK_DISHES);
  const [mealSlots, setMealSlots] =
    useState<StoreMealSlot[]>(FALLBACK_MEAL_SLOTS);
  const [banners, setBanners] = useState<StoreBanner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveBackend, setIsLiveBackend] = useState(false);

  const refreshMenu = useCallback(async () => {
    try {
      const [storeRes, catRes, menuRes, slotRes, bannerRes] =
        await Promise.allSettled([
          storeFetch<{ store?: StoreSettingsData }>("/store"),
          storeFetch<{ categories?: StoreCategory[] }>(
            "/categories?activeOnly=true"
          ),
          storeFetch<{ items?: StoreDish[] }>("/menu"),
          storeFetch<{ mealSlots?: StoreMealSlot[] }>("/meal-slots"),
          storeFetch<{ banners?: StoreBanner[] }>("/banners?activeOnly=true"),
        ]);

      let anySucceeded = false;

      if (storeRes.status === "fulfilled" && storeRes.value?.store) {
        setStoreSettings((prev) => ({
          ...prev,
          ...storeRes.value.store,
        }));
        anySucceeded = true;
      }

      if (
        catRes.status === "fulfilled" &&
        Array.isArray(catRes.value?.categories) &&
        catRes.value.categories.length > 0
      ) {
        setCategories(catRes.value.categories);
        anySucceeded = true;
      }

      if (
        menuRes.status === "fulfilled" &&
        Array.isArray(menuRes.value?.items)
      ) {
        setDishes(menuRes.value.items);
        anySucceeded = true;
      }

      if (
        slotRes.status === "fulfilled" &&
        Array.isArray(slotRes.value?.mealSlots) &&
        slotRes.value.mealSlots.length > 0
      ) {
        setMealSlots(slotRes.value.mealSlots);
        anySucceeded = true;
      }

      if (
        bannerRes.status === "fulfilled" &&
        Array.isArray(bannerRes.value?.banners)
      ) {
        setBanners(bannerRes.value.banners);
        anySucceeded = true;
      }

      setIsLiveBackend(anySucceeded);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMenu();
  }, [refreshMenu]);

  const getDishBySlugOrId = useCallback(
    (idOrSlug: string) => {
      if (!idOrSlug) return undefined;
      const normalized = idOrSlug.trim().toLowerCase();
      return (
        dishes.find((d) => d._id === idOrSlug || d.slug === normalized) ||
        dishes.find(
          (d) =>
            d.slug.replace(/[^a-z0-9]/g, "") ===
            normalized.replace(/[^a-z0-9]/g, "")
        )
      );
    },
    [dishes]
  );

  const bannerMap = React.useMemo(() => {
    const map: Record<string, StoreBanner> = {};
    banners.forEach((b) => {
      if (b.placement && !map[b.placement]) {
        map[b.placement] = b;
      }
    });
    return map;
  }, [banners]);

  const getBannerImage = useCallback(
    (placement: string, fallback: string) => {
      const banner = bannerMap[placement];
      if (banner && banner.isActive !== false && banner.imageUrl) {
        return resolveStoreImage(banner.imageUrl, fallback);
      }
      return resolveStoreImage(fallback, fallback);
    },
    [bannerMap]
  );

  return (
    <StoreDataContext.Provider
      value={{
        storeSettings,
        categories,
        dishes,
        mealSlots,
        banners,
        bannerMap,
        getBannerImage,
        isLoading,
        isLiveBackend,
        refreshMenu,
        getDishBySlugOrId,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
};

export const useStoreData = () => useContext(StoreDataContext);
