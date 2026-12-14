"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Loader2, ShoppingBag } from "lucide-react";
import OrderCard from "@/components/ui/OrderCard";
import UnavailableItemsModal from "@/components/modals/UnavailableItemsModal";
import PosReceiptModal from "@/components/modals/PosReceiptModal";
import { apiFetch } from "@/lib/api";

export default function RecentOrdersFeed({ onDataChange }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [unavailableOrder, setUnavailableOrder] = useState(null);
  const [billOrder, setBillOrder] = useState(null);

  const fetchOrders = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setIsLoading(true);
    try {
      const data = await apiFetch("/orders");
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch {
      // Keep existing orders list on transient poll failure
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const intervalId = setInterval(() => {
      fetchOrders({ silent: true });
    }, 10000);
    return () => clearInterval(intervalId);
  }, [fetchOrders]);

  const handleStatusUpdate = async (order, status) => {
    setUpdatingOrderId(order._id);
    try {
      await apiFetch(`/orders/${order._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await fetchOrders({ silent: true });
      onDataChange?.();
    } catch {
      // Optionally surface toast; keep UI responsive
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const visibleOrders = orders.slice(0, 5);

  return (
    <>
      <section className="mt-[18px] md:mt-0 w-full flex flex-col gap-[15px]">
        {/* Section Header Row */}
        <div className="w-full h-[26px] md:px-[10px] flex flex-row justify-between items-center">
          <h2 className="font-medium text-[18px] leading-[22px] text-black">
            Recent Orders
          </h2>

          <Link
            href="/orders"
            className="w-[66px] h-[26px] px-[10px] py-[5px] bg-white rounded-[49px] flex justify-center items-center hover:bg-neutral-50 transition-colors duration-[150ms]"
          >
            <span className="font-medium text-[12px] leading-[130%] text-[#394B43] whitespace-nowrap">
              View All
            </span>
          </Link>
        </div>

        {/* Order Cards (up to 5 on mobile, 4 on desktop) */}
        {isLoading ? (
          <div className="w-full py-12 bg-white/70 rounded-[20px] flex flex-col items-center justify-center gap-2 text-[#606060]">
            <Loader2 className="w-6 h-6 text-[#0088FF] animate-spin" />
            <span className="text-[13px]">Loading live orders...</span>
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="w-full py-12 px-4 bg-white rounded-[20px] flex flex-col items-center justify-center text-center gap-2">
            <div className="w-11 h-11 rounded-full bg-[#F4F6F3] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-[#606060]" />
            </div>
            <p className="text-[15px] font-medium text-[#021B17]">
              No incoming orders yet
            </p>
            <p className="text-[12.5px] text-[#606060] max-w-[240px]">
              New storefront orders will appear here automatically every 10 seconds.
            </p>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-[15px]">
            {visibleOrders.map((order, index) => (
              <OrderCard
                key={order._id || order.orderNumber}
                order={order}
                hideOnDesktop={index >= 4}
                isUpdating={updatingOrderId === order._id}
                onAccept={(o) => handleStatusUpdate(o, "accepted")}
                onComplete={(o) => handleStatusUpdate(o, "completed")}
                onUnavailable={(o) => setUnavailableOrder(o)}
                onViewBill={(o) => setBillOrder(o)}
                onDelete={(deletedId) => {
                  setOrders((prev) => prev.filter((o) => o._id !== deletedId));
                  onDataChange?.();
                }}
              />
            ))}
          </div>
        )}
      </section>

      <UnavailableItemsModal
        isOpen={Boolean(unavailableOrder)}
        order={unavailableOrder}
        onClose={() => setUnavailableOrder(null)}
        onSuccess={async () => {
          await fetchOrders({ silent: true });
          onDataChange?.();
        }}
      />

      <PosReceiptModal
        isOpen={Boolean(billOrder)}
        order={billOrder}
        onClose={() => setBillOrder(null)}
      />
    </>
  );
}
