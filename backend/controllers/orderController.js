import mongoose from "mongoose";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import StoreSettings from "../models/StoreSettings.js";
import { upsertCustomerProfile } from "./customerController.js";
import {
  ApiError,
  asyncHandler,
  getAdminStoreSlug,
  getPublicStoreSlug,
  normalizePhone,
} from "../utils/helpers.js";

function computeDiscount(subtotal, discountRules) {
  const tiers = Array.isArray(discountRules?.tiers)
    ? [...discountRules.tiers].sort((a, b) => b.minAmount - a.minAmount)
    : [];

  for (const tier of tiers) {
    if (subtotal >= tier.minAmount) {
      return Math.min(tier.discountAmount, subtotal);
    }
  }
  return 0;
}

function buildWhatsappUrl(store, order) {
  const rawWhatsapp = store?.contact?.whatsapp || "971544243690";
  const whatsappDigits = String(rawWhatsapp).replace(/[^0-9]/g, "");

  const itemLines = [];
  for (const item of order.items) {
    itemLines.push(`• ${item.quantity}x ${item.title} (${item.itemTotal} AED)`);
    if (item.selectedAddons && item.selectedAddons.length > 0) {
      const addonsText = item.selectedAddons
        .map((a) => `${item.quantity}x ${a.title}`)
        .join(", ");
      itemLines.push(`  └ Add-ons: ${addonsText}`);
    }
  }

  const lines = [
    `*New Order #${order.orderNumber} — ${store?.storeName || "COCO N CURRY"}*`,
    ``,
    `*Customer:* ${order.customerName}`,
    `*Phone:* ${order.customerPhone}`,
    `*Address:* ${order.deliveryAddress}`,
    ``,
    `*Items:*`,
    ...itemLines,
    ``,
    `*Subtotal:* ${order.subtotal} AED`,
    ...(order.discount > 0 ? [`*Discount:* -${order.discount} AED`] : []),
    `*Total:* ${order.finalTotal} AED (Free Barsha Heights Delivery)`,
    ...(order.note ? [`*Note:* ${order.note}`] : []),
  ];

  return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    lines.join("\n")
  )}`;
}

/**
 * POST /api/orders (Public storefront checkout with server-side price validation)
 */
export const createOrder = asyncHandler(async (req, res) => {
  const storeSlug = getPublicStoreSlug(req);
  const {
    customerName,
    customerPhone,
    deliveryAddress,
    coordinates,
    items,
    note,
  } = req.body || {};

  const store = await StoreSettings.findOne({ storeSlug }).lean();
  if (!store) {
    throw new ApiError(404, `Store "${storeSlug}" not found.`);
  }
  if (!store.isOpen) {
    throw new ApiError(
      400,
      "Restaurant is currently closed and not accepting orders."
    );
  }

  if (!customerName || !String(customerName).trim()) {
    throw new ApiError(400, "Customer name is required.");
  }
  if (!customerPhone || !String(customerPhone).trim()) {
    throw new ApiError(400, "Customer phone number is required.");
  }
  if (!deliveryAddress || !String(deliveryAddress).trim()) {
    throw new ApiError(400, "Delivery address is required.");
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, "Order must contain at least one item.");
  }

  const validatedItems = [];
  let subtotal = 0;

  for (const entry of items) {
    const rawId = entry?.menuItemId;
    const quantity = Number(entry?.quantity);

    if (!rawId) {
      throw new ApiError(400, "Each order item must specify menuItemId.");
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ApiError(400, "Item quantity must be a positive integer.");
    }

    let menuItem = null;
    if (mongoose.Types.ObjectId.isValid(rawId)) {
      menuItem = await MenuItem.findOne({ _id: rawId, storeSlug }).lean();
    }
    if (!menuItem) {
      menuItem = await MenuItem.findOne({
        storeSlug,
        slug: String(rawId).trim().toLowerCase(),
      }).lean();
    }

    if (!menuItem) {
      throw new ApiError(404, `Menu item "${rawId}" was not found.`);
    }
    if (!menuItem.isAvailable) {
      throw new ApiError(
        400,
        `"${menuItem.title}" is currently unavailable.`
      );
    }

    const requestedAddons = Array.isArray(entry.selectedAddons)
      ? entry.selectedAddons
      : [];
    const validatedAddons = [];
    let addonsPerUnit = 0;

    for (const reqAddon of requestedAddons) {
      const addonName =
        typeof reqAddon === "string"
          ? reqAddon
          : reqAddon?.title || reqAddon?.name;
      if (!addonName) continue;

      const matched = (menuItem.addons || []).find(
        (a) => a.title.toLowerCase() === String(addonName).trim().toLowerCase()
      );
      if (!matched) {
        throw new ApiError(
          400,
          `Add-on "${addonName}" is not valid for "${menuItem.title}".`
        );
      }
      if (matched.isAvailable === false) {
        throw new ApiError(
          400,
          `Add-on "${matched.title}" is currently unavailable.`
        );
      }

      validatedAddons.push({
        title: matched.title,
        price: Number(matched.price),
      });
      addonsPerUnit += Number(matched.price);
    }

    const unitPrice = Number(menuItem.price);
    const itemTotal = (unitPrice + addonsPerUnit) * quantity;
    subtotal += itemTotal;

    validatedItems.push({
      menuItemId: menuItem._id,
      title: menuItem.title,
      unitPrice,
      quantity,
      selectedAddons: validatedAddons,
      itemTotal,
    });
  }

  const discount = computeDiscount(subtotal, store.discountRules);
  const finalTotal = Math.max(0, subtotal - discount);
  const minOrderAed = Number(store.discountRules?.minOrderAed ?? 20);

  if (finalTotal < minOrderAed) {
    throw new ApiError(
      400,
      `Minimum order total for delivery is ${minOrderAed} AED.`
    );
  }

  const orderNumber = await Order.getNextOrderNumber();

  const order = await Order.create({
    storeSlug,
    orderNumber,
    customerName: String(customerName).trim(),
    customerPhone: String(customerPhone).trim(),
    deliveryAddress: String(deliveryAddress).trim(),
    coordinates: {
      lat: coordinates?.lat ?? null,
      lng: coordinates?.lng ?? null,
      distanceKm: coordinates?.distanceKm ?? null,
      manualOverride: Boolean(coordinates?.manualOverride),
    },
    items: validatedItems,
    subtotal,
    discount,
    finalTotal,
    note: note ? String(note).trim() : "",
    status: "pending",
  });

  await upsertCustomerProfile({
    storeSlug,
    name: customerName,
    phone: customerPhone,
    deliveryAddress,
    coordinates,
    incrementOrder: true,
  });

  const whatsappUrl = buildWhatsappUrl(store, order);

  res.status(201).json({
    order,
    whatsappUrl,
  });
});

/**
 * GET /api/orders (Admin orders feed)
 */
export const getOrders = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const { status, search } = req.query;

  const filter = { storeSlug };

  if (status && status !== "all") {
    filter.status = String(status).trim().toLowerCase();
  }

  if (search && String(search).trim()) {
    const raw = String(search).trim();
    const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    const orConditions = [
      { customerName: regex },
      { customerPhone: regex },
      { "items.title": regex },
    ];
    if (/^\d+$/.test(raw)) {
      orConditions.push({ orderNumber: Number(raw) });
    }
    filter.$or = orConditions;
  }

  const [orders, groupedCounts] = await Promise.all([
    Order.find(filter)
      .populate("items.menuItemId", "imageUrl slug")
      .sort({ createdAt: -1 })
      .lean(),
    Order.aggregate([
      { $match: { storeSlug } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  const counts = {
    all: 0,
    pending: 0,
    accepted: 0,
    overdue: 0,
    completed: 0,
    cancelled: 0,
  };

  for (const row of groupedCounts) {
    if (Object.prototype.hasOwnProperty.call(counts, row._id)) {
      counts[row._id] = row.count;
    }
    counts.all += row.count;
  }

  res.json({
    orders,
    counts,
  });
});

/**
 * PATCH /api/orders/:id/status
 */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const order = await Order.findOne({ _id: req.params.id, storeSlug });

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  const { status, issueReported, issueNote } = req.body || {};
  const allowedStatuses = [
    "pending",
    "accepted",
    "overdue",
    "completed",
    "cancelled",
  ];

  if (status !== undefined) {
    if (!allowedStatuses.includes(status)) {
      throw new ApiError(
        400,
        `Invalid status. Allowed values: ${allowedStatuses.join(", ")}.`
      );
    }
    order.status = status;
    if (status === "accepted" && !order.acceptedAt) {
      order.acceptedAt = new Date();
    }
    if (status === "completed") {
      if (!order.acceptedAt) order.acceptedAt = new Date();
      order.completedAt = new Date();
    }
  }

  if (issueReported !== undefined) {
    order.issueReported = Boolean(issueReported);
  }
  if (issueNote !== undefined) {
    order.issueNote = String(issueNote).trim();
  }

  await order.save();

  res.json({ order });
});

/**
 * Build a digit-flexible regex so stored phones like "+971 50 123 4567",
 * "0501234567", or "971501234567" all match normalized phone lookups.
 */
function buildPhoneMatchRegex(normalizedPhone) {
  if (!normalizedPhone) return null;
  let localDigits = normalizedPhone;
  if (localDigits.startsWith("971") && localDigits.length > 9) {
    localDigits = localDigits.slice(3);
  }
  localDigits = localDigits.replace(/^0+/, "");
  if (localDigits.length < 6) {
    return null;
  }
  const spaced = localDigits.split("").join("[\\s-]*");
  return new RegExp(`^\\+?\\s*(?:971|0)?[\\s-]*${spaced}$`);
}

/**
 * GET /api/orders/history (Public customer order history & bills)
 */
export const getOrderHistory = asyncHandler(async (req, res) => {
  const storeSlug = getPublicStoreSlug(req);
  const { phone, orderNumbers } = req.query;

  const orConditions = [];

  if (phone && String(phone).trim()) {
    const normalizedPhone = normalizePhone(String(phone));
    if (normalizedPhone.length >= 6) {
      orConditions.push({ customerPhone: normalizedPhone });
      const rawTrimmed = String(phone).trim();
      orConditions.push({ customerPhone: rawTrimmed });
      const phoneRegex = buildPhoneMatchRegex(normalizedPhone);
      if (phoneRegex) {
        orConditions.push({ customerPhone: phoneRegex });
      }
    }
  }

  if (orderNumbers && String(orderNumbers).trim()) {
    const parsedNumbers = String(orderNumbers)
      .split(",")
      .map((val) => Number(val.trim()))
      .filter((num) => Number.isInteger(num) && num > 0);
    if (parsedNumbers.length > 0) {
      orConditions.push({ orderNumber: { $in: parsedNumbers } });
    }
  }

  if (orConditions.length === 0) {
    return res.json({ orders: [] });
  }

  const orders = await Order.find({
    storeSlug,
    $or: orConditions,
  })
    .populate("items.menuItemId", "imageUrl slug")
    .sort({ createdAt: -1 })
    .limit(30)
    .select(
      "orderNumber customerName customerPhone status issueReported issueNote items subtotal discount finalTotal deliveryAddress note createdAt acceptedAt completedAt"
    )
    .lean();

  res.json({ orders });
});

/**
 * DELETE /api/orders/:id (Admin delete order)
 */
export const deleteOrder = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const order = await Order.findOneAndDelete({
    _id: req.params.id,
    storeSlug,
  });

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  res.json({
    message: "Order deleted",
    deletedId: order._id,
  });
});
