import MealSlot from "../models/MealSlot.js";
import MenuItem from "../models/MenuItem.js";
import {
  ApiError,
  asyncHandler,
  getAdminStoreSlug,
  getPublicStoreSlug,
} from "../utils/helpers.js";

const SLOT_ORDER = {
  breakfast: 1,
  lunch: 2,
  snacks: 3,
  dinner: 4,
};

/**
 * GET /api/meal-slots
 */
export const getMealSlots = asyncHandler(async (req, res) => {
  const storeSlug = getPublicStoreSlug(req);

  const [slots, slotCounts] = await Promise.all([
    MealSlot.find({ storeSlug }).lean(),
    MenuItem.aggregate([
      { $match: { storeSlug } },
      { $unwind: "$timeSlots" },
      {
        $group: {
          _id: { $toLower: "$timeSlots" },
          itemCount: { $sum: 1 },
          availableItemCount: {
            $sum: { $cond: [{ $eq: ["$isAvailable", true] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const countMap = new Map(
    slotCounts.map((entry) => [
      entry._id,
      {
        itemCount: entry.itemCount,
        availableItemCount: entry.availableItemCount,
      },
    ])
  );

  const enriched = slots
    .sort((a, b) => (SLOT_ORDER[a.slug] || 99) - (SLOT_ORDER[b.slug] || 99))
    .map((slot) => {
      const counts = countMap.get(slot.slug) || {
        itemCount: 0,
        availableItemCount: 0,
      };
      return {
        ...slot,
        itemCount: counts.itemCount,
        availableItemCount: counts.availableItemCount,
      };
    });

  res.json({ mealSlots: enriched });
});

/**
 * PUT /api/meal-slots/:id
 */
export const updateMealSlot = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const slot = await MealSlot.findOne({ _id: req.params.id, storeSlug });

  if (!slot) {
    throw new ApiError(404, "Meal slot not found.");
  }

  const {
    title,
    startTime,
    endTime,
    timingLabel,
    imageUrl,
    specialHeading,
    isActive,
  } = req.body || {};

  if (title !== undefined) slot.title = String(title).trim();
  if (startTime !== undefined) slot.startTime = String(startTime).trim();
  if (endTime !== undefined) slot.endTime = String(endTime).trim();
  if (timingLabel !== undefined) {
    const cleanLabel = String(timingLabel).trim();
    slot.timingLabel = cleanLabel;
    if (startTime === undefined && endTime === undefined && cleanLabel.includes("-")) {
      const parts = cleanLabel.split("-").map((s) => s.trim());
      if (parts[0]) slot.startTime = parts[0];
      if (parts[1]) slot.endTime = parts[1];
    }
  }
  if (imageUrl !== undefined) slot.imageUrl = String(imageUrl).trim();
  if (specialHeading !== undefined)
    slot.specialHeading = String(specialHeading).trim();
  if (isActive !== undefined) slot.isActive = Boolean(isActive);

  await slot.save();

  res.json({ mealSlot: slot });
});
