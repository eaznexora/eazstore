import mongoose from "mongoose";

const orderAddonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
    },
    title: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    selectedAddons: {
      type: [orderAddonSchema],
      default: [],
    },
    itemTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    storeSlug: {
      type: String,
      default: "coco-n-curry",
      index: true,
      trim: true,
    },
    orderNumber: {
      type: Number,
      unique: true,
      required: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    deliveryAddress: {
      type: String,
      required: true,
      trim: true,
    },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      distanceKm: { type: Number, default: null },
      manualOverride: { type: Boolean, default: false },
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Order must contain at least one item.",
      },
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    finalTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    note: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "overdue", "completed", "cancelled"],
      default: "pending",
    },
    issueReported: {
      type: Boolean,
      default: false,
    },
    issueNote: {
      type: String,
      default: "",
      trim: true,
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

/**
 * Computes the next sequential orderNumber starting at 11027.
 */
orderSchema.statics.getNextOrderNumber = async function getNextOrderNumber() {
  const lastOrder = await this.findOne({}, { orderNumber: 1 })
    .sort({ orderNumber: -1 })
    .lean();
  if (!lastOrder || typeof lastOrder.orderNumber !== "number") {
    return 11027;
  }
  return Math.max(11027, lastOrder.orderNumber + 1);
};

orderSchema.pre("validate", async function assignOrderNumber(next) {
  if (!this.orderNumber) {
    this.orderNumber = await this.constructor.getNextOrderNumber();
  }
  next();
});

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
export default Order;
