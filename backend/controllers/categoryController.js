import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import {
  ApiError,
  asyncHandler,
  generateUniqueSlug,
  getAdminStoreSlug,
  getPublicStoreSlug,
} from "../utils/helpers.js";

/**
 * GET /api/categories
 */
export const getCategories = asyncHandler(async (req, res) => {
  const storeSlug = getPublicStoreSlug(req);
  const filter = { storeSlug };
  if (req.query.activeOnly === "true") {
    filter.isActive = true;
  }

  const [categories, dishCounts] = await Promise.all([
    Category.find(filter).sort({ sortOrder: 1, createdAt: 1 }).lean(),
    MenuItem.aggregate([
      { $match: { storeSlug } },
      {
        $group: {
          _id: "$categoryId",
          dishCount: { $sum: 1 },
          availableDishCount: {
            $sum: { $cond: [{ $eq: ["$isAvailable", true] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const countMap = new Map(
    dishCounts.map((entry) => [
      String(entry._id),
      {
        dishCount: entry.dishCount,
        availableDishCount: entry.availableDishCount,
      },
    ])
  );

  const enriched = categories.map((cat) => {
    const counts = countMap.get(String(cat._id)) || {
      dishCount: 0,
      availableDishCount: 0,
    };
    return {
      ...cat,
      dishCount: counts.dishCount,
      availableDishCount: counts.availableDishCount,
    };
  });

  res.json({ categories: enriched });
});

/**
 * POST /api/categories
 */
export const createCategory = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const { name, slug, description, imageUrl, sortOrder, isActive } = req.body || {};

  if (!name || !String(name).trim()) {
    throw new ApiError(400, "Category name is required.");
  }

  const resolvedSlug = await generateUniqueSlug(
    Category,
    storeSlug,
    slug || name
  );

  const category = await Category.create({
    storeSlug,
    slug: resolvedSlug,
    name: String(name).trim(),
    description: description !== undefined ? String(description).trim() : "",
    imageUrl: imageUrl !== undefined ? String(imageUrl).trim() : "",
    sortOrder: typeof sortOrder === "number" ? sortOrder : 0,
    isActive: typeof isActive === "boolean" ? isActive : true,
  });

  res.status(201).json({ category });
});

/**
 * PUT /api/categories/:id
 */
export const updateCategory = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const category = await Category.findOne({ _id: req.params.id, storeSlug });

  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  const { name, slug, description, imageUrl, sortOrder, isActive } = req.body || {};

  if (name !== undefined) {
    if (!String(name).trim()) {
      throw new ApiError(400, "Category name cannot be empty.");
    }
    category.name = String(name).trim();
  }
  if (slug !== undefined && String(slug).trim()) {
    category.slug = await generateUniqueSlug(
      Category,
      storeSlug,
      slug,
      category._id
    );
  }
  if (description !== undefined) category.description = String(description).trim();
  if (imageUrl !== undefined) category.imageUrl = String(imageUrl).trim();
  if (sortOrder !== undefined) category.sortOrder = Number(sortOrder) || 0;
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  await category.save();

  res.json({ category });
});

/**
 * DELETE /api/categories/:id
 */
export const deleteCategory = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const category = await Category.findOne({ _id: req.params.id, storeSlug });

  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  const dishCount = await MenuItem.countDocuments({
    storeSlug,
    categoryId: category._id,
  });

  const { reassignTo, force } = req.query;

  if (dishCount > 0 && reassignTo) {
    const targetId = String(reassignTo).trim();
    if (targetId === String(category._id)) {
      throw new ApiError(
        400,
        "Cannot reassign dishes to the same category being deleted."
      );
    }
    const targetCategory = await Category.findOne({
      _id: targetId,
      storeSlug,
    });
    if (!targetCategory) {
      throw new ApiError(404, "Target category for reassignment not found.");
    }

    await MenuItem.updateMany(
      { storeSlug, categoryId: category._id },
      { $set: { categoryId: targetCategory._id } }
    );

    await category.deleteOne();

    return res.json({
      success: true,
      deletedId: category._id,
      reassignedCount: dishCount,
      reassignedTo: targetCategory._id,
    });
  }

  if (dishCount > 0 && force !== "true") {
    throw new ApiError(
      409,
      `Cannot delete category "${category.name}" while ${dishCount} dish(es) reference it. Reassign dishes first or pass ?force=true.`,
      { dishCount }
    );
  }

  await category.deleteOne();

  res.json({
    success: true,
    deletedId: category._id,
    referencedDishCount: dishCount,
  });
});
