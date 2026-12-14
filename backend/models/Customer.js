import mongoose from "mongoose";

const savedAddressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Delivery", trim: true },
    address: { type: String, required: true, trim: true },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false }
);

const customerSchema = new mongoose.Schema(
  {
    storeSlug: {
      type: String,
      default: "coco-n-curry",
      index: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    savedAddresses: {
      type: [savedAddressSchema],
      default: [],
    },
    lastOrderAt: {
      type: Date,
      default: null,
    },
    orderCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

customerSchema.index({ storeSlug: 1, phone: 1 }, { unique: true });

const Customer =
  mongoose.models.Customer || mongoose.model("Customer", customerSchema);
export default Customer;
