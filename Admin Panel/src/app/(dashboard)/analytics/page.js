"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { Loader2, Search } from "lucide-react";
import CustomSelect from "@/components/ui/CustomSelect";
import {
  adminAssetPath,
  apiFetch,
  DISH_PLACEHOLDER_DATA_URI,
  resolveImageUrl,
} from "@/lib/api";

const FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "revenue", label: "Revenue" },
  { id: "orders", label: "Orders" },
  { id: "dishes", label: "Dishes" },
];

const RANGE_OPTIONS = [
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 Days" },
  { id: "30d", label: "Last 30 Days" },
  { id: "all", label: "All Time" },
];

function buildSmoothPath(points) {
  if (!points.length) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function formatAxisLabel(dateStr, granularity) {
  if (!dateStr) return "";
  if (granularity === "hourly") return dateStr;
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [selectedRange, setSelectedRange] = useState("30d");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [overview, setOverview] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    activeDishesCount: 0,
    totalCategoriesCount: 0,
    repeatCustomerRate: 0,
    repeatCustomersCount: 0,
    totalCustomersCount: 0,
    statusBreakdown: {
      pending: 0,
      accepted: 0,
      overdue: 0,
      completed: 0,
      cancelled: 0,
    },
  });
  const [charts, setCharts] = useState({
    granularity: "daily",
    dailySeries: [],
    topDishes: [],
    categoryPerformance: [],
  });

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [ov, ch] = await Promise.all([
        apiFetch(`/analytics/overview?range=${selectedRange}`),
        apiFetch(`/analytics/charts?range=${selectedRange}`),
      ]);
      setOverview({
        totalRevenue: Number(ov.totalRevenue || 0),
        totalOrders: Number(ov.totalOrders || 0),
        avgOrderValue: Number(ov.avgOrderValue || 0),
        activeDishesCount: Number(ov.activeDishesCount || 0),
        totalCategoriesCount: Number(ov.totalCategoriesCount || 0),
        repeatCustomerRate: Number(ov.repeatCustomerRate || 0),
        repeatCustomersCount: Number(ov.repeatCustomersCount || 0),
        totalCustomersCount: Number(ov.totalCustomersCount || 0),
        statusBreakdown: ov.statusBreakdown || {
          pending: 0,
          accepted: 0,
          overdue: 0,
          completed: 0,
          cancelled: 0,
        },
      });
      setCharts({
        granularity: ch.granularity || "daily",
        dailySeries: Array.isArray(ch.dailySeries) ? ch.dailySeries : [],
        topDishes: Array.isArray(ch.topDishes) ? ch.topDishes : [],
        categoryPerformance: Array.isArray(ch.categoryPerformance)
          ? ch.categoryPerformance
          : [],
      });
      setActiveIdx(null);
    } catch (err) {
      setError(err.message || "Failed to load analytics.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedRange]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const seriesPoints = useMemo(() => {
    const raw = charts.dailySeries;
    if (!raw.length) return [];
    const maxRev = Math.max(...raw.map((d) => Number(d.revenue || 0)), 1);
    const maxOrders = Math.max(...raw.map((d) => Number(d.orders || 0)), 1);
    const startX = 34;
    const endX = 322;
    const step = raw.length > 1 ? (endX - startX) / (raw.length - 1) : 0;

    return raw.map((d, i) => {
      const x = raw.length === 1 ? 178 : startX + i * step;
      const revY = 104 - (Number(d.revenue || 0) / maxRev) * 76;
      const ordY = 104 - (Number(d.orders || 0) / maxOrders) * 76;
      return {
        date: formatAxisLabel(d.date, charts.granularity),
        revenue: Number(d.revenue || 0),
        orders: Number(d.orders || 0),
        x,
        revY,
        ordY,
      };
    });
  }, [charts.dailySeries, charts.granularity]);

  const selectedPointIdx =
    activeIdx !== null && seriesPoints[activeIdx]
      ? activeIdx
      : seriesPoints.length > 0
        ? seriesPoints.length - 1
        : 0;
  const activePoint = seriesPoints[selectedPointIdx];

  const revenueLinePath = buildSmoothPath(
    seriesPoints.map((p) => ({ x: p.x, y: p.revY }))
  );
  const revenueAreaPath =
    seriesPoints.length > 0
      ? `${revenueLinePath} L ${seriesPoints[seriesPoints.length - 1].x} 130 L ${seriesPoints[0].x} 130 Z`
      : "";

  const ordersLinePath = buildSmoothPath(
    seriesPoints.map((p) => ({ x: p.x, y: p.ordY }))
  );
  const ordersAreaPath =
    seriesPoints.length > 0
      ? `${ordersLinePath} L ${seriesPoints[seriesPoints.length - 1].x} 130 L ${seriesPoints[0].x} 130 Z`
      : "";

  const statusRows = useMemo(() => {
    const sb = overview.statusBreakdown || {};
    const rows = [
      { label: "Completed", count: Number(sb.completed || 0), color: "#16A34A" },
      { label: "Accepted", count: Number(sb.accepted || 0), color: "#0088FF" },
      {
        label: "Pending",
        count: Number(sb.pending || 0) + Number(sb.overdue || 0),
        color: "#D97706",
      },
      { label: "Cancelled", count: Number(sb.cancelled || 0), color: "#DC2626" },
    ];
    const total = rows.reduce((s, r) => s + r.count, 0) || 1;
    return rows.map((r) => ({
      ...r,
      pct: Math.round((r.count / total) * 100),
    }));
  }, [overview.statusBreakdown]);

  const q = searchQuery.trim().toLowerCase();
  const filteredDishes = charts.topDishes.filter(
    (d) => !q || String(d.title || "").toLowerCase().includes(q)
  );
  const filteredCategories = charts.categoryPerformance.filter(
    (c) => !q || String(c.name || "").toLowerCase().includes(q)
  );

  const showRevenue = activeTab === "all" || activeTab === "revenue";
  const showOrders = activeTab === "all" || activeTab === "orders";
  const showDishes = activeTab === "all" || activeTab === "dishes";
  const showCategories =
    activeTab === "all" || activeTab === "orders" || activeTab === "dishes";

  return (
    <main className="min-h-screen md:min-h-0 bg-[#F4F6F3] pb-28 md:pb-12">
      <div className="w-full max-w-[1223px] mx-auto px-4 md:px-0 pt-3 md:pt-1 space-y-5">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <Link
              href="/"
              aria-label="Back to Dashboard"
              className="w-[46px] h-[46px] rounded-full bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] backdrop-blur-sm flex items-center justify-center shrink-0"
            >
              <img
                src={adminAssetPath("/icons/buttons/back.svg")}
                alt="Back"
                className="w-[17px] h-[17px] object-contain"
              />
            </Link>
            <h1 className="text-[22px] font-medium text-black">Analytics</h1>
          </div>

          <CustomSelect
            value={selectedRange}
            onChange={(val) => setSelectedRange(val)}
            align="right"
            ariaLabel="Select analytics date range"
            triggerClassName="bg-[#767680]/12 hover:bg-[#767680]/20 rounded-full px-3.5 py-2 text-[14.5px] font-medium text-black flex items-center gap-1.5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0088FF]/25 transition-colors"
            options={RANGE_OPTIONS.map((opt) => ({
              value: opt.id,
              label: opt.label,
            }))}
          />
        </header>

        {/* Primary KPI Row */}
        <div className="grid grid-cols-3 gap-2.5 md:gap-4">
          <div className="h-[90px] rounded-[20px] p-3 flex flex-col justify-center items-center bg-[linear-gradient(180deg,rgba(139,224,113,0.6)_0.96%,rgba(148,212,129,0.6)_100%)] bg-white">
            <div className="flex items-baseline gap-1">
              <span className="text-[22px] md:text-[30px] font-medium text-black leading-none">
                {overview.totalRevenue.toLocaleString()}
              </span>
              <span className="text-[12px] md:text-[14px] font-medium text-black">
                AED
              </span>
            </div>
            <span className="text-[12px] font-medium text-black mt-2 whitespace-nowrap">
              Total Revenue
            </span>
          </div>

          <div className="h-[90px] rounded-[20px] p-3 flex flex-col justify-center items-center bg-[linear-gradient(180deg,#F7EB90_0%,#E3D255_100%)]">
            <span className="text-[24px] md:text-[30px] font-medium text-black leading-none">
              {overview.totalOrders}
            </span>
            <span className="text-[12px] font-medium text-black mt-2 whitespace-nowrap">
              Total Orders
            </span>
          </div>

          <div className="h-[90px] rounded-[20px] p-3 flex flex-col justify-center items-center bg-[linear-gradient(180deg,#EFEBEB_0%,#CFC9C9_100%)]">
            <div className="flex items-baseline gap-1">
              <span className="text-[24px] md:text-[30px] font-medium text-black leading-none">
                {Math.round(overview.avgOrderValue)}
              </span>
              <span className="text-[12px] md:text-[14px] font-medium text-black">
                AED
              </span>
            </div>
            <span className="text-[12px] font-medium text-black mt-2 whitespace-nowrap">
              Avg Order Value
            </span>
          </div>
        </div>

        {/* Secondary Live Metrics Strip */}
        <div className="grid grid-cols-3 gap-2.5 md:gap-4">
          <div className="rounded-[18px] p-3.5 bg-white border border-black/5">
            <span className="text-[11.5px] font-medium text-[#606060]">
              Active Menu Items
            </span>
            <p className="text-[22px] font-semibold text-[#021B17] mt-1 leading-none">
              {overview.activeDishesCount}
            </p>
          </div>

          <div className="rounded-[18px] p-3.5 bg-white border border-black/5">
            <span className="text-[11.5px] font-medium text-[#606060]">
              Repeat Customers
            </span>
            <p className="text-[22px] font-semibold text-[#0088FF] mt-1 leading-none">
              {overview.repeatCustomerRate}%
            </p>
          </div>

          <div className="rounded-[18px] p-3.5 bg-white border border-black/5">
            <span className="text-[11.5px] font-medium text-[#606060]">
              Active Categories
            </span>
            <p className="text-[22px] font-semibold text-[#32433B] mt-1 leading-none">
              {overview.totalCategoriesCount}
            </p>
          </div>
        </div>

        {/* Search & Filter Tabs */}
        <div className="space-y-3">
          <div className="w-full h-[48px] rounded-full px-4 bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] flex items-center gap-2.5">
            <Search className="w-4 h-4 text-black/60 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search top dishes or categories..."
              className="w-full bg-transparent outline-none text-[15px] text-black placeholder:text-black/60"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`text-[14px] font-semibold h-[40px] rounded-[84px] cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? "bg-[#0088FF] text-white px-5"
                      : "bg-[#E6E6E6] text-[#3E4C45] px-4"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-[14px] bg-red-50 border border-red-200 text-red-700 text-[13.5px]">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="py-16 bg-white rounded-[22px] flex flex-col items-center justify-center gap-2 text-[#606060]">
            <Loader2 className="w-6 h-6 text-[#0088FF] animate-spin" />
            <span className="text-[13.5px]">Loading live analytics...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Revenue Trend Chart */}
            {showRevenue && (
              <section className="bg-white rounded-[20px] p-4 border border-black/5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[17px] font-semibold text-black">
                    Revenue Trend ({charts.granularity === "hourly" ? "Hourly" : "Daily"})
                  </h2>
                  {activePoint && (
                    <span className="text-[13px] font-semibold text-[#16A34A]">
                      {activePoint.date}: {activePoint.revenue} AED
                    </span>
                  )}
                </div>

                {seriesPoints.length === 0 ? (
                  <p className="py-12 text-center text-[13px] text-[#606060]">
                    No revenue recorded in this time range yet.
                  </p>
                ) : (
                  <svg viewBox="0 0 356 150" className="w-full h-[180px]">
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34C759" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#34C759" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <path d={revenueAreaPath} fill="url(#revGrad)" />
                    <path
                      d={revenueLinePath}
                      fill="none"
                      stroke="#28B446"
                      strokeWidth="2.5"
                    />
                    {seriesPoints.map((pt, i) => (
                      <g
                        key={`rev-pt-${i}`}
                        onClick={() => setActiveIdx(i)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.revY}
                          r={selectedPointIdx === i ? 5 : 3.5}
                          fill={selectedPointIdx === i ? "#021B17" : "#28B446"}
                        />
                        <text
                          x={pt.x}
                          y={144}
                          textAnchor="middle"
                          fontSize="8.5"
                          fill="#606060"
                        >
                          {pt.date}
                        </text>
                      </g>
                    ))}
                  </svg>
                )}
              </section>
            )}

            {/* Orders Volume Chart */}
            {showOrders && (
              <section className="bg-white rounded-[20px] p-4 border border-black/5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[17px] font-semibold text-black">
                    Orders Volume ({charts.granularity === "hourly" ? "Hourly" : "Daily"})
                  </h2>
                  {activePoint && (
                    <span className="text-[13px] font-semibold text-[#CA8A04]">
                      {activePoint.date}: {activePoint.orders} orders
                    </span>
                  )}
                </div>

                {seriesPoints.length === 0 ? (
                  <p className="py-12 text-center text-[13px] text-[#606060]">
                    No orders recorded in this time range yet.
                  </p>
                ) : (
                  <svg viewBox="0 0 356 150" className="w-full h-[180px]">
                    <defs>
                      <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EAB308" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#EAB308" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <path d={ordersAreaPath} fill="url(#ordGrad)" />
                    <path
                      d={ordersLinePath}
                      fill="none"
                      stroke="#CA8A04"
                      strokeWidth="2.5"
                    />
                    {seriesPoints.map((pt, i) => (
                      <g
                        key={`ord-pt-${i}`}
                        onClick={() => setActiveIdx(i)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.ordY}
                          r={selectedPointIdx === i ? 5 : 3.5}
                          fill={selectedPointIdx === i ? "#021B17" : "#CA8A04"}
                        />
                        <text
                          x={pt.x}
                          y={144}
                          textAnchor="middle"
                          fontSize="8.5"
                          fill="#606060"
                        >
                          {pt.date}
                        </text>
                      </g>
                    ))}
                  </svg>
                )}
              </section>
            )}

            {/* Order Status Breakdown */}
            {showOrders && (
              <section className="bg-white rounded-[20px] p-4 border border-black/5 space-y-3 lg:col-span-2">
                <h2 className="text-[17px] font-semibold text-black">
                  Order Status Breakdown
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {statusRows.map((row) => (
                    <div
                      key={row.label}
                      className="rounded-[16px] p-3.5 bg-[#F8FAF8] border border-black/5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-semibold text-[#021B17]">
                          {row.label}
                        </span>
                        <span className="font-bold" style={{ color: row.color }}>
                          {row.count}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-black/5 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${row.pct}%`,
                            backgroundColor: row.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Top Selling Dishes */}
            {showDishes && (
              <section className="bg-white rounded-[20px] p-4 border border-black/5 space-y-3">
                <h2 className="text-[17px] font-semibold text-black">
                  Top Selling Dishes
                </h2>
                {filteredDishes.length === 0 ? (
                  <p className="py-8 text-center text-[13px] text-[#606060]">
                    No dish performance data recorded for this range.
                  </p>
                ) : (
                  <div className="divide-y divide-black/5">
                    {filteredDishes.map((dish, idx) => (
                      <div
                        key={`top-dish-${idx}`}
                        className="py-2.5 flex items-center gap-3"
                      >
                        <div className="w-12 h-12 rounded-[12px] overflow-hidden bg-[#F4F6F3] shrink-0">
                          <img
                            src={resolveImageUrl(dish.imageUrl)}
                            alt={dish.title}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DISH_PLACEHOLDER_DATA_URI;
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[14.5px] font-semibold text-[#021B17] truncate">
                            {dish.title}
                          </p>
                          <p className="text-[12px] text-[#606060]">
                            {dish.orders} units sold
                          </p>
                        </div>
                        <span className="text-[14.5px] font-bold text-[#016766] shrink-0">
                          {dish.revenue} AED
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Category Revenue Breakdown */}
            {showCategories && (
              <section className="bg-white rounded-[20px] p-4 border border-black/5 space-y-3">
                <h2 className="text-[17px] font-semibold text-black">
                  Category Revenue Breakdown
                </h2>
                {filteredCategories.length === 0 ? (
                  <p className="py-8 text-center text-[13px] text-[#606060]">
                    No category revenue data recorded for this range.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {filteredCategories.map((cat, idx) => {
                      const maxRev = Math.max(
                        ...filteredCategories.map((c) => Number(c.revenue || 0)),
                        1
                      );
                      const pct = Math.round(
                        (Number(cat.revenue || 0) / maxRev) * 100
                      );
                      return (
                        <div key={`cat-perf-${idx}`} className="space-y-1">
                          <div className="flex justify-between text-[13.5px]">
                            <span className="font-semibold text-[#021B17]">
                              {cat.name}
                            </span>
                            <span className="text-[#606060]">
                              {cat.orders} units · {cat.revenue} AED
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#F4F6F3] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#32433B]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
