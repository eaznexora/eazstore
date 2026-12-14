import mongoose from "mongoose";

const mealSlotSchema = new mongoose.Schema(
  {
    storeSlug: {
      type: String,
      default: "coco-n-curry",
      index: true,
      trim: true,
    },
    slug: {
      type: String,
      enum: ["breakfast", "lunch", "snacks", "dinner"],
      required: true,
      lowercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    timingLabel: {
      type: String,
      default: "",
      trim: true,
    },
    imageUrl: {
      type: String,
      default: "",
    },
    specialHeading: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

mealSlotSchema.index({ storeSlug: 1, slug: 1 }, { unique: true });

const MealSlot = mongoose.models.MealSlot || mongoose.model("MealSlot", mealSlotSchema);
export default MealSlot;
