import mongoose from "mongoose";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import {
  ApiError,
  asyncHandler,
  generateUniqueSlug,
  getAdminStoreSlug,
  getPublicStoreSlug,
} from "../utils/helpers.js";

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeMealSlot(rawSlot) {
  const lower = String(rawSlot || "").trim().toLowerCase();
  const map = {
    breakfast: "Breakfast",
    lunch: "Lunch",
    snacks: "Snacks",
    dinner: "Dinner",
  };
  return map[lower] || rawSlot;
}

/**
 * GET /api/menu
 */
export const getMenuItems = asyncHandler(async (req, res) => {
  const storeSlug = getPublicStoreSlug(req);
  const { category, mealSlot, search, available, featured, suggestion, special } =
    req.query;

  const filter = { storeSlug };

  if (category) {
    const catStr = String(category).trim();
    if (mongoose.Types.ObjectId.isValid(catStr)) {
      filter.categoryId = catStr;
    } else {
      const catDoc = await Category.findOne({
        storeSlug,
        $or: [
          { slug: catStr.toLowerCase() },
          { name: new RegExp(`^${escapeRegex(catStr)}$`, "i") },
        ],
      }).lean();

      if (!catDoc) {
        return res.json({ items: [] });
      }
      filter.categoryId = catDoc._id;
    }
  }

  if (mealSlot) {
    filter.timeSlots = normalizeMealSlot(mealSlot);
  }

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), "i");
    filter.$or = [{ title: regex }, { description: regex }];
  }

  if (available === "true") filter.isAvailable = true;
  if (available === "false") filter.isAvailable = false;
  if (featured === "true") filter.isFeatured = true;
  if (suggestion === "true") filter.isSuggestion = true;
  if (special === "true") filter.isTodaysSpecial = true;

  const items = await MenuItem.find(filter)
    .populate("categoryId", "name slug")
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean();

  res.json({ items });
});

/**
 * GET /api/menu/:idOrSlug
 */
export const getMenuItem = asyncHandler(async (req, res) => {
  const storeSlug = getPublicStoreSlug(req);
  const { idOrSlug } = req.params;

  let item = null;
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    item = await MenuItem.findOne({ _id: idOrSlug, storeSlug })
      .populate("categoryId", "name slug")
      .lean();
  }

  if (!item) {
    item = await MenuItem.findOne({
      storeSlug,
      slug: String(idOrSlug).trim().toLowerCase(),
    })
      .populate("categoryId", "name slug")
      .lean();
  }

  if (!item) {
    throw new ApiError(404, "Menu item not found.");
  }

  res.json({ item });
});

/**
 * POST /api/menu
 */
export const createMenuItem = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const body = req.body || {};

  if (!body.title || !String(body.title).trim()) {
    throw new ApiError(400, "Dish title is required.");
  }
  if (!body.categoryId || !mongoose.Types.ObjectId.isValid(body.categoryId)) {
    throw new ApiError(400, "Valid categoryId is required.");
  }
  const numericPrice = Number(body.price);
  if (Number.isNaN(numericPrice) || numericPrice < 0) {
    throw new ApiError(400, "Valid non-negative price is required.");
  }

  const categoryExists = await Category.exists({
    _id: body.categoryId,
    storeSlug,
  });
  if (!categoryExists) {
    throw new ApiError(404, "Referenced category not found for this store.");
  }

  const slug = await generateUniqueSlug(
    MenuItem,
    storeSlug,
    body.slug || body.title
  );

  const created = await MenuItem.create({
    storeSlug,
    slug,
    title: String(body.title).trim(),
    description: body.description ? String(body.description).trim() : "",
    categoryId: body.categoryId,
    price: numericPrice,
    currency: body.currency || "AED",
    imageUrl: body.imageUrl ? String(body.imageUrl).trim() : "",
    servings: body.servings || "2 People",
    prepTime: body.prepTime || "15-20 Mins",
    spiceLevel: body.spiceLevel || "Medium",
    timeSlots: Array.isArray(body.timeSlots)
      ? body.timeSlots.map(normalizeMealSlot)
      : [],
    whatsIncluded: Array.isArray(body.whatsIncluded) ? body.whatsIncluded : [],
    addons: Array.isArray(body.addons) ? body.addons : [],
    isAvailable: typeof body.isAvailable === "boolean" ? body.isAvailable : true,
    isFeatured: Boolean(body.isFeatured),
    isSuggestion: Boolean(body.isSuggestion),
    isTodaysSpecial: Boolean(body.isTodaysSpecial),
    sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : 0,
  });

  const item = await MenuItem.findById(created._id)
    .populate("categoryId", "name slug")
    .lean();

  res.status(201).json({ item });
});

/**
 * PUT /api/menu/:id
 */
export const updateMenuItem = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const item = await MenuItem.findOne({ _id: req.params.id, storeSlug });

  if (!item) {
    throw new ApiError(404, "Menu item not found.");
  }

  const body = req.body || {};

  if (body.categoryId !== undefined) {
    if (!mongoose.Types.ObjectId.isValid(body.categoryId)) {
      throw new ApiError(400, "Invalid categoryId.");
    }
    const categoryExists = await Category.exists({
      _id: body.categoryId,
      storeSlug,
    });
    if (!categoryExists) {
      throw new ApiError(404, "Referenced category not found for this store.");
    }
    item.categoryId = body.categoryId;
  }

  if (body.title !== undefined) {
    if (!String(body.title).trim()) {
      throw new ApiError(400, "Dish title cannot be empty.");
    }
    item.title = String(body.title).trim();
  }
  if (body.slug !== undefined && String(body.slug).trim()) {
    item.slug = await generateUniqueSlug(
      MenuItem,
      storeSlug,
      body.slug,
      item._id
    );
  }
  if (body.description !== undefined)
    item.description = String(body.description).trim();
  if (body.price !== undefined) {
    const numericPrice = Number(body.price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      throw new ApiError(400, "Price must be a non-negative number.");
    }
    item.price = numericPrice;
  }
  if (body.currency !== undefined) item.currency = String(body.currency).trim();
  if (body.imageUrl !== undefined) item.imageUrl = String(body.imageUrl).trim();
  if (body.servings !== undefined) item.servings = String(body.servings).trim();
  if (body.prepTime !== undefined) item.prepTime = String(body.prepTime).trim();
  if (body.spiceLevel !== undefined)
    item.spiceLevel = String(body.spiceLevel).trim();
  if (body.timeSlots !== undefined) {
    item.timeSlots = Array.isArray(body.timeSlots)
      ? body.timeSlots.map(normalizeMealSlot)
      : [];
  }
  if (body.whatsIncluded !== undefined) item.whatsIncluded = body.whatsIncluded;
  if (body.addons !== undefined) item.addons = body.addons;
  if (body.isAvailable !== undefined) item.isAvailable = Boolean(body.isAvailable);
  if (body.isFeatured !== undefined) item.isFeatured = Boolean(body.isFeatured);
  if (body.isSuggestion !== undefined)
    item.isSuggestion = Boolean(body.isSuggestion);
  if (body.isTodaysSpecial !== undefined)
    item.isTodaysSpecial = Boolean(body.isTodaysSpecial);
  if (body.sortOrder !== undefined) item.sortOrder = Number(body.sortOrder) || 0;

  await item.save();

  const populated = await MenuItem.findById(item._id)
    .populate("categoryId", "name slug")
    .lean();

  res.json({ item: populated });
});

/**
 * PATCH /api/menu/:id/availability
 */
export const toggleMenuAvailability = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const item = await MenuItem.findOne({ _id: req.params.id, storeSlug });

  if (!item) {
    throw new ApiError(404, "Menu item not found.");
  }

  item.isAvailable =
    typeof req.body?.isAvailable === "boolean"
      ? req.body.isAvailable
      : !item.isAvailable;

  await item.save();

  res.json({
    id: item._id,
    isAvailable: item.isAvailable,
    item,
  });
});

/**
 * DELETE /api/menu/:id
 */
export const deleteMenuItem = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const deleted = await MenuItem.findOneAndDelete({
    _id: req.params.id,
    storeSlug,
  });

  if (!deleted) {
    throw new ApiError(404, "Menu item not found.");
  }

  res.json({
    success: true,
    deletedId: deleted._id,
  });
});
