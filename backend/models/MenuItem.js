import mongoose from "mongoose";

const includedItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    checked: { type: Boolean, default: true },
  },
  { _id: false }
);

const addonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, default: "" },
    isAvailable: { type: Boolean, default: true },
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema(
  {
    storeSlug: {
      type: String,
      default: "coco-n-curry",
      index: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "AED",
    },
    imageUrl: {
      type: String,
      default: "",
    },
    servings: {
      type: String,
      default: "2 People",
    },
    prepTime: {
      type: String,
      default: "15-20 Mins",
    },
    spiceLevel: {
      type: String,
      default: "Medium",
    },
    timeSlots: {
      type: [String],
      enum: ["Breakfast", "Lunch", "Snacks", "Dinner"],
      default: [],
    },
    whatsIncluded: {
      type: [includedItemSchema],
      default: [],
    },
    addons: {
      type: [addonSchema],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isSuggestion: {
      type: Boolean,
      default: false,
    },
    isTodaysSpecial: {
      type: Boolean,
      default: false,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

menuItemSchema.index({ storeSlug: 1, slug: 1 }, { unique: true });

const MenuItem = mongoose.models.MenuItem || mongoose.model("MenuItem", menuItemSchema);
export default MenuItem;
