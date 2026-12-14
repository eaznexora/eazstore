"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { adminAssetPath, apiFetch } from "@/lib/api";

function formatCustomerDate(iso) {
  if (!iso) return "No orders yet";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function buildWhatsappLink(phone, name) {
  let digits = String(phone || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0") && digits.length >= 9) {
    digits = `971${digits.slice(1)}`;
  }
  if (!digits) return "";
  const msg = `Hello ${name || "Customer"}, thank you for ordering with COCO N CURRY!`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

export default function CustomerDirectoryPage() {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const fetchCustomers = useCallback(async ({ manual = false } = {}) => {
    if (manual) setIsRefreshing(true);
    else setIsLoading(true);
    setError("");

    try {
      const res = await apiFetch("/customers");
      setCustomers(Array.isArray(res.customers) ? res.customers : []);
    } catch (err) {
      setError(err.message || "Failed to load customer directory.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleConfirmDeleteCustomer = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    setError("");
    try {
      await apiFetch(`/customers/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setCustomers((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      showToast(`Deleted customer "${deleteTarget.name || "Guest"}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || "Failed to delete customer profile.");
    } finally {
      setIsDeleting(false);
    }
  };

  const stats = useMemo(() => {
    const total = customers.length;
    const repeat = customers.filter((c) => Number(c.orderCount || 0) >= 2).length;
    const totalRevenue = customers.reduce(
      (sum, c) => sum + Number(c.totalSpent || 0),
      0
    );
    return {
      total,
      repeat,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) => {
      const nameMatch = String(c.name || "")
        .toLowerCase()
        .includes(q);
      const phoneMatch = String(c.phone || "")
        .toLowerCase()
        .includes(q);
      const addrMatch = (c.savedAddresses || []).some((a) =>
        String(a.address || "")
          .toLowerCase()
          .includes(q)
      );
      return nameMatch || phoneMatch || addrMatch;
    });
  }, [customers, searchQuery]);

  return (
    <main className="min-h-screen md:min-h-0 bg-[#F4F6F3] pb-28 md:pb-12">
      {toast && (
        <div className="fixed top-5 right-5 z-50 px-4 py-2.5 rounded-full bg-[#32433B] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#71E1CC] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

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
            <div>
              <h1 className="text-[22px] font-medium text-black leading-tight">
                Customer Directory
              </h1>
              <p className="text-[13px] text-[#606060]">
                Registered storefront customers, saved delivery addresses, and
                order history
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchCustomers({ manual: true })}
            aria-label="Refresh customers"
            className="w-[44px] h-[44px] rounded-full bg-white border border-black/10 flex items-center justify-center cursor-pointer hover:bg-[#F8FAF8] shrink-0"
          >
            <RefreshCw
              className={`w-4 h-4 text-[#32433B] ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
          </button>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-3 gap-2.5 md:gap-4">
          <div className="rounded-[20px] p-4 bg-white border border-black/5">
            <span className="text-[12.5px] font-medium text-[#606060]">
              Total Customers
            </span>
            <p className="text-[26px] md:text-[30px] font-semibold text-[#021B17] mt-1 leading-none">
              {stats.total}
            </p>
          </div>

          <div className="rounded-[20px] p-4 bg-white border border-black/5">
            <span className="text-[12.5px] font-medium text-[#606060]">
              Repeat Customers
            </span>
            <p className="text-[26px] md:text-[30px] font-semibold text-[#0088FF] mt-1 leading-none">
              {stats.repeat}
            </p>
          </div>

          <div className="rounded-[20px] p-4 bg-white border border-black/5">
            <span className="text-[12.5px] font-medium text-[#606060]">
              Customer Spend
            </span>
            <p className="text-[22px] md:text-[28px] font-semibold text-[#16A34A] mt-1 leading-none">
              {stats.totalRevenue.toLocaleString()} AED
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="w-full h-[48px] rounded-full px-4 bg-[#E9E9E9]/80 border border-[#C8C8C8]/85 shadow-[0px_0px_1.5px_rgba(0,0,0,0.09),inset_0px_6px_3.7px_rgba(255,255,255,0.32),inset_0px_1px_0.7px_#FFFFFF] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-black/60 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, phone number, or delivery address..."
            className="w-full bg-transparent outline-none text-[15px] text-black placeholder:text-black/60"
          />
        </div>

        {error && (
          <div className="px-4 py-3 rounded-[14px] bg-red-50 border border-red-200 text-red-700 text-[13.5px]">
            {error}
          </div>
        )}

        {/* Directory List */}
        {isLoading ? (
          <div className="py-16 bg-white rounded-[22px] flex flex-col items-center justify-center gap-2 text-[#606060]">
            <Loader2 className="w-6 h-6 text-[#0088FF] animate-spin" />
            <span className="text-[13.5px]">Loading customer directory...</span>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="py-14 bg-white rounded-[22px] text-center flex flex-col items-center gap-2">
            <Users className="w-9 h-9 text-[#606060]/45" />
            <p className="text-[15px] font-medium text-[#021B17]">
              {searchQuery.trim()
                ? "No customers match your search"
                : "No customers recorded yet"}
            </p>
            <p className="text-[13px] text-[#606060] max-w-[300px]">
              Customers who save their profile or place orders on eazstore will
              appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCustomers.map((customer) => {
              const waUrl = buildWhatsappLink(customer.phone, customer.name);
              const addresses = Array.isArray(customer.savedAddresses)
                ? customer.savedAddresses
                : [];
              const isRepeat = Number(customer.orderCount || 0) >= 2;

              return (
                <article
                  key={customer.id}
                  className="bg-white rounded-[22px] p-4 sm:p-5 border border-black/5 shadow-xs flex flex-col justify-between gap-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-[17px] font-semibold text-[#021B17] truncate">
                          {customer.name || "Guest"}
                        </h2>
                        {isRepeat && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1] text-[11px] font-semibold">
                            Repeat Customer
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-[13.5px] text-[#32433B] font-medium mt-1">
                        <Phone className="w-3.5 h-3.5 text-[#016766] shrink-0" />
                        <span>+{customer.phone}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 h-[34px] rounded-full bg-[#25D366] hover:bg-[#1FB857] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                            className="shrink-0"
                          >
                            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.01c-.25.7-1.43 1.34-1.99 1.42-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5.01-4.38-5.16-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .4 0 .58.01.18.01.43-.07.68.52.25.6.85 2.08.93 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.79 1.3 1.7 2.11 1.17 1.04 2.16 1.36 2.46 1.51.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.83 2.07.98.3.15.5.23.58.35.08.13.08.73-.17 1.43z" />
                          </svg>
                          <span>WhatsApp</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(customer)}
                        aria-label={`Delete customer ${customer.name || "Guest"}`}
                        title="Delete Customer"
                        className="w-[34px] h-[34px] rounded-full bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626] flex items-center justify-center cursor-pointer transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Saved Delivery Addresses */}
                  <div className="bg-[#F8FAF8] rounded-[14px] p-3 space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#606060]">
                      Saved Delivery Addresses ({addresses.length})
                    </p>
                    {addresses.length === 0 ? (
                      <p className="text-[12.5px] text-[#606060] italic">
                        No address saved yet
                      </p>
                    ) : (
                      addresses.map((addr, idx) => (
                        <div
                          key={`${customer.id}-addr-${idx}`}
                          className="flex items-start gap-1.5 text-[12.5px] text-[#021B17]"
                        >
                          <MapPin className="w-3.5 h-3.5 text-[#016766] shrink-0 mt-0.5" />
                          <span className="break-words">
                            {addr.address}
                            {addr.isDefault && addresses.length > 1
                              ? " (Default)"
                              : ""}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Stats Footer */}
                  <div className="pt-2 border-t border-black/5 grid grid-cols-3 gap-2 text-[12.5px]">
                    <div>
                      <span className="text-[#606060] block text-[11px]">
                        Total Orders
                      </span>
                      <span className="font-semibold text-[#021B17]">
                        {customer.orderCount || 0}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#606060] block text-[11px]">
                        Total Spent
                      </span>
                      <span className="font-semibold text-[#16A34A]">
                        {customer.totalSpent || 0} AED
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[#606060] block text-[11px]">
                        Last Order
                      </span>
                      <span className="font-medium text-[#021B17]">
                        {formatCustomerDate(customer.lastOrderAt)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Customer Confirmation Modal */}
      {deleteTarget && (
        <div
          onClick={() => !isDeleting && setDeleteTarget(null)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Delete customer confirmation"
            className="w-full max-w-[410px] bg-white rounded-[24px] p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[17px] font-semibold text-[#021B17]">
                  Delete Customer &ldquo;{deleteTarget.name || "Guest"}&rdquo;?
                </h2>
                <p className="text-[13px] text-[#606060] mt-1">
                  This will remove their saved customer profile (+
                  {deleteTarget.phone}) from the Customer Directory.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 h-[40px] rounded-full bg-[#E6E6E6] text-[#32433B] text-[13.5px] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDeleteCustomer}
                className="flex-1 h-[40px] rounded-full bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-[13.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
