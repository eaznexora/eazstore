export interface DishItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  price: string;
  rating: number;
  reviewsCount: number;
  serves?: string;
  tag: string;
  image: string;
  popular?: boolean;
}

export interface TimetableDay {
  dayNumber: number;
  hijriDate: string;
  date: string;
  dayOfWeek: string;
  sehri: string;
  iftar: string;
  isToday?: boolean;
}

export interface DuaItem {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  english: string;
  reference: string;
  occasion: string;
}

export interface AshrahData {
  number: 1 | 2 | 3;
  name: string;
  arabicName: string;
  theme: string;
  daysRange: string;
  datesRange: string;
  arabicDua: string;
  transliteration: string;
  englishTranslation: string;
  meaning: string;
  virtue: string;
}

export const RESTAURANT_INFO = {
  name: "QISSA — RESTAURANT & GRILL",
  tagline: "Authentic Charcoal Grills & Royal Dum Feasts",
  location: "Dubai, United Arab Emirates",
  address: "Al Hudaiba, Jumeirah Beach Road, Dubai, UAE",
  phone: "+971 4 398 7654",
  whatsapp: "+971501234567",
  whatsappUrl: "https://wa.me/971501234567?text=Assalam%20Alaikum%2C%20I%20would%20like%20to%20enquire%20about%20Qissa%20Ramadan%20offerings",
  instagram: "@qissarestaurant",
};

export const COUNTDOWN_DATA = {
  targetLabel: "Time Until Iftar",
  dateBadge: "Feb 8, 2027 • Ramadan 1, 1448",
  sehriTime: "4:41 AM",
  iftarTime: "5:41 PM",
  targetHour: 17, // 5:41 PM
  targetMinute: 41,
  quickIftarDua: {
    arabic: "رَبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ",
    transliteration: "Rabbi-ghfir warham wa anta khayrur-raahimeen",
  },
};

export const DUA_OF_THE_DAY: DuaItem = {
  id: "dua-day-1",
  title: "Dua of the Day",
  arabic: "رَبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ",
  transliteration: "Rabbi-ghfir warham wa anta khayrur-raahimeen",
  english: "O My Lord, forgive and have mercy, and You are the Best of those who show mercy.",
  reference: "Qur'an - Surah Al-Mu'minun (23:118)",
  occasion: "Recited regularly throughout the First Ashra (Mercy)",
};

export const RAMADAN_SPECIAL_ITEMS: DishItem[] = [
  {
    id: "dish-1",
    title: "Tandoori Chicken",
    subtitle: "Clay Oven Roasted",
    description: "Slow-marinated chicken leg & breast in Kashmiri red chili, hung curd, and stone-ground spices, roasted over charcoal embers.",
    price: "AED 48",
    rating: 4.9,
    reviewsCount: 142,
    tag: "Charcoal Special",
    image: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?q=80&w=800&auto=format&fit=crop",
    popular: true,
  },
  {
    id: "dish-2",
    title: "Mixed Grill Platter",
    subtitle: "Signature Feast",
    description: "Generous assortment of Lamb Seekh, Chicken Shish Taouk, Bihari Boti, and Charred Lamb Chops served with fresh saffron naan and mint chutney.",
    price: "AED 115",
    rating: 5.0,
    reviewsCount: 218,
    tag: "Chef's Signature",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800&auto=format&fit=crop",
    popular: true,
  },
  {
    id: "dish-3",
    title: "Charcoal Lamb Chops",
    subtitle: "Spiced & Glazed",
    description: "Prime New Zealand lamb cutlets infused with crushed coriander seeds, pomegranate molasses, and slow-seared on live charcoal fire.",
    price: "AED 85",
    rating: 4.8,
    reviewsCount: 96,
    tag: "Prime Meat",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "dish-4",
    title: "Saffron Royal Malai Tikka",
    subtitle: "Velvety Cream & Cashew",
    description: "Tender boneless chicken morsels steeped in cardamom-scented clotted cream, cashew purée, and Iranian saffron strands.",
    price: "AED 56",
    rating: 4.9,
    reviewsCount: 110,
    tag: "Mild & Rich",
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?q=80&w=800&auto=format&fit=crop",
  },
];

export const ASHRA_DATA: AshrahData[] = [
  {
    number: 1,
    name: "First Ashra",
    arabicName: "العشرة الأولى - رحمة",
    theme: "Days of Mercy (Rehmat)",
    daysRange: "Days 1 – 10",
    datesRange: "Feb 8 – Feb 17, 2027",
    arabicDua: "رَبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ",
    transliteration: "Rabbi-ghfir warham wa anta khayrur-raahimeen",
    englishTranslation: "O My Lord, forgive and have mercy, and You are the Best of those who show mercy.",
    meaning: "Reflecting on Allah's boundless mercy that encompasses all creation, opening the doors of divine blessing.",
    virtue: "The Prophet (ﷺ) said: 'The first ten days of Ramadan are mercy...'",
  },
  {
    number: 2,
    name: "Second Ashra",
    arabicName: "العشرة الثانية - مغفرة",
    theme: "Days of Forgiveness (Maghfirah)",
    daysRange: "Days 11 – 20",
    datesRange: "Feb 18 – Feb 27, 2027",
    arabicDua: "أَسْتَغْفِرُ اللَّهَ رَبِّي مِنْ كُلِّ ذَنْبٍ وَأَتُوبُ إِلَيْهِ",
    transliteration: "Astaghfirullah rabbi min kulli dhambin wa atoobu ilayh",
    englishTranslation: "I seek forgiveness from Allah, my Lord, from every sin and I turn to Him in sincere repentance.",
    meaning: "Actively seeking pardon for past shortcomings, purifying one's heart through sincere istighfar and devotion.",
    virtue: "The middle ten days bring expiation and cleansing of the soul through humble repentance.",
  },
  {
    number: 3,
    name: "Third Ashra",
    arabicName: "العشرة الثالثة - عتق من النار",
    theme: "Seeking Refuge from Hellfire (Nijaat)",
    daysRange: "Days 21 – 30",
    datesRange: "Feb 28 – Mar 9, 2027",
    arabicDua: "اللَّهُمَّ أَجِرْنَا مِنَ النَّارِ",
    transliteration: "Allahumma ajirna minan-naar",
    englishTranslation: "O Allah, grant us protection and salvation from the fire of Hell.",
    meaning: "Striving in the pinnacle nights of devotion, containing Laylatul Qadr (The Night of Decree), seeking everlasting safety.",
    virtue: "Intensify worship in the final odd nights, searching for the night better than a thousand months.",
  },
];

export const TIMETABLE_FIRST_ASHRA: TimetableDay[] = [
  { dayNumber: 1, hijriDate: "1 Ramadan 1448", date: "Feb 08", dayOfWeek: "Mon", sehri: "04:41 AM", iftar: "05:41 PM", isToday: true },
  { dayNumber: 2, hijriDate: "2 Ramadan 1448", date: "Feb 09", dayOfWeek: "Tue", sehri: "04:41 AM", iftar: "05:42 PM" },
  { dayNumber: 3, hijriDate: "3 Ramadan 1448", date: "Feb 10", dayOfWeek: "Wed", sehri: "04:40 AM", iftar: "05:43 PM" },
  { dayNumber: 4, hijriDate: "4 Ramadan 1448", date: "Feb 11", dayOfWeek: "Thu", sehri: "04:39 AM", iftar: "05:43 PM" },
  { dayNumber: 5, hijriDate: "5 Ramadan 1448", date: "Feb 12", dayOfWeek: "Fri", sehri: "04:38 AM", iftar: "05:44 PM" },
  { dayNumber: 6, hijriDate: "6 Ramadan 1448", date: "Feb 13", dayOfWeek: "Sat", sehri: "04:38 AM", iftar: "05:45 PM" },
  { dayNumber: 7, hijriDate: "7 Ramadan 1448", date: "Feb 14", dayOfWeek: "Sun", sehri: "04:37 AM", iftar: "05:46 PM" },
  { dayNumber: 8, hijriDate: "8 Ramadan 1448", date: "Feb 15", dayOfWeek: "Mon", sehri: "04:36 AM", iftar: "05:46 PM" },
  { dayNumber: 9, hijriDate: "9 Ramadan 1448", date: "Feb 16", dayOfWeek: "Tue", sehri: "04:35 AM", iftar: "05:47 PM" },
  { dayNumber: 10, hijriDate: "10 Ramadan 1448", date: "Feb 17", dayOfWeek: "Wed", sehri: "04:34 AM", iftar: "05:48 PM" },
];

export const TIMETABLE_SECOND_ASHRA: TimetableDay[] = [
  { dayNumber: 11, hijriDate: "11 Ramadan 1448", date: "Feb 18", dayOfWeek: "Thu", sehri: "04:33 AM", iftar: "05:48 PM" },
  { dayNumber: 12, hijriDate: "12 Ramadan 1448", date: "Feb 19", dayOfWeek: "Fri", sehri: "04:32 AM", iftar: "05:49 PM" },
  { dayNumber: 13, hijriDate: "13 Ramadan 1448", date: "Feb 20", dayOfWeek: "Sat", sehri: "04:31 AM", iftar: "05:50 PM" },
  { dayNumber: 14, hijriDate: "14 Ramadan 1448", date: "Feb 21", dayOfWeek: "Sun", sehri: "04:30 AM", iftar: "05:50 PM" },
  { dayNumber: 15, hijriDate: "15 Ramadan 1448", date: "Feb 22", dayOfWeek: "Mon", sehri: "04:29 AM", iftar: "05:51 PM" },
  { dayNumber: 16, hijriDate: "16 Ramadan 1448", date: "Feb 23", dayOfWeek: "Tue", sehri: "04:28 AM", iftar: "05:52 PM" },
  { dayNumber: 17, hijriDate: "17 Ramadan 1448", date: "Feb 24", dayOfWeek: "Wed", sehri: "04:27 AM", iftar: "05:52 PM" },
  { dayNumber: 18, hijriDate: "18 Ramadan 1448", date: "Feb 25", dayOfWeek: "Thu", sehri: "04:26 AM", iftar: "05:53 PM" },
  { dayNumber: 19, hijriDate: "19 Ramadan 1448", date: "Feb 26", dayOfWeek: "Fri", sehri: "04:25 AM", iftar: "05:54 PM" },
  { dayNumber: 20, hijriDate: "20 Ramadan 1448", date: "Feb 27", dayOfWeek: "Sat", sehri: "04:24 AM", iftar: "05:54 PM" },
];

export const TIMETABLE_THIRD_ASHRA: TimetableDay[] = [
  { dayNumber: 21, hijriDate: "21 Ramadan 1448", date: "Feb 28", dayOfWeek: "Sun", sehri: "04:23 AM", iftar: "05:55 PM" },
  { dayNumber: 22, hijriDate: "22 Ramadan 1448", date: "Mar 01", dayOfWeek: "Mon", sehri: "04:22 AM", iftar: "05:56 PM" },
  { dayNumber: 23, hijriDate: "23 Ramadan 1448", date: "Mar 02", dayOfWeek: "Tue", sehri: "04:21 AM", iftar: "05:56 PM" },
  { dayNumber: 24, hijriDate: "24 Ramadan 1448", date: "Mar 03", dayOfWeek: "Wed", sehri: "04:20 AM", iftar: "05:57 PM" },
  { dayNumber: 25, hijriDate: "25 Ramadan 1448", date: "Mar 04", dayOfWeek: "Thu", sehri: "04:19 AM", iftar: "05:58 PM" },
  { dayNumber: 26, hijriDate: "26 Ramadan 1448", date: "Mar 05", dayOfWeek: "Fri", sehri: "04:18 AM", iftar: "05:58 PM" },
  { dayNumber: 27, hijriDate: "27 Ramadan 1448", date: "Mar 06", dayOfWeek: "Sat", sehri: "04:17 AM", iftar: "05:59 PM" },
  { dayNumber: 28, hijriDate: "28 Ramadan 1448", date: "Mar 07", dayOfWeek: "Sun", sehri: "04:16 AM", iftar: "06:00 PM" },
  { dayNumber: 29, hijriDate: "29 Ramadan 1448", date: "Mar 08", dayOfWeek: "Mon", sehri: "04:14 AM", iftar: "06:00 PM" },
  { dayNumber: 30, hijriDate: "30 Ramadan 1448", date: "Mar 09", dayOfWeek: "Tue", sehri: "04:13 AM", iftar: "06:01 PM" },
];

export const DAILY_DUAS: DuaItem[] = [
  {
    id: "dua-niyyah",
    title: "Niyyah (Intention for Fasting)",
    arabic: "وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ",
    transliteration: "Wa bi-sawmi ghadin nawaytu min shahri Ramadan",
    english: "I intend to keep the fast for tomorrow in the holy month of Ramadan.",
    reference: "Abu Dawud & Tirmidhi",
    occasion: "Recited before dawn (Fajr/Sehri)",
  },
  {
    id: "dua-iftar",
    title: "Dua for Breaking the Fast (Iftar)",
    arabic: "اللَّهُمَّ إِنِّي لَكَ صُمْتُ وَبِكَ آمَنْتُ وَعَلَىٰ رِزْقِكَ أَفْطَرْتُ",
    transliteration: "Allahumma inni laka sumtu wa bika aamantu wa 'ala rizqika aftartu",
    english: "O Allah! I fasted for You and I believe in You and I break my fast with Your sustenance.",
    reference: "Abu Dawud (2358)",
    occasion: "Recited at Maghrib at the moment of Iftar",
  },
  {
    id: "dua-post-iftar",
    title: "Dua After Breaking Fast",
    arabic: "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ",
    transliteration: "Dhahaba adh-dhama'u wabtallat al-'urooqu wa thabata al-ajru in sha Allah",
    english: "The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills.",
    reference: "Abu Dawud (2357)",
    occasion: "Recited immediately after taking water or dates at Iftar",
  },
  {
    id: "dua-laylatul-qadr",
    title: "Dua for Laylatul Qadr (Night of Power)",
    arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
    transliteration: "Allahumma innaka 'afuwwun kareemun tuhibbul 'afwa fa'fu 'anni",
    english: "O Allah, You are Most Forgiving and Generous; You love to forgive, so forgive me.",
    reference: "Sunan At-Tirmidhi (3513)",
    occasion: "Recited extensively in the last ten nights of Ramadan",
  },
  {
    id: "dua-crescent",
    title: "Dua Upon Sighting the Crescent Moon",
    arabic: "اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالأَمْنِ وَالإِيمَانِ وَالسَّلاَمَةِ وَالإِسْلاَمِ وَالتَّوْفِيقِ لِمَا تُحِبُّ وَتَرْضَى",
    transliteration: "Allahumma ahillahu 'alayna bil-amni wal-iman was-salamati wal-islam wat-tawfeeqi lima tuhibbu wa tarda",
    english: "O Allah, bring it over us with security and faith, safety and Islam, and success in what You love and are pleased with.",
    reference: "Jami' At-Tirmidhi (3451)",
    occasion: "Recited when seeing the new crescent moon of Ramadan & Shawwal",
  },
];

export const FEATURED_KITS_AND_DISHES: DishItem[] = [
  {
    id: "kit-iftar",
    title: "Ramadan Iftar Kit",
    subtitle: "Complete Family Iftar Box",
    description: "Curated feast including Medjool dates, chilled rose rooh afza, crushed lentil shorba, crispy chicken samosas, charcoal seekh kababs, and fragrant dum biryani.",
    price: "AED 165",
    rating: 5.0,
    reviewsCount: 310,
    serves: "Serves 4–6 Guests",
    tag: "Most Popular",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=800&auto=format&fit=crop",
    popular: true,
  },
  {
    id: "kit-sehri",
    title: "Ramadan Sehri Kit",
    subtitle: "Nourishing Suhoor Selection",
    description: "Slow-simmered Awadhi beef nihari, multi-layered flaky lachha parathas, spiced egg bhurji, premium Khidri dates, fresh laban, and diced seasonal melons.",
    price: "AED 135",
    rating: 4.9,
    reviewsCount: 184,
    serves: "Serves 4 Guests",
    tag: "Pre-Dawn Box",
    image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "dish-kunafa",
    title: "Pistachio Kunafa",
    subtitle: "Artisanal Warm Sweet",
    description: "Crisp golden spun kataifi pastry drenched in orange blossom sugar syrup, encasing a gooey sweet Akawi cheese core, finished with hand-crushed Antep pistachios.",
    price: "AED 42",
    rating: 4.9,
    reviewsCount: 260,
    serves: "Serves 2 Guests",
    tag: "Artisanal Dessert",
    image: "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?q=80&w=800&auto=format&fit=crop",
    popular: true,
  },
  {
    id: "dish-biryani",
    title: "Chicken Dum Biryani",
    subtitle: "Royal Handi Slow-Cooked",
    description: "Aged extra-long basmati rice layered with free-range chicken steeped in brown onions, mint, and pure ghee. Dum-sealed and accompanied by burani raita and mirchi ka salan.",
    price: "AED 52",
    rating: 4.9,
    reviewsCount: 420,
    serves: "Serves 1–2 Guests",
    tag: "Signature Handi",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=800&auto=format&fit=crop",
  },
];
