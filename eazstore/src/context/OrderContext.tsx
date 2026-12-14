"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LiquidGlassAlertModal } from "@/components/ui/LiquidGlassAlertModal";
import { resolveStoreImage } from "@/lib/api";
import { useStoreData } from "@/context/StoreDataContext";

export interface OrderItemAddon {
  id: string;
  name: string;
  price: number;
}

export interface OrderItem {
  id: string;
  dishId: string;
  title: string;
  price: number;
  serves: string;
  image: string;
  quantity: number;
  selectedAddons?: OrderItemAddon[];
  addonsTotal?: number;
  itemTotal: number;
}

export interface AddItemInput {
  id?: string;
  dishId?: string;
  title: string;
  price: number | string;
  serves?: string;
  image?: string;
  quantity?: number;
  selectedAddons?: OrderItemAddon[];
}

export interface AddItemOptions {
  silent?: boolean;
}

interface OrderContextType {
  items: OrderItem[];
  placedOrderNumbers: number[];
  addItem: (item: AddItemInput, options?: AddItemOptions) => void;
  recordPlacedOrder: (orderNumber: number) => void;
  updateQuantity: (id: string, delta: number) => void;
  incrementDish: (dishId: string) => void;
  decrementDish: (dishId: string) => void;
  getDishQuantity: (dishId: string) => number;
  removeItem: (id: string) => void;
  clearOrder: () => void;
  subtotal: number;
  discount: number;
  finalTotal: number;
  totalItemsCount: number;
  showConfirmedAlert: (confirmedItems: string[], orderNumber?: number) => void;
  closeAlert: () => void;
}

const defaultOrderContext: OrderContextType = {
  items: [],
  placedOrderNumbers: [],
  addItem: () => {},
  recordPlacedOrder: () => {},
  updateQuantity: () => {},
  incrementDish: () => {},
  decrementDish: () => {},
  getDishQuantity: () => 0,
  removeItem: () => {},
  clearOrder: () => {},
  subtotal: 0,
  discount: 0,
  finalTotal: 0,
  totalItemsCount: 0,
  showConfirmedAlert: () => {},
  closeAlert: () => {},
};

export const OrderContext = createContext<OrderContextType>(defaultOrderContext);

const LOCAL_STORAGE_KEY = "qissa_order_summary_items_v1";
const PLACED_ORDERS_STORAGE_KEY = "qissa_placed_order_numbers_v1";

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const router = useRouter();
  const { storeSettings } = useStoreData();
  const [items, setItems] = useState<OrderItem[]>([]);
  const [placedOrderNumbers, setPlacedOrderNumbers] = useState<number[]>([]);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  const [alertState, setAlertState] = useState<{
    isOpen: boolean;
    type: "added" | "confirmed";
    title: string;
    items: string[];
  }>({
    isOpen: false,
    type: "added",
    title: "Added to your order list",
    items: [],
  });

  const closeAlert = () => {
    setAlertState((prev) => ({ ...prev, isOpen: false }));
  };

  const showConfirmedAlert = (confirmedItems: string[], orderNumber?: number) => {
    setAlertState({
      isOpen: true,
      type: "confirmed",
      title: orderNumber ? `Order #${orderNumber} Confirmed!` : "Order Confirmed!",
      items: confirmedItems,
    });
  };

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(
            parsed.map((it: OrderItem) => ({
              ...it,
              image: resolveStoreImage(it.image || "/images/iftar-kit.png"),
            }))
          );
        }
      }
      const savedOrders = localStorage.getItem(PLACED_ORDERS_STORAGE_KEY);
      if (savedOrders) {
        const parsedOrders = JSON.parse(savedOrders);
        if (Array.isArray(parsedOrders)) {
          setPlacedOrderNumbers(
            parsedOrders
              .map((n: unknown) => Number(n))
              .filter((n: number) => Number.isInteger(n) && n > 0)
          );
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Save to localStorage on state changes
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(
        PLACED_ORDERS_STORAGE_KEY,
        JSON.stringify(placedOrderNumbers)
      );
    } catch {
      // Ignore storage errors
    }
  }, [placedOrderNumbers, isHydrated]);

  const recordPlacedOrder = (orderNumber: number) => {
    const num = Number(orderNumber);
    if (!Number.isInteger(num) || num <= 0) return;
    setPlacedOrderNumbers((prev) => {
      const next = [num, ...prev.filter((existing) => existing !== num)].slice(
        0,
        30
      );
      return next;
    });
  };

  const addItem = (input: AddItemInput, options?: AddItemOptions) => {
    const numericPrice =
      typeof input.price === "string"
        ? parseFloat(input.price.replace(/[^0-9.]/g, "")) || 0
        : input.price;

    const dishId =
      input.dishId || input.id || input.title.toLowerCase().replace(/\s+/g, "-");
    const qty = input.quantity && input.quantity > 0 ? input.quantity : 1;
    const addons = input.selectedAddons || [];
    const addonsTotal = addons.reduce((sum, a) => sum + (a.price || 0), 0);

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (it) =>
          it.dishId === dishId &&
          JSON.stringify(it.selectedAddons || []) === JSON.stringify(addons)
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        const existing = updated[existingIndex];
        const newQty = existing.quantity + qty;
        const baseUnitPrice = existing.price + (existing.addonsTotal || 0);
        updated[existingIndex] = {
          ...existing,
          quantity: newQty,
          itemTotal: baseUnitPrice * newQty,
        };
        return updated;
      }

      const unitTotal = numericPrice + addonsTotal;
      const newItem: OrderItem = {
        id: `${dishId}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        dishId,
        title: input.title,
        price: numericPrice,
        serves: input.serves || "2 People",
        image: resolveStoreImage(input.image || "/images/iftar-kit.png"),
        quantity: qty,
        selectedAddons: addons,
        addonsTotal,
        itemTotal: unitTotal * qty,
      };

      return [newItem, ...prev];
    });

    if (options?.silent) {
      return;
    }

    const alertLines = [`${qty}x ${input.title}`];
    addons.forEach((a) => {
      alertLines.push(`1x ${a.name}`);
    });

    setAlertState({
      isOpen: true,
      type: "added",
      title: "Added to your order list",
      items: alertLines,
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) => {
      return prev
        .map((it) => {
          if (it.id !== id) return it;
          const newQty = it.quantity + delta;
          if (newQty <= 0) return null;
          const unitPrice = it.price + (it.addonsTotal || 0);
          return {
            ...it,
            quantity: newQty,
            itemTotal: unitPrice * newQty,
          };
        })
        .filter((it): it is OrderItem => it !== null);
    });
  };

  const getDishQuantity = (dishId: string): number => {
    return items
      .filter((it) => it.dishId === dishId)
      .reduce((sum, it) => sum + it.quantity, 0);
  };

  const incrementDish = (dishId: string) => {
    setItems((prev) => {
      const plainIdx = prev.findIndex(
        (it) =>
          it.dishId === dishId &&
          (!it.selectedAddons || it.selectedAddons.length === 0)
      );
      const targetIdx =
        plainIdx > -1 ? plainIdx : prev.findIndex((it) => it.dishId === dishId);
      if (targetIdx === -1) return prev;

      const updated = [...prev];
      const existing = updated[targetIdx];
      const newQty = existing.quantity + 1;
      const unitPrice = existing.price + (existing.addonsTotal || 0);
      updated[targetIdx] = {
        ...existing,
        quantity: newQty,
        itemTotal: unitPrice * newQty,
      };
      return updated;
    });
  };

  const decrementDish = (dishId: string) => {
    setItems((prev) => {
      const plainIdx = prev.findIndex(
        (it) =>
          it.dishId === dishId &&
          (!it.selectedAddons || it.selectedAddons.length === 0)
      );
      const targetIdx =
        plainIdx > -1 ? plainIdx : prev.findIndex((it) => it.dishId === dishId);
      if (targetIdx === -1) return prev;

      const existing = prev[targetIdx];
      const newQty = existing.quantity - 1;
      if (newQty <= 0) {
        return prev.filter((_, idx) => idx !== targetIdx);
      }
      const updated = [...prev];
      const unitPrice = existing.price + (existing.addonsTotal || 0);
      updated[targetIdx] = {
        ...existing,
        quantity: newQty,
        itemTotal: unitPrice * newQty,
      };
      return updated;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const clearOrder = () => {
    setItems([]);
  };

  // Calculations synced with backend discountRules
  const subtotal = items.reduce((sum, it) => sum + it.itemTotal, 0);
  const totalItemsCount = items.reduce((sum, it) => sum + it.quantity, 0);

  const sortedTiers = [...(storeSettings.discountRules?.tiers || [])].sort(
    (a, b) => b.minAmount - a.minAmount
  );
  let discount = 0;
  for (const tier of sortedTiers) {
    if (subtotal >= tier.minAmount) {
      discount = Math.min(tier.discountAmount, subtotal);
      break;
    }
  }

  const finalTotal = Math.max(0, subtotal - discount);

  return (
    <OrderContext.Provider
      value={{
        items,
        placedOrderNumbers,
        addItem,
        recordPlacedOrder,
        updateQuantity,
        incrementDish,
        decrementDish,
        getDishQuantity,
        removeItem,
        clearOrder,
        subtotal,
        discount,
        finalTotal,
        totalItemsCount,
        showConfirmedAlert,
        closeAlert,
      }}
    >
      {children}
      <LiquidGlassAlertModal
        isOpen={alertState.isOpen}
        title={alertState.title}
        items={alertState.items}
        secondaryLabel={alertState.type === "confirmed" ? "Back to Menu" : "Add More"}
        onSecondaryAction={() => {
          closeAlert();
          if (alertState.type === "confirmed") {
            router.push("/menu");
          }
        }}
        primaryLabel={alertState.type === "confirmed" ? "Done" : "Order Now"}
        onPrimaryAction={() => {
          closeAlert();
          if (alertState.type === "added") {
            router.push("/orders");
          }
        }}
        onClose={closeAlert}
      />
    </OrderContext.Provider>
  );
};

export const useOrder = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error("useOrder must be used within an OrderProvider");
  }
  return context;
};
