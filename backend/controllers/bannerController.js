import Banner from "../models/Banner.js";
import {
  ApiError,
  asyncHandler,
  getAdminStoreSlug,
  getPublicStoreSlug,
} from "../utils/helpers.js";

/**
 * GET /api/banners
 */
export const getBanners = asyncHandler(async (req, res) => {
  const storeSlug = getPublicStoreSlug(req);
  const filter = { storeSlug };

  if (req.query.placement) {
    filter.placement = String(req.query.placement).trim();
  }
  if (req.query.activeOnly === "true") {
    filter.isActive = true;
  }

  const banners = await Banner.find(filter)
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean();

  res.json({ banners });
});

/**
 * POST /api/banners
 */
export const createBanner = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const body = req.body || {};

  if (!body.placement) {
    throw new ApiError(400, "Banner placement is required.");
  }

  const banner = await Banner.create({
    storeSlug,
    title: body.title ? String(body.title).trim() : "",
    subtitle: body.subtitle ? String(body.subtitle).trim() : "",
    imageUrl: body.imageUrl ? String(body.imageUrl).trim() : "",
    placement: body.placement,
    ctaText: body.ctaText ? String(body.ctaText).trim() : "",
    ctaLink: body.ctaLink ? String(body.ctaLink).trim() : "",
    isActive: typeof body.isActive === "boolean" ? body.isActive : true,
    sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : 0,
  });

  res.status(201).json({ banner });
});

/**
 * PUT /api/banners/:id
 */
export const updateBanner = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const banner = await Banner.findOne({ _id: req.params.id, storeSlug });

  if (!banner) {
    throw new ApiError(404, "Banner not found.");
  }

  const allowed = [
    "title",
    "subtitle",
    "imageUrl",
    "placement",
    "ctaText",
    "ctaLink",
    "isActive",
    "sortOrder",
  ];

  for (const field of allowed) {
    if (req.body?.[field] !== undefined) {
      banner[field] = req.body[field];
    }
  }

  await banner.save();

  res.json({ banner });
});

/**
 * DELETE /api/banners/:id
 */
export const deleteBanner = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const deleted = await Banner.findOneAndDelete({
    _id: req.params.id,
    storeSlug,
  });

  if (!deleted) {
    throw new ApiError(404, "Banner not found.");
  }

  res.json({
    success: true,
    deletedId: deleted._id,
  });
});
