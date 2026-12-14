import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { connectDB } from "../config/db.js";
import Admin from "../models/Admin.js";
import StoreSettings from "../models/StoreSettings.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import MealSlot from "../models/MealSlot.js";
import Banner from "../models/Banner.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "../..");
const STOREFRONT_DATA_DIR = path.join(WORKSPACE_ROOT, "eazstore", "src", "data");

/**
 * Strips TypeScript interface/type syntax from eazstore's static data files
 * and evaluates the exported constants safely inside a vm context.
 */
function parseDishesData() {
  const filePath = path.join(STOREFRONT_DATA_DIR, "dishesData.ts");
  let source = fs.readFileSync(filePath, "utf8");

  // Keep only up to the alias assignments so we extract the 23 canonical dishes cleanly
  const aliasMarker = "// Aliases for alternate route/ID lookups";
  if (source.includes(aliasMarker)) {
    source = source.split(aliasMarker)[0];
  }

  source = source
    .replace(/export\s+interface\s+\w+\s*\{[\s\S]*?\}\r?\n/g, "")
    .replace(
      /export\s+const\s+DEFAULT_ADDONS\s*:\s*[^=]+=/g,
      "const DEFAULT_ADDONS ="
    )
    .replace(
      /export\s+const\s+DISHES_MAP\s*:\s*[^=]+=/g,
      "const DISHES_MAP ="
    );

  const sandbox = {};
  vm.runInNewContext(`${source}\nthis.__result = { DEFAULT_ADDONS, DISHES_MAP };`, sandbox);
  return sandbox.__result;
}

function parseRamadanData() {
  const filePath = path.join(STOREFRONT_DATA_DIR, "ramadanData.ts");
  let source = fs.readFileSync(filePath, "utf8");

  // Extract RESTAURANT_INFO and COUNTDOWN_DATA only
  const specialMarker = "export const RAMADAN_SPECIAL_ITEMS";
  if (source.includes(specialMarker)) {
    source = source.split(specialMarker)[0];
  }

  source = source
    .replace(/export\s+interface\s+\w+\s*\{[\s\S]*?\}\r?\n/g, "")
    .replace(/export\s+const\s+(\w+)\s*(?::\s*[^=]+)?=/g, "const $1 =");

  const sandbox = {};
  vm.runInNewContext(`${source}\nthis.__result = { RESTAURANT_INFO };`, sandbox);
  return sandbox.__result;
}

function toSlug(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const CATEGORIES_SEED = [
  {
    slug: "biryani-and-pulao",
    name: "Biryani & Pulao",
    imageUrl: "/images/cat-biryani-real.png",
    description:
      "Fragrant long-grain basmati rice layered with aromatic spices, slow-cooked meats, and coastal flavours.",
    sortOrder: 1,
  },
  {
    slug: "arabic-and-mandi",
    name: "Arabic & Mandi",
    imageUrl: "/images/cat-arabic-real.png",
    description:
      "Traditional Arabian slow-roasted meats, fragrant spiced rice, and smoky shawarma favourites.",
    sortOrder: 2,
  },
  {
    slug: "indian-curries-and-breads",
    name: "Indian Curries & Breads",
    imageUrl: "/images/cat-curries-real.png",
    description:
      "Rich homestyle gravies, spiced minced delicacies, and flaky Malabar parottas.",
    sortOrder: 3,
  },
  {
    slug: "indo-chinese",
    name: "Indo-Chinese",
    imageUrl: "/images/cat-chinese-real.png",
    description:
      "Wok-tossed noodles, fiery Schezwan rice, and bold Indo-Chinese gravies.",
    sortOrder: 4,
  },
  {
    slug: "snacks-and-chai",
    name: "Snacks & Chai",
    imageUrl: "/images/cat-snacks-real.png",
    description:
      "Crispy evening fritters, authentic Kerala Pazham Pori, and freshly brewed Karak tea.",
    sortOrder: 5,
  },
  {
    slug: "desserts-and-coffee",
    name: "Desserts & Coffee",
    imageUrl: "/images/cat-desserts-real.png",
    description:
      "Indulgent slices and freshly brewed coffee to end your meal on a sweet note.",
    sortOrder: 6,
  },
];

const MEAL_SLOTS_SEED = [
  {
    slug: "breakfast",
    title: "Breakfast",
    startTime: "7:00 AM",
    endTime: "12:00 PM",
    imageUrl: "/images/breakfast.png",
    specialHeading: "Break Fast Special",
    dishIds: ["payam-pori", "parotta", "egg-masala", "Tea", "Coffee", "cheese-cake"],
  },
  {
    slug: "lunch",
    title: "Lunch",
    startTime: "12:00 PM",
    endTime: "4:00 PM",
    imageUrl: "/images/lunch.png",
    specialHeading: "Lunch Special",
    dishIds: [
      "chicken-dum-biryani",
      "hyderabadi-biryani",
      "kerala-special-biryani",
      "chicken-mandi",
      "chicken-pulao",
      "prawns-pulao",
      "mutton-pulao",
    ],
  },
  {
    slug: "snacks",
    title: "Snacks",
    startTime: "4:00 PM",
    endTime: "7:00 PM",
    imageUrl: "/images/snacks.png",
    specialHeading: "Snacks Special",
    dishIds: [
      "shawarma-chicken",
      "mutton-shawarma",
      "onion-bhajiye",
      "payam-pori",
      "Tea",
      "chocolate-pastry",
    ],
  },
  {
    slug: "dinner",
    title: "Dinner",
    startTime: "7:00 PM",
    endTime: "12:00 AM",
    imageUrl: "/images/dinner.png",
    specialHeading: "Dinner Special",
    dishIds: [
      "mutton-mandi",
      "majboos",
      "keema",
      "schezwan-friedrice",
      "schezwan-noodles",
      "manchurian-gravy",
      "mutton-pulao",
    ],
  },
];

const FEATURED_IDS = new Set([
  "chicken-dum-biryani",
  "chicken-mandi",
  "mutton-mandi",
  "hyderabadi-biryani",
  "shawarma-chicken",
  "kerala-special-biryani",
]);

const SUGGESTION_IDS = new Set([
  "chicken-dum-biryani",
  "chicken-mandi",
  "schezwan-friedrice",
  "shawarma-chicken",
  "payam-pori",
  "cheese-cake",
]);

const BANNERS_SEED = [
  {
    title: "A Taste Worth Coming Back For.",
    subtitle:
      "Enjoy Indian, Arabic, Indo-Chinese & Continental favourites, freshly prepared for you",
    imageUrl: "/images/hero-bg.png",
    placement: "home_hero",
    ctaText: "Enquire on WhatsApp",
    ctaLink: "https://wa.me/971544243690",
    sortOrder: 1,
  },
  {
    title: "Special Dining Offers",
    subtitle: "Enjoy our signature dishes at exclusive offers, only at COCO N CURRY.",
    imageUrl: "/images/special-dining-offers.png",
    placement: "home_offer",
    ctaText: "Order Now on WhatsApp",
    ctaLink:
      "https://wa.me/971544243690?text=Assalam%20Alaikum%2C%20I%20would%20like%20to%20know%20more%20about%20Coco%20N%20Curry%20Special%20Dining%20Offers",
    sortOrder: 2,
  },
  {
    title: "Ramadan Special Offers",
    subtitle: "Curated Iftar and Suhoor specials delivered across Barsha Heights.",
    imageUrl: "/images/special-offers-banner.png",
    placement: "timetable_promo",
    ctaText: "Enquire on WhatsApp",
    ctaLink:
      "https://wa.me/971544243690?text=Assalam%20Alaikum%2C%20I%20would%20like%20to%20enquire%20about%20Coco%20N%20Curry%20Ramadan%20Special%20Offers",
    sortOrder: 3,
  },
];

async function seed() {
  const storeSlug = "coco-n-curry";

  await connectDB();

  const { DEFAULT_ADDONS, DISHES_MAP } = parseDishesData();
  const { RESTAURANT_INFO } = parseRamadanData();

  // 1. Upsert Super Admin
  const adminEmail = "admin@eazstore.online";
  const passwordHash = await bcrypt.hash("Admin@12345", 10);
  await Admin.findOneAndUpdate(
    { email: adminEmail },
    {
      $set: {
        name: "Ameen Sarguroh",
        email: adminEmail,
        passwordHash,
        role: "super_admin",
        storeSlug,
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // 2. Upsert StoreSettings for coco-n-curry
  await StoreSettings.findOneAndUpdate(
    { storeSlug },
    {
      $set: {
        storeSlug,
        storeName: "COCO N CURRY",
        tagline:
          RESTAURANT_INFO.tagline ||
          "Authentic Charcoal Grills & Royal Dum Feasts",
        logoUrl: "/images/logo-text.png",
        isOpen: true,
        location: {
          address: "Al Thanyah First - Barsha Heights - Dubai",
          lat: 25.0985,
          lng: 55.1744,
          deliveryRadiusKm: 2.0,
        },
        contact: {
          phone: RESTAURANT_INFO.phone || "+971 4 398 7654",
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
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // 3. Upsert 6 Categories
  const categoryIdByName = new Map();
  for (const cat of CATEGORIES_SEED) {
    const doc = await Category.findOneAndUpdate(
      { storeSlug, slug: cat.slug },
      {
        $set: {
          storeSlug,
          slug: cat.slug,
          name: cat.name,
          description: cat.description,
          imageUrl: cat.imageUrl,
          sortOrder: cat.sortOrder,
          isActive: true,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    categoryIdByName.set(cat.name, doc._id);
  }

  // 4. Upsert 4 Meal Slots
  const slotsByDishId = new Map();
  for (const slot of MEAL_SLOTS_SEED) {
    await MealSlot.findOneAndUpdate(
      { storeSlug, slug: slot.slug },
      {
        $set: {
          storeSlug,
          slug: slot.slug,
          title: slot.title,
          startTime: slot.startTime,
          endTime: slot.endTime,
          imageUrl: slot.imageUrl,
          specialHeading: slot.specialHeading,
          isActive: true,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    for (const dishId of slot.dishIds) {
      if (!slotsByDishId.has(dishId)) {
        slotsByDishId.set(dishId, []);
      }
      slotsByDishId.get(dishId).push(slot.title);
    }
  }

  // 5. Upsert all 23 Dishes from DISHES_MAP
  const mappedAddons = DEFAULT_ADDONS.map((addon) => ({
    title: addon.name,
    price: Number(addon.price),
    imageUrl: addon.image,
    isAvailable: true,
  }));

  const canonicalDishes = Object.values(DISHES_MAP);
  let dishCount = 0;

  for (let idx = 0; idx < canonicalDishes.length; idx++) {
    const dish = canonicalDishes[idx];
    const categoryId = categoryIdByName.get(dish.category);
    if (!categoryId) {
      throw new Error(
        `Category "${dish.category}" not found for dish "${dish.id}"`
      );
    }

    const dishSlug = toSlug(dish.id);
    const timeSlots = slotsByDishId.get(dish.id) || [];
    const whatsIncluded = (dish.whatsIncluded || []).map((label) => ({
      label,
      checked: true,
    }));
    const addons =
      Array.isArray(dish.addons) && dish.addons.length > 0
        ? dish.addons.map((a) => ({
            title: a.name,
            price: Number(a.price),
            imageUrl: a.image,
            isAvailable: true,
          }))
        : mappedAddons;

    await MenuItem.findOneAndUpdate(
      { storeSlug, slug: dishSlug },
      {
        $set: {
          storeSlug,
          slug: dishSlug,
          title: dish.title,
          description: dish.desc,
          categoryId,
          price: Number(dish.price),
          currency: dish.currency || "AED",
          imageUrl: dish.image,
          servings: dish.serves,
          prepTime: dish.prepTime,
          spiceLevel: dish.spiceLevel,
          timeSlots,
          whatsIncluded,
          addons,
          isAvailable: true,
          isFeatured: FEATURED_IDS.has(dish.id),
          isSuggestion: SUGGESTION_IDS.has(dish.id),
          isTodaysSpecial: FEATURED_IDS.has(dish.id),
          sortOrder: idx + 1,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    dishCount += 1;
  }

  // 6. Upsert default Banners
  for (const banner of BANNERS_SEED) {
    await Banner.findOneAndUpdate(
      { storeSlug, placement: banner.placement, title: banner.title },
      {
        $set: {
          storeSlug,
          title: banner.title,
          subtitle: banner.subtitle,
          imageUrl: banner.imageUrl,
          placement: banner.placement,
          ctaText: banner.ctaText,
          ctaLink: banner.ctaLink,
          isActive: true,
          sortOrder: banner.sortOrder,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  console.log("Seed complete:");
  console.log(`- StoreSettings: 1 (${storeSlug})`);
  console.log(`- Super Admin: 1 (${adminEmail})`);
  console.log(`- Categories: ${CATEGORIES_SEED.length}`);
  console.log(`- MealSlots: ${MEAL_SLOTS_SEED.length}`);
  console.log(`- MenuItems: ${dishCount}`);
  console.log(`- Banners: ${BANNERS_SEED.length}`);
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("Seed failed:", err);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
