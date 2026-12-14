import Category from "../models/Category.js";
import Customer from "../models/Customer.js";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import { asyncHandler, getAdminStoreSlug } from "../utils/helpers.js";

function getRangeStartDate(range) {
  const now = new Date();
  if (range === "today") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  if (range === "7d") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  if (range === "30d") {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  return null; // "all"
}

/**
 * GET /api/analytics/overview?range=today|7d|30d|all
 */
export const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const range = ["today", "7d", "30d", "all"].includes(req.query.range)
    ? req.query.range
    : "30d";
  const startDate = getRangeStartDate(range);

  const dateFilter = startDate ? { createdAt: { $gte: startDate } } : {};
  const nonCancelledMatch = {
    storeSlug,
    status: { $ne: "cancelled" },
    ...dateFilter,
  };
  const allOrdersMatch = {
    storeSlug,
    ...dateFilter,
  };

  const [
    orderSummary,
    statusGroups,
    activeDishesCount,
    totalDishesCount,
    totalCategoriesCount,
    totalCustomersCount,
    repeatCustomersCount,
    recentOrders,
  ] = await Promise.all([
    Order.aggregate([
      { $match: nonCancelledMatch },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$finalTotal" },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: "$finalTotal" },
        },
      },
    ]),
    Order.aggregate([
      { $match: allOrdersMatch },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),
    MenuItem.countDocuments({ storeSlug, isAvailable: true }),
    MenuItem.countDocuments({ storeSlug }),
    Category.countDocuments({ storeSlug, isActive: true }),
    Customer.countDocuments({ storeSlug }),
    Customer.countDocuments({ storeSlug, orderCount: { $gte: 2 } }),
    Order.find(allOrdersMatch)
      .sort({ createdAt: -1 })
      .limit(5)
      .select("orderNumber customerName finalTotal status createdAt")
      .lean(),
  ]);

  const metrics = orderSummary[0] || {
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
  };

  const statusBreakdown = {
    pending: 0,
    accepted: 0,
    overdue: 0,
    completed: 0,
    cancelled: 0,
  };
  for (const row of statusGroups) {
    if (Object.prototype.hasOwnProperty.call(statusBreakdown, row._id)) {
      statusBreakdown[row._id] = row.count;
    }
  }

  const repeatCustomerRate =
    totalCustomersCount > 0
      ? Math.round((repeatCustomersCount / totalCustomersCount) * 100)
      : 0;

  res.json({
    range,
    totalRevenue: Math.round((metrics.totalRevenue || 0) * 100) / 100,
    totalOrders: metrics.totalOrders || 0,
    avgOrderValue: Math.round((metrics.avgOrderValue || 0) * 100) / 100,
    activeDishesCount,
    totalDishesCount,
    totalCategoriesCount,
    totalCustomersCount,
    repeatCustomersCount,
    repeatCustomerRate,
    pendingOrdersCount: statusBreakdown.pending + statusBreakdown.overdue,
    statusBreakdown,
    recentActivity: recentOrders,
  });
});

/**
 * GET /api/analytics/charts?range=today|7d|30d|all
 */
export const getAnalyticsCharts = asyncHandler(async (req, res) => {
  const storeSlug = getAdminStoreSlug(req);
  const range = ["today", "7d", "30d", "all"].includes(req.query.range)
    ? req.query.range
    : "30d";
  const startDate = getRangeStartDate(range);

  const baseMatch = {
    storeSlug,
    status: { $ne: "cancelled" },
    ...(startDate ? { createdAt: { $gte: startDate } } : {}),
  };

  const dateFormat = range === "today" ? "%H:00" : "%Y-%m-%d";

  const [dailySeries, topDishes, categoryPerformance] = await Promise.all([
    Order.aggregate([
      { $match: baseMatch },
      {
        $group: {
          _id: {
            $dateToString: { format: dateFormat, date: "$createdAt" },
          },
          revenue: { $sum: "$finalTotal" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: "$_id",
          revenue: { $round: ["$revenue", 2] },
          orders: 1,
        },
      },
    ]),
    Order.aggregate([
      { $match: baseMatch },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.menuItemId",
          title: { $first: "$items.title" },
          orders: { $sum: "$items.quantity" },
          revenue: { $sum: "$items.itemTotal" },
        },
      },
      { $sort: { orders: -1, revenue: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "menuitems",
          localField: "_id",
          foreignField: "_id",
          as: "dish",
        },
      },
      { $unwind: { path: "$dish", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          menuItemId: "$_id",
          title: { $ifNull: ["$dish.title", "$title"] },
          imageUrl: { $ifNull: ["$dish.imageUrl", ""] },
          orders: 1,
          revenue: { $round: ["$revenue", 2] },
        },
      },
    ]),
    Order.aggregate([
      { $match: baseMatch },
      { $unwind: "$items" },
      {
        $lookup: {
          from: "menuitems",
          localField: "items.menuItemId",
          foreignField: "_id",
          as: "dish",
        },
      },
      { $unwind: { path: "$dish", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "categories",
          localField: "dish.categoryId",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: "$category._id",
          name: { $first: { $ifNull: ["$category.name", "Uncategorized"] } },
          orders: { $sum: "$items.quantity" },
          revenue: { $sum: "$items.itemTotal" },
        },
      },
      { $sort: { revenue: -1, orders: -1 } },
      {
        $project: {
          _id: 0,
          categoryId: "$_id",
          name: 1,
          orders: 1,
          revenue: { $round: ["$revenue", 2] },
        },
      },
    ]),
  ]);

  res.json({
    range,
    granularity: range === "today" ? "hourly" : "daily",
    dailySeries,
    topDishes,
    categoryPerformance,
  });
});
