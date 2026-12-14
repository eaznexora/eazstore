import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    storeSlug: {
      type: String,
      default: "coco-n-curry",
      index: true,
      trim: true,
    },
    title: {
      type: String,
      default: "",
      trim: true,
    },
    subtitle: {
      type: String,
      default: "",
      trim: true,
    },
    imageUrl: {
      type: String,
      default: "",
    },
    placement: {
      type: String,
      enum: [
        "home_hero",
        "home_featured_bg",
        "home_offer",
        "menu_top_banner",
        "menu_popular_bg",
        "orders_top_banner",
        "profile_top_banner",
        "timetable_promo",
      ],
      required: true,
    },
    ctaText: {
      type: String,
      default: "",
    },
    ctaLink: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Banner = mongoose.models.Banner || mongoose.model("Banner", bannerSchema);
export default Banner;
