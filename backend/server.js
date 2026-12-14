import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";

import { connectDB } from "./config/db.js";
import { errorHandler } from "./middleware/errorHandler.js";
import StoreSettings from "./models/StoreSettings.js";
import Admin from "./models/Admin.js";
import MenuItem from "./models/MenuItem.js";
import Category from "./models/Category.js";
import Banner from "./models/Banner.js";
import MealSlot from "./models/MealSlot.js";
import Order from "./models/Order.js";
import Customer from "./models/Customer.js";
import authRoutes from "./routes/authRoutes.js";
import storeRoutes from "./routes/storeRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import mealSlotRoutes from "./routes/mealSlotRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const corsOriginEnv = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    ...corsOriginEnv,
    process.env.STOREFRONT_URL || "http://localhost:3000",
    process.env.ADMIN_PANEL_URL || "http://localhost:3001",
  ].filter(Boolean))
);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    dbState: mongoose.connection.readyState,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/store", storeRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/meal-slots", mealSlotRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/customers", customerRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use(errorHandler);

async function ensureCocoNCurryBranding() {
  // 1. Migrate legacy storeSlug "qissa" -> "coco-n-curry" safely across all collections
  const legacyStore = await StoreSettings.findOne({ storeSlug: "qissa" });
  const targetStore = await StoreSettings.findOne({ storeSlug: "coco-n-curry" });

  if (legacyStore && !targetStore) {
    legacyStore.storeSlug = "coco-n-curry";
    await legacyStore.save();
    console.log("Migrated StoreSettings slug from qissa to coco-n-curry.");
  }

  const modelsToMigrate = [
    ["Admin", Admin],
    ["MenuItem", MenuItem],
    ["Category", Category],
    ["Banner", Banner],
    ["MealSlot", MealSlot],
    ["Order", Order],
    ["Customer", Customer],
  ];

  for (const [label, Model] of modelsToMigrate) {
    try {
      const result = await Model.updateMany(
        { storeSlug: "qissa" },
        { $set: { storeSlug: "coco-n-curry" } }
      );
      if (result.modifiedCount > 0) {
        console.log(
          `Migrated ${result.modifiedCount} ${label} document(s) from qissa to coco-n-curry.`
        );
      }
    } catch (err) {
      console.warn(`Skipped storeSlug migration for ${label}: ${err.message}`);
    }
  }

  // 2. Ensure StoreSettings branding is COCO N CURRY
  const store = await StoreSettings.findOne({ storeSlug: "coco-n-curry" });
  if (!store) return;

  let changed = false;
  if (!store.storeName || /qissa/i.test(store.storeName)) {
    store.storeName = "COCO N CURRY";
    changed = true;
  }
  if (!store.seoTitle || /qissa/i.test(store.seoTitle)) {
    store.seoTitle = "COCO N CURRY | Digital Menu & Online Ordering";
    changed = true;
  }
  if (!store.seoDescription || /qissa/i.test(store.seoDescription)) {
    store.seoDescription =
      "Explore COCO N CURRY's fresh Indian, Arabic, Indo-Chinese & Continental menu. Order online for fast delivery.";
    changed = true;
  }
  if (!store.logoUrl || /qissa-logo/i.test(store.logoUrl)) {
    store.logoUrl = "/images/logo-text.png";
    changed = true;
  }

  if (changed) {
    await store.save();
    console.log("Migrated StoreSettings branding to COCO N CURRY.");
  }
}

async function startServer() {
  try {
    await connectDB();
    await ensureCocoNCurryBranding();
    app.listen(PORT, () => {
      console.log(`Eaz Store backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

startServer();
