import mongoose from "mongoose";

export const ALL_ADMIN_PAGES = [
  "dashboard",
  "menu",
  "categories",
  "special-items",
  "analytics",
  "orders",
  "banners",
  "profile",
  "settings",
];

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["master", "sub_admin", "super_admin", "manager", "staff"],
      default: "sub_admin",
    },
    allowedPages: {
      type: [String],
      default: ALL_ADMIN_PAGES,
    },
    storeSlug: {
      type: String,
      default: "coco-n-curry",
      index: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const Admin = mongoose.models.Admin || mongoose.model("Admin", adminSchema);
export default Admin;
