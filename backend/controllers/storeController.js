import StoreSettings from "../models/StoreSettings.js";
import {
  ApiError,
  asyncHandler,
  getAdminStoreSlug,
  getPublicStoreSlug,
} from "../utils/helpers.js";

/**
 * GET /api/store
 */
export const getStoreSettings = asyncHandler(async (req, res) => {
  const storeSlug = getPublicStoreSlug(req);
  const store = await StoreSettings.findOne({ storeSlug }).lean();

  if (!store) {
    throw new ApiError(404, `Store "${storeSlug}" not found.`);
  }

  res.json({
    store: {
      storeSlug: store.storeSlug,
      storeName: store.storeName,
      tagline: store.tagline,
      logoUrl: store.logoUrl,
      isOpen: store.isOpen,
      location: store.location,
      contact: store.contact,
      socials: store.socials,
      discountRules: store.discountRules,
      privacyPolicyHtml: store.privacyPolicyHtml,
      helpContent: store.helpContent,
      seoTitle:
        store.seoTitle ||
        "COCO N CURRY | Digital Menu & Online Ordering",
      seoDescription:
        store.seoDescription ||
        "Explore COCO N CURRY's fresh Indian, Arabic, Indo-Chinese & Continental menu. Order online for fast delivery.",
    },
  });
});

/**
 * PATCH /api/store/status
 */
export const updateStoreStatus = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const store = await StoreSettings.findOne({ storeSlug });

  if (!store) {
    throw new ApiError(404, `Store "${storeSlug}" not found.`);
  }

  const nextIsOpen =
    typeof req.body?.isOpen === "boolean" ? req.body.isOpen : !store.isOpen;

  store.isOpen = nextIsOpen;
  await store.save();

  res.json({
    storeSlug: store.storeSlug,
    storeName: store.storeName,
    isOpen: store.isOpen,
  });
});

/**
 * PUT /api/store/settings
 */
export const updateStoreSettings = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const store = await StoreSettings.findOne({ storeSlug });

  if (!store) {
    throw new ApiError(404, `Store "${storeSlug}" not found.`);
  }

  const allowedFields = [
    "storeName",
    "tagline",
    "logoUrl",
    "isOpen",
    "location",
    "contact",
    "socials",
    "discountRules",
    "privacyPolicyHtml",
    "helpContent",
    "seoTitle",
    "seoDescription",
  ];

  for (const field of allowedFields) {
    if (req.body?.[field] !== undefined) {
      store[field] = req.body[field];
    }
  }

  await store.save();

  res.json({ store });
});
