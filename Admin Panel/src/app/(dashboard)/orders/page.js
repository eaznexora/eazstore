"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { Loader2, RefreshCw, ShoppingBag } from "lucide-react";
import CustomSelect from "@/components/ui/CustomSelect";
import OrderCard from "@/components/ui/OrderCard";
import UnavailableItemsModal from "@/components/modals/UnavailableItemsModal";
import PosReceiptModal from "@/components/modals/PosReceiptModal";
import { adminAssetPath, apiFetch } from "@/lib/api";

const RANGE_OPTIONS = [
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 Days" },
  { id: "30d", label: "Last 30 Days" },
  { id: "all", label: "All Time" },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({
    all: 0,
    pending: 0,
    accepted: 0,
    overdue: 0,
    completed: 0,
    cancelled: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [unavailableOrder, setUnavailableOrder] = useState(null);
  const [billOrder, setBillOrder] = useState(null);

  const [selectedRange, setSelectedRange] = useState("30d");
  const [overview, setOverview] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
  });

  const fetchOrders = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setIsLoading((prev) => prev);
    }
    try {
      const data = await apiFetch("/orders");
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      if (data.counts) {
        setCounts({
          all: data.counts.all || 0,
          pending: data.counts.pending || 0,
          accepted: data.counts.accepted || 0,
          overdue: data.counts.overdue || 0,
          completed: data.counts.completed || 0,
          cancelled: data.counts.cancelled || 0,
        });
      }
      setError("");
    } catch (err) {
      if (!silent) {
        setError(err.message || "Failed to load orders.");
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const fetchOverview = useCallback(async () => {
    try {
      const data = await apiFetch(`/analytics/overview?range=${selectedRange}`);
      setOverview({
        totalOrders: Number(data.totalOrders || 0),
        totalRevenue: Number(data.totalRevenue || 0),
        avgOrderValue: Number(data.avgOrderValue || 0),
      });
    } catch {
      // Keep previous overview stats on transient poll failure
    }
  }, [selectedRange]);

  useEffect(() => {
    fetchOrders();
    fetchOverview();
    const intervalId = setInterval(() => {
      fetchOrders({ silent: true });
      fetchOverview();
    }, 10000);
    return () => clearInterval(intervalId);
  }, [fetchOrders, fetchOverview]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    fetchOrders({ silent: true });
    fetchOverview();
  };

  const handleStatusUpdate = async (order, status) => {
    setUpdatingOrderId(order._id);
    try {
      await apiFetch(`/orders/${order._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await Promise.all([fetchOrders({ silent: true }), fetchOverview()]);
    } catch (err) {
      setError(err.message || "Unable to update order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleOrderDeleted = async (deletedId) => {
    setOrders((prev) => prev.filter((o) => o._id !== deletedId));
    await Promise.all([fetchOrders({ silent: true }), fetchOverview()]);
  };

  const filterTabs = useMemo(
    () => [
      { id: "all", label: `All (${counts.all})` },
      {
        id: "pending",
        label: `Pending (${(counts.pending || 0) + (counts.overdue || 0)})`,
      },
      { id: "accepted", label: `Accepted (${counts.accepted})` },
      { id: "completed", label: `Completed (${counts.completed})` },
      { id: "cancelled", label: `Cancelled (${counts.cancelled})` },
    ],
    [counts]
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesTab =
        activeTab === "all" ||
        (activeTab === "pending" &&
          (order.status === "pending" || order.status === "overdue")) ||
        order.status === activeTab;

      if (!matchesTab) return false;
      if (!q) return true;

      const orderNumStr = String(order.orderNumber || "").toLowerCase();
      const customerNameStr = String(order.customerName || "").toLowerCase();
      const customerPhoneStr = String(order.customerPhone || "").toLowerCase();
      const itemsMatch = (order.items || []).some((it) =>
        String(it.title || "")
          .toLowerCase()
          .includes(q)
      );

      return (
        orderNumStr.includes(q) ||
        customerNameStr.includes(q) ||
        customerPhoneStr.includes(q) ||
        itemsMatch
      );
    });
  }, [orders, activeTab, searchQuery]);

  const urgentOrders = useMemo(
    () =>
      filteredOrders.filter(
        (o) => o.status === "pending" || o.status === "overdue"
      ),
    [filteredOrders]
  );

  const recentOrders = useMemo(
    () =>
      filteredOrders.filter(
        (o) => o.status !== "pending" && o.status !== "overdue"
      ),
    [filteredOrders]
  );

  const renderRangeSelector = () => (
    <CustomSelect
      value={selectedRange}
      onChange={(val) => setSelectedRange(val)}
      align="right"
      ariaLabel="Select date range"
      triggerClassName="bg-[#767680]/12 hover:bg-[#767680]/20 rounded-full px-3.5 py-1.5 text-[15px] text-black flex items-center gap-1.5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0088FF]/25 transition-colors"
      options={RANGE_OPTIONS.map((opt) => ({
        value: opt.id,
        label: opt.label,
      }))}
    />
  );

  const renderKpiCards = (isMobile = false) => (
    <div className={isMobile ? "px-4 grid grid-cols-3 gap-[7px]" : "grid grid-cols-3 gap-4"}>
      {/* Total Orders */}
      <div
        className={`h-[90px] rounded-[20px] ${
          isMobile ? "p-2.5" : "p-3"
        } flex flex-col justify-center items-center bg-[linear-gradient(180deg,rgba(139,224,113,0.6)_0.96%,rgba(148,212,129,0.6)_100%)] bg-white`}
      >
        <span className="text-[30px] font-medium text-black leading-none">
          {overview.totalOrders}
        </span>
        <span className="text-[12px] font-medium text-black mt-2 whitespace-nowrap">
          Total Orders
        </span>
      </div>

      {/* Completed */}
      <div
        className={`h-[90px] rounded-[20px] ${
          isMobile ? "p-2.5" : "p-3"
        } flex flex-col justify-center items-center bg-[linear-gradient(180deg,#F7EB90_0%,#E3D255_100%)]`}
      >
        <span className="text-[30px] font-medium text-black leading-none">
          {counts.completed}
        </span>
        <span className="text-[12px] font-medium text-black mt-2 whitespace-nowrap">
          Completed
        </span>
      </div>

      {/* Average Order Value */}
      <div
        className={`h-[90px] rounded-[20px] ${
          isMobile ? "p-2.5" : "p-3"
        } flex flex-col justify-center items-center bg-[linear-gradient(180deg,#EFEBEB_0%,#CFC9C9_100%)]`}
      >
        <div className="flex items-baseline gap-1">
          <span className="text-[30px] font-medium text-black leading-none">
            {Math.round(overview.avgOrderValue)}
          </span>
          <span className="text-[14px] font-medium text-black leading-none">
            AED
          </span>
        </div>
        <span className="text-[12px] font-medium text-black text-center mt-2 leading-tight whitespace-nowrap">
          Avg Order Value
        </span>
      </div>
    </div>
  );

  const renderEmptyState = () => (
    <div className="w-full py-12 px-4 bg-white rounded-[20px] flex flex-col items-center justify-center text-center gap-2">
      <div className="w-11 h-11 rounded-full bg-[#F4F6F3] flex items-center justify-center">
        <ShoppingBag className="w-5 h-5 text-[#606060]" />
      </div>
      <p className="text-[15px] font-medium text-[#021B17]">
        {searchQuery.trim()
          ? "No orders match your search"
          : "No orders in this category"}
      </p>
      <p className="text-[12.5px] text-[#606060] max-w-[260px]">
        {searchQuery.trim()
          ? "Try searching by order number, customer name, phone, or dish title."
          : "New orders from the storefront will appear here automatically."}
      </p>
    </div>
  );

  return (
    <main className="min-h-screen md:min-h-0 bg-[#F4F6F3] pb-28 md:pb-10">
      {/* ==================== TABLET & DESKTOP LAYOUT ==================== */}
      <div className="hidden md:block w-full max-w-[1223px] mx-auto pt-1">
        {/* 1. Header Bar */}
        <header className="flex items-center pb-4">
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
            <h1 className="text-[22px] font-medium text-black">Orders</h1>
          </div>

          <button
            type="button"
            onClick={handleManualRefresh}
            aria-label="Refresh orders"
            className="ml-auto w-[46px] h-[46px] rounded-full bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] backdrop-blur-sm flex items-center justify-center cursor-pointer shrink-0 hover:bg-white/90 transition-colors"
          >
            <RefreshCw
              className={`w-[18px] h-[18px] text-[#394B43] ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
          </button>
        </header>

        {/* 2. Overview & Date Filter Row */}
        <section className="mt-1">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[18px] font-medium text-black">Overview</h2>
            {renderRangeSelector()}
          </div>

          {renderKpiCards(false)}
        </section>

        {/* 3. Search Bar & Filter Pills */}
        <div className="pt-4">
          <div className="w-full h-[50px] rounded-full px-4 bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] backdrop-blur-sm flex items-center gap-2">
            <img
              src={adminAssetPath("/icons/search.svg")}
              alt="Search"
              className="w-[18px] h-[18px] object-contain shrink-0 opacity-75"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Order ID, Customer, Phone, or Dishes"
              className="w-full bg-transparent outline-none text-[16px] text-black placeholder:text-black/70"
            />
          </div>

          <div className="flex items-center justify-start gap-2 my-3 flex-wrap">
            {filterTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={`desktop-${tab.id}`}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`text-[15px] font-semibold h-[43px] rounded-[84px] cursor-pointer whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-[#0088FF] text-white px-5"
                      : "bg-[#E6E6E6] text-[#3E4C45] px-4 hover:bg-[#dcdcdc]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-[14px] bg-red-50 border border-red-200 text-red-700 text-[13.5px]">
            {error}
          </div>
        )}

        {/* 4. Order Sections & Order Cards Grid */}
        {isLoading ? (
          <div className="w-full py-16 bg-white/70 rounded-[20px] flex flex-col items-center justify-center gap-2 text-[#606060]">
            <Loader2 className="w-6 h-6 text-[#0088FF] animate-spin" />
            <span className="text-[13px]">Loading live orders...</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          renderEmptyState()
        ) : (
          <div className="space-y-6 pt-1">
            {urgentOrders.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-[21px] font-medium text-black">
                  Urgent Attention ({urgentOrders.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                  {urgentOrders.map((order) => (
                    <OrderCard
                      key={`desktop-${order._id}`}
                      order={order}
                      isUpdating={updatingOrderId === order._id}
                      onAccept={(o) => handleStatusUpdate(o, "accepted")}
                      onComplete={(o) => handleStatusUpdate(o, "completed")}
                      onUnavailable={(o) => setUnavailableOrder(o)}
                      onViewBill={(o) => setBillOrder(o)}
                      onDelete={handleOrderDeleted}
                    />
                  ))}
                </div>
              </section>
            )}

            {recentOrders.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-[21px] font-medium text-black">
                  Recent Orders ({recentOrders.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                  {recentOrders.map((order) => (
                    <OrderCard
                      key={`desktop-${order._id}`}
                      order={order}
                      isUpdating={updatingOrderId === order._id}
                      onAccept={(o) => handleStatusUpdate(o, "accepted")}
                      onComplete={(o) => handleStatusUpdate(o, "completed")}
                      onUnavailable={(o) => setUnavailableOrder(o)}
                      onViewBill={(o) => setBillOrder(o)}
                      onDelete={handleOrderDeleted}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* ==================== MOBILE LAYOUT (below md) ==================== */}
      <div className="md:hidden w-full max-w-[430px] mx-auto">
        <div className="bg-white border-b-[0.5px] border-[#E6E6E6]">
          <header className="p-4 h-[82px] flex items-center">
            <div className="flex items-center gap-3.5">
              <Link
                href="/"
                aria-label="Back to Dashboard"
                className="w-[50px] h-[50px] rounded-full bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] backdrop-blur-sm flex items-center justify-center shrink-0"
              >
                <img
                  src={adminAssetPath("/icons/buttons/back.svg")}
                  alt="Back"
                  className="w-[18px] h-[18px] object-contain"
                />
              </Link>
              <h1 className="text-[22px] font-medium text-black">Orders</h1>
            </div>

            <button
              type="button"
              onClick={handleManualRefresh}
              aria-label="Refresh orders"
              className="ml-auto w-[50px] h-[50px] rounded-full bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] backdrop-blur-sm flex items-center justify-center cursor-pointer shrink-0"
            >
              <RefreshCw
                className={`w-[18px] h-[18px] text-[#394B43] ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              />
            </button>
          </header>

          <div className="px-4 pb-2.5 flex items-center justify-between">
            <h2 className="text-[18px] font-medium text-black">Overview</h2>
            {renderRangeSelector()}
          </div>

          {renderKpiCards(true)}

          <div className="p-4">
            <div className="w-full h-[50px] rounded-full px-4 bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] backdrop-blur-sm flex items-center gap-2">
              <img
                src={adminAssetPath("/icons/search.svg")}
                alt="Search"
                className="w-[18px] h-[18px] object-contain shrink-0 opacity-75"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Order ID, Customer, or Dishes"
                className="w-full bg-transparent outline-none text-[16px] text-black placeholder:text-black/70"
              />
            </div>
          </div>
        </div>

        {/* Horizontal Scrollable Filter Tabs */}
        <div className="px-4 pt-3 flex items-center gap-[6px] overflow-x-auto no-scrollbar">
          {filterTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={`mobile-${tab.id}`}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`text-[14px] font-semibold h-[40px] rounded-[84px] cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? "bg-[#0088FF] text-white px-4"
                    : "bg-[#E6E6E6] text-[#3E4C45] px-3.5"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-[14px] bg-red-50 border border-red-200 text-red-700 text-[12.5px]">
            {error}
          </div>
        )}

        {/* Order Cards List */}
        <div className="px-4 pt-3 space-y-4">
          {isLoading ? (
            <div className="w-full py-12 bg-white/70 rounded-[20px] flex flex-col items-center justify-center gap-2 text-[#606060]">
              <Loader2 className="w-6 h-6 text-[#0088FF] animate-spin" />
              <span className="text-[13px]">Loading live orders...</span>
            </div>
          ) : filteredOrders.length === 0 ? (
            renderEmptyState()
          ) : (
            <>
              {urgentOrders.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="text-[20px] font-medium text-black">
                    Urgent Attention ({urgentOrders.length})
                  </h2>
                  <div className="flex flex-col gap-3">
                    {urgentOrders.map((order) => (
                      <OrderCard
                        key={`mobile-${order._id}`}
                        order={order}
                        isUpdating={updatingOrderId === order._id}
                        onAccept={(o) => handleStatusUpdate(o, "accepted")}
                        onComplete={(o) => handleStatusUpdate(o, "completed")}
                        onUnavailable={(o) => setUnavailableOrder(o)}
                        onViewBill={(o) => setBillOrder(o)}
                        onDelete={handleOrderDeleted}
                      />
                    ))}
                  </div>
                </section>
              )}

              {recentOrders.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="text-[20px] font-medium text-black">
                    Recent Orders ({recentOrders.length})
                  </h2>
                  <div className="flex flex-col gap-3">
                    {recentOrders.map((order) => (
                      <OrderCard
                        key={`mobile-${order._id}`}
                        order={order}
                        isUpdating={updatingOrderId === order._id}
                        onAccept={(o) => handleStatusUpdate(o, "accepted")}
                        onComplete={(o) => handleStatusUpdate(o, "completed")}
                        onUnavailable={(o) => setUnavailableOrder(o)}
                        onViewBill={(o) => setBillOrder(o)}
                        onDelete={handleOrderDeleted}
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>

      {/* Unavailable Items Modal */}
      <UnavailableItemsModal
        isOpen={Boolean(unavailableOrder)}
        order={unavailableOrder}
        onClose={() => setUnavailableOrder(null)}
        onSuccess={() => {
          fetchOrders({ silent: true });
          fetchOverview();
        }}
      />

      {/* POS Receipt Modal */}
      <PosReceiptModal
        isOpen={Boolean(billOrder)}
        order={billOrder}
        onClose={() => setBillOrder(null)}
      />
    </main>
  );
}
