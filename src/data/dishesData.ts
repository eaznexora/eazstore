export interface AddonItem {
  id: string;
  name: string;
  price: number;
  image: string;
}

export interface DishDetail {
  id: string;
  title: string;
  category?: string;
  desc: string;
  price: number;
  currency: string;
  serves: string;
  prepTime: string;
  spiceLevel: string;
  image: string;
  whatsIncluded: string[];
  addons: AddonItem[];
}

// 4 Real Add-ons from Restaurant Catalog
export const DEFAULT_ADDONS: AddonItem[] = [
  {
    id: "addon-parotta",
    name: "Malabar Parotta",
    price: 3,
    image: "/images/parotta.jpg",
  },
  {
    id: "addon-tea",
    name: "Qissa Karak Tea",
    price: 5,
    image: "/images/Tea.jpg",
  },
  {
    id: "addon-bhajiye",
    name: "Crispy Onion Bhajiye",
    price: 8,
    image: "/images/onion-bhajiye.jpg",
  },
  {
    id: "addon-pazham-pori",
    name: "Kerala Pazham Pori",
    price: 6,
    image: "/images/payam-pori.jpg",
  },
];

// All 23 Authentic Restaurant Products
export const DISHES_MAP: Record<string, DishDetail> = {
  // Category 1: Biryani & Pulao
  "chicken-dum-biryani": {
    id: "chicken-dum-biryani",
    title: "Chicken Dum Biryani",
    category: "Biryani & Pulao",
    desc: "Aromatic basmati rice slow-cooked on dum with tender spiced chicken and saffron.",
    price: 24,
    currency: "AED",
    serves: "2 People",
    prepTime: "20-25 Mins",
    spiceLevel: "Medium",
    image: "/images/chicken-biryani.jpg",
    whatsIncluded: [
      "Chicken Dum Biryani",
      "Mint Raita",
      "Mirchi Ka Salan",
      "Pickled Onions",
    ],
    addons: DEFAULT_ADDONS,
  },
  "hyderabadi-biryani": {
    id: "hyderabadi-biryani",
    title: "Hyderabadi Biryani",
    category: "Biryani & Pulao",
    desc: "Authentic Nizam-style kachchi dum biryani infused with caramelized onions, mint, and royal spices.",
    price: 26,
    currency: "AED",
    serves: "2 People",
    prepTime: "25-30 Mins",
    spiceLevel: "Spicy",
    image: "/images/Hyderabadi-biryani.jpg",
    whatsIncluded: [
      "Hyderabadi Biryani",
      "Burani Raita",
      "Spicy Salan",
      "Fried Cashews & Onions",
    ],
    addons: DEFAULT_ADDONS,
  },
  "kerala-special-biryani": {
    id: "kerala-special-biryani",
    title: "Kerala Special Biryani",
    category: "Biryani & Pulao",
    desc: "Malabar-style short-grain Kaima rice layered with roasted spices, ghee, and succulent chicken.",
    price: 28,
    currency: "AED",
    serves: "2 People",
    prepTime: "25-30 Mins",
    spiceLevel: "Medium",
    image: "/images/kerala-biryani.jpg",
    whatsIncluded: [
      "Malabar Kaima Biryani",
      "Coconut Chammanthi",
      "Date Pickle",
      "Crispy Pappadam",
    ],
    addons: DEFAULT_ADDONS,
  },
  "chicken-pulao": {
    id: "chicken-pulao",
    title: "Chicken Pulao",
    category: "Biryani & Pulao",
    desc: "Light, fragrant yakhni-infused basmati rice cooked with juicy chicken pieces and whole spices.",
    price: 22,
    currency: "AED",
    serves: "2 People",
    prepTime: "20 Mins",
    spiceLevel: "Mild",
    image: "/images/chicken-pulao.jpg",
    whatsIncluded: [
      "Chicken Yakhni Pulao",
      "Cucumber Raita",
      "Green Chutney",
      "Salad",
    ],
    addons: DEFAULT_ADDONS,
  },
  "mutton-pulao": {
    id: "mutton-pulao",
    title: "Mutton Pulao",
    category: "Biryani & Pulao",
    desc: "Slow-simmered tender mutton broth rice delicacy finished with browned onions and ghee.",
    price: 30,
    currency: "AED",
    serves: "2 People",
    prepTime: "25-30 Mins",
    spiceLevel: "Mild",
    image: "/images/mutton-pulao.jpg",
    whatsIncluded: [
      "Mutton Yakhni Pulao",
      "Mint Raita",
      "Roasted Papad",
      "Fresh Salad",
    ],
    addons: DEFAULT_ADDONS,
  },
  "prawns-pulao": {
    id: "prawns-pulao",
    title: "Prawns Pulao",
    category: "Biryani & Pulao",
    desc: "Coastal-spiced juicy prawns tossed with fragrant basmati rice, curry leaves, and herbs.",
    price: 32,
    currency: "AED",
    serves: "2 People",
    prepTime: "20-25 Mins",
    spiceLevel: "Medium",
    image: "/images/prawns-pulao.jpg",
    whatsIncluded: [
      "Coastal Prawns Pulao",
      "Garlic Yogurt Dip",
      "Lemon Wedges",
      "Pickled Salad",
    ],
    addons: DEFAULT_ADDONS,
  },

  // Category 2: Arabic & Mandi
  "chicken-mandi": {
    id: "chicken-mandi",
    title: "Chicken Mandi",
    category: "Arabic & Mandi",
    desc: "Smoky, fall-off-the-bone Yemeni roasted chicken served over fragrant saffron mandi rice.",
    price: 28,
    currency: "AED",
    serves: "2 People",
    prepTime: "20-25 Mins",
    spiceLevel: "Mild",
    image: "/images/chicken-mandi.jpg",
    whatsIncluded: [
      "Roasted Mandi Chicken",
      "Spiced Mandi Rice",
      "Daqoos Tomato Salsa",
      "Garlic Sauce",
    ],
    addons: DEFAULT_ADDONS,
  },
  "mutton-mandi": {
    id: "mutton-mandi",
    title: "Mutton Mandi",
    category: "Arabic & Mandi",
    desc: "Slow-cooked tender lamb shank served atop aromatic wood-smoked mandi rice and nuts.",
    price: 38,
    currency: "AED",
    serves: "2 People",
    prepTime: "25-30 Mins",
    spiceLevel: "Mild",
    image: "/images/mutton-mandi.jpg",
    whatsIncluded: [
      "Slow-Roasted Lamb",
      "Saffron Mandi Rice",
      "Fresh Daqoos",
      "Mint Yogurt",
    ],
    addons: DEFAULT_ADDONS,
  },
  "majboos": {
    id: "majboos",
    title: "Chicken Majboos",
    category: "Arabic & Mandi",
    desc: "Traditional Gulf-spiced rice simmered with loomi (dried lime), saffron, and roasted chicken.",
    price: 26,
    currency: "AED",
    serves: "2 People",
    prepTime: "20-25 Mins",
    spiceLevel: "Medium",
    image: "/images/majboos.jpg",
    whatsIncluded: [
      "Spiced Majboos Rice",
      "Roasted Chicken",
      "Spicy Daqoos",
      "Arabic Pickles",
    ],
    addons: DEFAULT_ADDONS,
  },
  "shawarma-chicken": {
    id: "shawarma-chicken",
    title: "Chicken Shawarma Platter",
    category: "Arabic & Mandi",
    desc: "Juicy spit-roasted marinated chicken shaved thin with creamy toum, pickles, and warm kuboos.",
    price: 22,
    currency: "AED",
    serves: "1-2 People",
    prepTime: "15 Mins",
    spiceLevel: "Medium",
    image: "/images/shawarma-chicken.jpg",
    whatsIncluded: [
      "Sliced Chicken Shawarma",
      "Garlic Toum",
      "Pickled Turnips",
      "Fries & Kuboos",
    ],
    addons: DEFAULT_ADDONS,
  },
  "mutton-shawarma": {
    id: "mutton-shawarma",
    title: "Mutton Shawarma Platter",
    category: "Arabic & Mandi",
    desc: "Tender spiced lamb shawarma carved fresh and served with tahini, sumac onions, and flatbread.",
    price: 26,
    currency: "AED",
    serves: "1-2 People",
    prepTime: "15 Mins",
    spiceLevel: "Medium",
    image: "/images/mutton-shawarma.jpg",
    whatsIncluded: [
      "Carved Mutton Shawarma",
      "Tahini Sauce",
      "Sumac Onion Salad",
      "Warm Bread",
    ],
    addons: DEFAULT_ADDONS,
  },

  // Category 3: Indian Curries & Breads
  "keema": {
    id: "keema",
    title: "Mutton Keema Masala",
    category: "Indian Curries & Breads",
    desc: "Slow-cooked minced mutton simmered with ginger, green chillies, garam masala, and fresh coriander.",
    price: 25,
    currency: "AED",
    serves: "2 People",
    prepTime: "20 Mins",
    spiceLevel: "Spicy",
    image: "/images/keema.jpg",
    whatsIncluded: [
      "Spiced Mutton Keema",
      "Sliced Onions & Lemon",
      "Mint Chutney",
    ],
    addons: DEFAULT_ADDONS,
  },
  "egg-masala": {
    id: "egg-masala",
    title: "Egg Masala Curry",
    category: "Indian Curries & Breads",
    desc: "Boiled farm eggs simmered in a rich roasted onion, tomato, and Malabar spice gravy.",
    price: 16,
    currency: "AED",
    serves: "1-2 People",
    prepTime: "15 Mins",
    spiceLevel: "Medium",
    image: "/images/egg-masala.jpg",
    whatsIncluded: [
      "2 Boiled Eggs in Masala",
      "Onion Salad",
      "Fresh Coriander Garnish",
    ],
    addons: DEFAULT_ADDONS,
  },
  "parotta": {
    id: "parotta",
    title: "Malabar Parotta (2 Pcs)",
    category: "Indian Curries & Breads",
    desc: "Crispy, multi-layered flaky flatbread griddled golden—perfect companion for keema and egg masala.",
    price: 6,
    currency: "AED",
    serves: "1 Person",
    prepTime: "10 Mins",
    spiceLevel: "Mild",
    image: "/images/parotta.jpg",
    whatsIncluded: ["2 Freshly Griddled Malabar Parottas"],
    addons: DEFAULT_ADDONS,
  },

  // Category 4: Indo-Chinese
  "schezwan-friedrice": {
    id: "schezwan-friedrice",
    title: "Schezwan Fried Rice",
    category: "Indo-Chinese",
    desc: "Wok-tossed aromatic rice fired up with house-made red chilli Schezwan sauce and crunchy veggies.",
    price: 20,
    currency: "AED",
    serves: "2 People",
    prepTime: "15 Mins",
    spiceLevel: "Spicy",
    image: "/images/schezwan-friedrice.jpg",
    whatsIncluded: [
      "Schezwan Fried Rice",
      "Hot Garlic Sauce",
      "Crispy Wonton Strips",
    ],
    addons: DEFAULT_ADDONS,
  },
  "schezwan-noodles": {
    id: "schezwan-noodles",
    title: "Schezwan Noodles",
    category: "Indo-Chinese",
    desc: "Hakka noodles tossed on high flame with fiery Schezwan pepper paste, garlic, and spring onions.",
    price: 20,
    currency: "AED",
    serves: "2 People",
    prepTime: "15 Mins",
    spiceLevel: "Spicy",
    image: "/images/schezwan-noodles.jpg",
    whatsIncluded: [
      "Wok-Tossed Schezwan Noodles",
      "Chilli Vinegar Dip",
      "Spring Onions",
    ],
    addons: DEFAULT_ADDONS,
  },
  "manchurian-gravy": {
    id: "manchurian-gravy",
    title: "Manchurian Gravy",
    category: "Indo-Chinese",
    desc: "Crispy golden dumplings simmered in a savory soy, ginger, garlic, and coriander Manchurian sauce.",
    price: 22,
    currency: "AED",
    serves: "2 People",
    prepTime: "15-20 Mins",
    spiceLevel: "Medium",
    image: "/images/manchurian-gravy.jpg",
    whatsIncluded: [
      "Hot Manchurian Gravy Bowl",
      "Spring Onion Garnish",
      "Chilli Dip",
    ],
    addons: DEFAULT_ADDONS,
  },

  // Category 5: Snacks & Chai
  "payam-pori": {
    id: "payam-pori",
    title: "Kerala Pazham Pori",
    category: "Snacks & Chai",
    desc: "Golden, crispy batter-fried ripe Nendran banana fritters—the iconic Malabar tea-time classic.",
    price: 10,
    currency: "AED",
    serves: "1-2 People",
    prepTime: "10 Mins",
    spiceLevel: "Sweet",
    image: "/images/payam-pori.jpg",
    whatsIncluded: ["4 Crispy Pazham Pori Fritters"],
    addons: DEFAULT_ADDONS,
  },
  "onion-bhajiye": {
    id: "onion-bhajiye",
    title: "Crispy Onion Bhajiye",
    category: "Snacks & Chai",
    desc: "Crunchy spiced onion fritters fried golden and served hot with tangy mint-tamarind chutney.",
    price: 10,
    currency: "AED",
    serves: "2 People",
    prepTime: "10 Mins",
    spiceLevel: "Medium",
    image: "/images/onion-bhajiye.jpg",
    whatsIncluded: [
      "Basket of Onion Bhajiye",
      "Mint Chutney",
      "Tamarind Dip",
    ],
    addons: DEFAULT_ADDONS,
  },
  "Tea": {
    id: "Tea",
    title: "Qissa Karak Tea",
    category: "Snacks & Chai",
    desc: "Rich, aromatic cardamom and saffron brewed milk tea—strong, creamy, and comforting.",
    price: 5,
    currency: "AED",
    serves: "1 Person",
    prepTime: "5 Mins",
    spiceLevel: "Hot",
    image: "/images/Tea.jpg",
    whatsIncluded: ["Hot Brewed Karak Chai Cup"],
    addons: DEFAULT_ADDONS,
  },

  // Category 6: Desserts & Coffee
  "cheese-cake": {
    id: "cheese-cake",
    title: "Classic Cheesecake",
    category: "Desserts & Coffee",
    desc: "Velvety baked cream cheese slice on a buttery biscuit crust with a rich berry glaze.",
    price: 18,
    currency: "AED",
    serves: "1 Person",
    prepTime: "5 Mins",
    spiceLevel: "Sweet",
    image: "/images/cheese-cake.jpg",
    whatsIncluded: ["1 Slice Classic Cheesecake", "Berry Compote Drizzle"],
    addons: DEFAULT_ADDONS,
  },
  "chocolate-pastry": {
    id: "chocolate-pastry",
    title: "Rich Chocolate Pastry",
    category: "Desserts & Coffee",
    desc: "Moist dark Belgian chocolate sponge layered with silky chocolate ganache.",
    price: 15,
    currency: "AED",
    serves: "1 Person",
    prepTime: "5 Mins",
    spiceLevel: "Sweet",
    image: "/images/chocolate-pastry.jpg",
    whatsIncluded: ["1 Slice Dark Chocolate Truffle Pastry"],
    addons: DEFAULT_ADDONS,
  },
  "Coffee": {
    id: "Coffee",
    title: "Artisan Brewed Coffee",
    category: "Desserts & Coffee",
    desc: "Smooth, freshly brewed aromatic coffee crafted to pair with our desserts and snacks.",
    price: 10,
    currency: "AED",
    serves: "1 Person",
    prepTime: "5 Mins",
    spiceLevel: "Hot",
    image: "/images/Coffee.jpg",
    whatsIncluded: ["Freshly Brewed Hot Coffee Cup"],
    addons: DEFAULT_ADDONS,
  },
};

// Aliases for alternate route/ID lookups
DISHES_MAP["chicken-biryani"] = DISHES_MAP["chicken-dum-biryani"];
DISHES_MAP["chicken-majboos"] = DISHES_MAP["majboos"];
DISHES_MAP["chicken-shawarma"] = DISHES_MAP["shawarma-chicken"];
DISHES_MAP["mutton-keema"] = DISHES_MAP["keema"];
DISHES_MAP["malabar-parotta"] = DISHES_MAP["parotta"];
DISHES_MAP["schezwan-fried-rice"] = DISHES_MAP["schezwan-friedrice"];
DISHES_MAP["kerala-pazham-pori"] = DISHES_MAP["payam-pori"];
DISHES_MAP["qissa-karak-tea"] = DISHES_MAP["Tea"];
DISHES_MAP["tea"] = DISHES_MAP["Tea"];
DISHES_MAP["classic-cheesecake"] = DISHES_MAP["cheese-cake"];
DISHES_MAP["cheese cake"] = DISHES_MAP["cheese-cake"];
DISHES_MAP["artisan-brewed-coffee"] = DISHES_MAP["Coffee"];
DISHES_MAP["coffee"] = DISHES_MAP["Coffee"];

export function getDishById(id: string): DishDetail {
  if (DISHES_MAP[id]) {
    return DISHES_MAP[id];
  }

  // Check normalized key matches
  const normalized = id.toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const key of Object.keys(DISHES_MAP)) {
    const normKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (normalized === normKey) {
      return DISHES_MAP[key];
    }
  }

  for (const key of Object.keys(DISHES_MAP)) {
    const normKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (normalized.includes(normKey) || normKey.includes(normalized)) {
      return DISHES_MAP[key];
    }
  }

  // Fallback to signature hero: Chicken Dum Biryani
  return {
    ...DISHES_MAP["chicken-dum-biryani"],
    id,
  };
}
