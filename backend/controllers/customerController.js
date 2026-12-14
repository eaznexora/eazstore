import Customer from "../models/Customer.js";
import Order from "../models/Order.js";
import {
  ApiError,
  asyncHandler,
  getAdminStoreSlug,
  getPublicStoreSlug,
  normalizePhone,
} from "../utils/helpers.js";

/**
 * Upserts a customer profile by (storeSlug, normalizedPhone).
 */
export async function upsertCustomerProfile({
  storeSlug,
  name,
  phone,
  deliveryAddress,
  coordinates,
  incrementOrder = false,
}) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) return null;

  const existing = await Customer.findOne({ storeSlug, phone: normalizedPhone });
  const trimmedName = String(name || "").trim();
  const trimmedAddress = String(deliveryAddress || "").trim();

  if (!existing) {
    const savedAddresses = trimmedAddress
      ? [
          {
            label: "Delivery",
            address: trimmedAddress,
            lat: coordinates?.lat ?? null,
            lng: coordinates?.lng ?? null,
            isDefault: true,
          },
        ]
      : [];

    return Customer.create({
      storeSlug,
      name: trimmedName || "Guest",
      phone: normalizedPhone,
      savedAddresses,
      orderCount: incrementOrder ? 1 : 0,
      lastOrderAt: incrementOrder ? new Date() : null,
    });
  }

  if (trimmedName) {
    existing.name = trimmedName;
  }

  if (trimmedAddress) {
    const updatedAddresses = (existing.savedAddresses || []).map((a) => ({
      ...a.toObject(),
      isDefault: false,
    }));

    const existingIdx = updatedAddresses.findIndex(
      (a) => a.address.toLowerCase() === trimmedAddress.toLowerCase()
    );

    if (existingIdx > -1) {
      updatedAddresses[existingIdx] = {
        ...updatedAddresses[existingIdx],
        isDefault: true,
        lat: coordinates?.lat ?? updatedAddresses[existingIdx].lat ?? null,
        lng: coordinates?.lng ?? updatedAddresses[existingIdx].lng ?? null,
      };
    } else {
      updatedAddresses.unshift({
        label: "Delivery",
        address: trimmedAddress,
        lat: coordinates?.lat ?? null,
        lng: coordinates?.lng ?? null,
        isDefault: true,
      });
    }

    existing.savedAddresses = updatedAddresses.slice(0, 5);
  }

  if (incrementOrder) {
    existing.orderCount = (existing.orderCount || 0) + 1;
    existing.lastOrderAt = new Date();
  }

  await existing.save();
  return existing;
}

function serializeCustomer(doc) {
  if (!doc) return null;
  const addresses = Array.isArray(doc.savedAddresses) ? doc.savedAddresses : [];
  const defaultAddr =
    addresses.find((a) => a.isDefault) || addresses[0] || null;

  return {
    id: doc._id,
    storeSlug: doc.storeSlug,
    name: doc.name,
    phone: doc.phone,
    deliveryAddress: defaultAddr ? defaultAddr.address : "",
    savedAddresses: addresses,
    orderCount: doc.orderCount || 0,
    lastOrderAt: doc.lastOrderAt || null,
  };
}

/**
 * GET /api/customers/profile?phone=<phone>&store=coco-n-curry
 */
export const getCustomerProfile = asyncHandler(async (req, res) => {
  const storeSlug = getPublicStoreSlug(req);
  const normalizedPhone = normalizePhone(req.query.phone);

  if (!normalizedPhone || normalizedPhone.length < 7) {
    return res.json({ customer: null });
  }

  const customer = await Customer.findOne({
    storeSlug,
    phone: normalizedPhone,
  }).lean();

  res.json({
    customer: serializeCustomer(customer),
  });
});

/**
 * PUT /api/customers/profile
 */
export const saveCustomerProfile = asyncHandler(async (req, res) => {
  const storeSlug = getPublicStoreSlug(req);
  const { name, phone, deliveryAddress, address, coordinates } = req.body || {};

  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone || normalizedPhone.length < 7) {
    throw new ApiError(400, "A valid phone number is required.");
  }

  const customer = await upsertCustomerProfile({
    storeSlug,
    name: name || "Guest",
    phone: normalizedPhone,
    deliveryAddress: deliveryAddress ?? address ?? "",
    coordinates,
    incrementOrder: false,
  });

  res.json({
    customer: serializeCustomer(customer),
  });
});

/**
 * GET /api/customers (Admin protected directory)
 */
export const getCustomers = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);

  const [customers, orders] = await Promise.all([
    Customer.find({ storeSlug })
      .sort({ lastOrderAt: -1, orderCount: -1, createdAt: -1 })
      .lean(),
    Order.find({ storeSlug, status: { $ne: "cancelled" } })
      .select("customerPhone finalTotal createdAt")
      .lean(),
  ]);

  const spendMap = new Map();
  for (const ord of orders) {
    const key = normalizePhone(ord.customerPhone || "");
    if (!key) continue;
    const prev = spendMap.get(key) || {
      totalSpent: 0,
      validOrdersCount: 0,
      latestOrderAt: null,
    };
    prev.totalSpent += Number(ord.finalTotal || 0);
    prev.validOrdersCount += 1;
    if (
      !prev.latestOrderAt ||
      new Date(ord.createdAt) > new Date(prev.latestOrderAt)
    ) {
      prev.latestOrderAt = ord.createdAt;
    }
    spendMap.set(key, prev);
  }

  const enriched = customers.map((doc) => {
    const base = serializeCustomer(doc);
    const stats = spendMap.get(normalizePhone(doc.phone || "")) || {
      totalSpent: 0,
      validOrdersCount: 0,
      latestOrderAt: null,
    };
    return {
      ...base,
      totalSpent: Math.round(stats.totalSpent * 100) / 100,
      orderCount: Math.max(base.orderCount || 0, stats.validOrdersCount),
      lastOrderAt: base.lastOrderAt || stats.latestOrderAt,
    };
  });

  res.json({ customers: enriched });
});

/**
 * DELETE /api/customers/:id (Admin delete customer profile)
 */
export const deleteCustomer = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const customer = await Customer.findOneAndDelete({
    _id: req.params.id,
    storeSlug,
  });

  if (!customer) {
    throw new ApiError(404, "Customer not found.");
  }

  res.json({
    message: "Customer deleted",
    deletedId: customer._id,
  });
});
