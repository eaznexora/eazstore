import mongoose from "mongoose";

const discountTierSchema = new mongoose.Schema(
  {
    minAmount: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const storeSettingsSchema = new mongoose.Schema(
  {
    storeSlug: {
      type: String,
      required: true,
      unique: true,
      default: "coco-n-curry",
      index: true,
      trim: true,
    },
    storeName: {
      type: String,
      required: true,
      trim: true,
    },
    tagline: {
      type: String,
      default: "",
      trim: true,
    },
    logoUrl: {
      type: String,
      default: "",
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    location: {
      address: { type: String, default: "" },
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
      deliveryRadiusKm: { type: Number, default: 2.0 },
    },
    contact: {
      phone: { type: String, default: "" },
      whatsapp: { type: String, default: "" },
    },
    socials: {
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
    },
    discountRules: {
      minOrderAed: { type: Number, default: 20 },
      tiers: {
        type: [discountTierSchema],
        default: [],
      },
    },
    privacyPolicyHtml: {
      type: String,
      default: "",
    },
    helpContent: {
      type: String,
      default: "",
    },
    seoTitle: {
      type: String,
      default: "COCO N CURRY | Digital Menu & Online Ordering",
      trim: true,
    },
    seoDescription: {
      type: String,
      default:
        "Explore COCO N CURRY's fresh Indian, Arabic, Indo-Chinese & Continental menu. Order online for fast delivery.",
      trim: true,
    },
  },
  { timestamps: true }
);

const StoreSettings =
  mongoose.models.StoreSettings || mongoose.model("StoreSettings", storeSettingsSchema);
export default StoreSettings;
