# Project Context — Eaz Store / Qissa Restaurant Admin Panel

## Overview
Admin Panel for the Digital Menu & Food Ordering platform (**Eaz Store** / **Qissa Restaurant**), built with **Next.js (App Router)**, **plain JavaScript (`.js`, no TypeScript)**, and **Tailwind CSS**.

---

## Folder & File Map

```text
public/
├── icons/
│   ├── add a dish.svg
│   ├── banner.svg
│   ├── category.svg
│   ├── special.svg
│   └── buttons/
│       ├── hamburger.svg
│       └── profile.svg
├── images/
│   ├── dinner.png
│   ├── meal-breakfast.jpg
│   ├── meal-dinner.jpg
│   ├── meal-lunch.jpg
│   ├── meal-snacks.jpg
│   └── snacks.png
└── nav pill/
    ├── analytics.svg
    ├── dashboard.svg
    ├── menu.svg
    └── orders.svg

src/
├── app/
│   ├── globals.css
│   ├── layout.js
│   ├── (auth)/
│   │   └── login/
│   │       └── page.js
│   ├── (dashboard)/
│   │   ├── layout.js                # Responsive shell (Desktop Sidebar / Mobile Header + Floating Bottom Nav)
│   │   ├── page.js                  # Main Dashboard (2-column desktop: Main content left, Recent Orders right)
│   │   ├── menu/page.js
│   │   ├── special-items/page.js
│   │   ├── analytics/page.js
│   │   ├── orders/page.js
│   │   ├── banners/page.js
│   │   ├── settings/page.js
│   │   ├── privacy-policy/page.js
│   │   └── help/page.js
│   └── api/
│       ├── store-status/route.js
│       ├── menu/route.js
│       ├── categories/route.js
│       ├── orders/route.js
│       └── banners/route.js
├── components/
│   ├── layout/
│   │   ├── DesktopSidebar.js        # Profile card + 9 navigation links
│   │   ├── MobileHeader.js          # Top header on mobile viewports
│   │   ├── MobileBottomNav.js       # Floating bottom pill nav (Dashboard, Menu, Analytics, Orders)
│   │   └── StatusHeader.js          # Greeting header + Restaurant Live Open/Closed toggle
│   ├── dashboard/
│   │   ├── OverviewStats.js         # Date filter + Today's Orders, Total Revenue, Menu Items
│   │   ├── RevenueChart.js          # Chart container
│   │   ├── QuickActions.js          # Add a Dish, Add a Category, Add Today's Special, Update Banner
│   │   ├── MealSlotsGrid.js         # Breakfast, Lunch, Snacks, Dinner cards with timings & item counts
│   │   └── RecentOrdersFeed.js      # Live order cards feed
│   ├── modals/
│   │   ├── AddDishModal.js
│   │   ├── AddCategoryModal.js
│   │   ├── AddSpecialModal.js
│   │   └── UpdateBannerModal.js
│   └── ui/
│       └── OrderCard.js             # Order card (Addons, Note, Address, AED price, Accept & Unavailable)
├── lib/
│   ├── db.js                        # Database connection helper
│   └── utils.js                     # Shared utilities
└── models/
    ├── Store.js
    ├── MenuItem.js
    ├── Category.js
    └── Order.js
```

---

## Custom Local Assets (`public/`)
Use these exact local asset paths when building UI components:

- **Header Buttons (`public/icons/buttons/`):**
  - `/icons/buttons/hamburger.svg`
  - `/icons/buttons/profile.svg`
- **Quick Action Icons (`public/icons/`):**
  - `/icons/add a dish.svg`
  - `/icons/category.svg`
  - `/icons/special.svg`
  - `/icons/banner.svg`
- **Floating Bottom Nav Pill Icons (`public/nav pill/`):**
  - `/nav pill/dashboard.svg`
  - `/nav pill/menu.svg`
  - `/nav pill/analytics.svg`
  - `/nav pill/orders.svg`
- **Meal Slot & Food Images (`public/images/`):**
  - `/images/meal-breakfast.jpg`
  - `/images/meal-lunch.jpg`
  - `/images/meal-snacks.jpg`
  - `/images/meal-dinner.jpg`
  - `/images/snacks.png`
  - `/images/dinner.png`

---

## Currency Format
- All monetary values use **UAE Dirhams (`AED`)**, formatted as `AED 0.00`.

---

## Responsive Layout Rules
- **Desktop (`lg` / `xl`):** 3-pane layout:
  1. Left fixed/collapsible navigation sidebar (`DesktopSidebar.js`) with store profile card and 9 links (`Dashboard`, `Menu`, `Special Items`, `Analytics`, `Orders`, `Banners`, `Privacy & Policy`, `Settings`, `Help`).
  2. Center main content column (`StatusHeader`, `OverviewStats`, `RevenueChart`, `QuickActions`, `MealSlotsGrid`).
  3. Right live orders column (`RecentOrdersFeed`).
- **Mobile (`< lg`):** Single-column layout:
  - Top bar (`MobileHeader.js`)
  - Stacked main content + orders feed with bottom padding (`pb-24`)
  - Floating bottom pill navigation (`MobileBottomNav.js`) with 4 primary links: `Dashboard`, `Menu`, `Analytics`, `Orders`.

---

## Coding Standards
- **Language:** Plain JavaScript (`.js`) only — **no TypeScript** (`.ts` / `.tsx`).
- **Framework:** Next.js App Router (`src/app/`), Server Components by default; add `"use client";` only where client state, events, or browser APIs are needed.
- **Styling:** Tailwind CSS utility classes only; keep components modular and single-purpose.
- **Path Aliases:** `@/*` maps to `./src/*` via `jsconfig.json`.
