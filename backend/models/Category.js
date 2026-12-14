import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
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
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    imageUrl: {
      type: String,
      default: "",
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

categorySchema.index({ storeSlug: 1, slug: 1 }, { unique: true });

const Category = mongoose.models.Category || mongoose.model("Category", categorySchema);
export default Category;
