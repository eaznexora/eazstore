"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Globe,
  KeyRound,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { adminAssetPath, apiFetch } from "@/lib/api";
import { ADMIN_PAGE_DEFINITIONS, isMasterAdmin } from "@/lib/permissions";

const TABS = [
  { id: "team", label: "Team & Access", Icon: Users },
  { id: "security", label: "Master Security", Icon: KeyRound },
  { id: "seo", label: "Storefront SEO & Store", Icon: Globe },
];

export default function SettingsPage() {
  const { admin, updateAdminState, refreshUser } = useAuth();
  const masterUser = isMasterAdmin(admin);

  const [activeTab, setActiveTab] = useState("team");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Tab 1: Team & Sub-Admins
  const [adminsList, setAdminsList] = useState([]);
  const [isLoadingTeam, setIsLoadingTeam] = useState(true);
  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false);
  const [deletingAdminId, setDeletingAdminId] = useState(null);
  const [subAdminForm, setSubAdminForm] = useState({
    name: "",
    email: "",
    password: "",
    allowedPages: ["dashboard", "orders", "menu"],
  });

  // Tab 2: Master Admin Profile & Password
  const [masterName, setMasterName] = useState(admin?.name || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    if (admin?.name) {
      setMasterName(admin.name);
    }
  }, [admin?.name]);

  // Tab 3: Storefront SEO & Store Config
  const [isLoadingStore, setIsLoadingStore] = useState(true);
  const [isSavingStore, setIsSavingStore] = useState(false);
  const [storeForm, setStoreForm] = useState({
    storeName: "",
    tagline: "",
    seoTitle: "",
    seoDescription: "",
    isOpen: true,
    location: {
      address: "",
      lat: 25.0985,
      lng: 55.1744,
      deliveryRadiusKm: 2,
    },
    contact: {
      phone: "",
      whatsapp: "",
    },
    discountRules: {
      minOrderAed: 20,
      tiers: [],
    },
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const fetchTeam = useCallback(async () => {
    if (!masterUser) {
      setIsLoadingTeam(false);
      return;
    }
    setIsLoadingTeam(true);
    try {
      const res = await apiFetch("/auth/admins");
      setAdminsList(Array.isArray(res.admins) ? res.admins : []);
    } catch (err) {
      setError(err.message || "Failed to load admin team.");
    } finally {
      setIsLoadingTeam(false);
    }
  }, [masterUser]);

  const fetchStoreSettings = useCallback(async () => {
    setIsLoadingStore(true);
    try {
      const res = await apiFetch("/store");
      const store = res.store || {};
      setStoreForm({
        storeName: store.storeName || "",
        tagline: store.tagline || "",
        seoTitle:
          store.seoTitle ||
          "COCO N CURRY | Digital Menu & Online Ordering",
        seoDescription:
          store.seoDescription ||
          "Explore COCO N CURRY's fresh Indian, Arabic, Indo-Chinese & Continental menu. Order online for fast delivery.",
        isOpen: store.isOpen !== false,
        location: {
          address: store.location?.address || "",
          lat: Number(store.location?.lat ?? 25.0985),
          lng: Number(store.location?.lng ?? 55.1744),
          deliveryRadiusKm: Number(store.location?.deliveryRadiusKm ?? 2),
        },
        contact: {
          phone: store.contact?.phone || "",
          whatsapp: store.contact?.whatsapp || "",
        },
        discountRules: {
          minOrderAed: Number(store.discountRules?.minOrderAed ?? 20),
          tiers: Array.isArray(store.discountRules?.tiers)
            ? store.discountRules.tiers
            : [],
        },
      });
    } catch (err) {
      setError(err.message || "Failed to load storefront settings.");
    } finally {
      setIsLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    fetchTeam();
    fetchStoreSettings();
  }, [fetchTeam, fetchStoreSettings]);

  const toggleAllowedPage = (pageKey) => {
    setSubAdminForm((prev) => {
      const exists = prev.allowedPages.includes(pageKey);
      return {
        ...prev,
        allowedPages: exists
          ? prev.allowedPages.filter((p) => p !== pageKey)
          : [...prev.allowedPages, pageKey],
      };
    });
  };

  const handleCreateSubAdmin = async (e) => {
    e.preventDefault();
    if (!subAdminForm.name.trim() || !subAdminForm.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (subAdminForm.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (subAdminForm.allowedPages.length === 0) {
      setError("Select at least one sidebar page for this sub-admin.");
      return;
    }

    setIsCreatingAdmin(true);
    setError("");
    try {
      await apiFetch("/auth/admins", {
        method: "POST",
        body: JSON.stringify({
          name: subAdminForm.name.trim(),
          email: subAdminForm.email.trim(),
          password: subAdminForm.password,
          allowedPages: subAdminForm.allowedPages,
        }),
      });
      setSubAdminForm({
        name: "",
        email: "",
        password: "",
        allowedPages: ["dashboard", "orders", "menu"],
      });
      await fetchTeam();
      showToast("Sub-admin created with custom page permissions.");
    } catch (err) {
      setError(err.message || "Failed to create sub-admin.");
    } finally {
      setIsCreatingAdmin(false);
    }
  };

  const handleDeleteSubAdmin = async (targetAdmin) => {
    setDeletingAdminId(targetAdmin.id);
    setError("");
    try {
      await apiFetch(`/auth/admins/${targetAdmin.id}`, {
        method: "DELETE",
      });
      setAdminsList((prev) => prev.filter((a) => a.id !== targetAdmin.id));
      showToast(`Removed sub-admin ${targetAdmin.name}.`);
    } catch (err) {
      setError(err.message || "Failed to remove sub-admin.");
    } finally {
      setDeletingAdminId(null);
    }
  };

  const handleUpdateMasterPassword = async (e) => {
    e.preventDefault();
    const trimmedName = masterName.trim();
    if (!trimmedName) {
      setError("Admin name cannot be empty.");
      return;
    }

    if (newPassword.length > 0) {
      if (newPassword.length < 6) {
        setError("New password must be at least 6 characters.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setIsUpdatingPassword(true);
    setError("");
    try {
      const payload = {
        name: trimmedName,
        ...(newPassword.length > 0 ? { newPassword } : {}),
      };
      const res = await apiFetch("/auth/change-password", {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      if (res.admin) {
        updateAdminState(res.admin);
      } else {
        await refreshUser();
      }

      setNewPassword("");
      setConfirmPassword("");
      showToast(
        res.message ||
          (newPassword
            ? "Master admin name and password updated."
            : "Master admin name updated.")
      );
    } catch (err) {
      setError(err.message || "Failed to update security settings.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSaveStoreSettings = async (e) => {
    e.preventDefault();
    setIsSavingStore(true);
    setError("");
    try {
      await apiFetch("/store/settings", {
        method: "PUT",
        body: JSON.stringify(storeForm),
      });
      showToast("Storefront SEO and settings saved.");
    } catch (err) {
      setError(err.message || "Failed to save storefront settings.");
    } finally {
      setIsSavingStore(false);
    }
  };

  const handleAddDiscountTier = () => {
    setStoreForm((prev) => ({
      ...prev,
      discountRules: {
        ...prev.discountRules,
        tiers: [
          ...(prev.discountRules.tiers || []),
          { minAmount: 50, discountAmount: 5 },
        ],
      },
    }));
  };

  const handleUpdateDiscountTier = (index, field, value) => {
    setStoreForm((prev) => ({
      ...prev,
      discountRules: {
        ...prev.discountRules,
        tiers: prev.discountRules.tiers.map((tier, idx) =>
          idx === index ? { ...tier, [field]: Number(value) || 0 } : tier
        ),
      },
    }));
  };

  const handleRemoveDiscountTier = (index) => {
    setStoreForm((prev) => ({
      ...prev,
      discountRules: {
        ...prev.discountRules,
        tiers: prev.discountRules.tiers.filter((_, idx) => idx !== index),
      },
    }));
  };

  return (
    <main className="min-h-screen md:min-h-0 bg-[#F4F6F3] pb-28 md:pb-12">
      {toast && (
        <div className="fixed top-5 right-5 z-50 px-4 py-2.5 rounded-full bg-[#32433B] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#71E1CC] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="w-full max-w-[1100px] mx-auto px-4 md:px-0 pt-3 md:pt-1 space-y-5">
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
                Settings
              </h1>
              <p className="text-[13px] text-[#606060]">
                Manage team permissions, master security, and storefront SEO
              </p>
            </div>
          </div>
        </header>

        {/* 3 Core Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const TabIcon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setError("");
                  setActiveTab(tab.id);
                }}
                className={`h-[42px] px-4 rounded-full text-[13.5px] font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer shrink-0 transition-colors ${
                  active
                    ? "bg-[#0088FF] text-white shadow-xs"
                    : "bg-white text-[#32433B] border border-black/10 hover:bg-[#F8FAF8]"
                }`}
              >
                <TabIcon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="px-4 py-3 rounded-[14px] bg-red-50 border border-red-200 text-red-700 text-[13.5px]">
            {error}
          </div>
        )}

        {/* TAB 1: TEAM & SUB-ADMIN ACCESS */}
        {activeTab === "team" && (
          <div className="space-y-5">
            {!masterUser ? (
              <div className="bg-white rounded-[22px] p-6 border border-black/5 text-[14px] text-[#606060]">
                Only the Master Admin can create or remove sub-admin accounts.
              </div>
            ) : (
              <>
                <section className="bg-white rounded-[22px] p-5 border border-black/5 shadow-xs space-y-4">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-[#0088FF]" />
                    <h2 className="text-[17px] font-semibold text-[#021B17]">
                      Create Sub-Admin Account
                    </h2>
                  </div>

                  <form onSubmit={handleCreateSubAdmin} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={subAdminForm.name}
                          onChange={(e) =>
                            setSubAdminForm((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          placeholder="e.g., Kitchen Manager"
                          className="w-full h-[42px] px-3.5 rounded-[12px] border border-black/15 outline-none text-[14px]"
                        />
                      </div>

                      <div>
                        <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          value={subAdminForm.email}
                          onChange={(e) =>
                            setSubAdminForm((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }))
                          }
                          placeholder="manager@eazstore.online"
                          className="w-full h-[42px] px-3.5 rounded-[12px] border border-black/15 outline-none text-[14px]"
                        />
                      </div>

                      <div>
                        <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                          Password (min 6 chars) *
                        </label>
                        <input
                          type="password"
                          required
                          value={subAdminForm.password}
                          onChange={(e) =>
                            setSubAdminForm((prev) => ({
                              ...prev,
                              password: e.target.value,
                            }))
                          }
                          placeholder="Set login password"
                          className="w-full h-[42px] px-3.5 rounded-[12px] border border-black/15 outline-none text-[14px]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[12.5px] font-semibold text-[#32433B]">
                        Allowed Sidebar Pages
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                        {ADMIN_PAGE_DEFINITIONS.map((page) => {
                          const checked = subAdminForm.allowedPages.includes(
                            page.key
                          );
                          return (
                            <label
                              key={page.key}
                              className={`flex items-center gap-2 px-3 py-2 rounded-[12px] border text-[13px] font-medium cursor-pointer select-none transition-colors ${
                                checked
                                  ? "bg-[#E0F2FE]/60 border-[#0088FF]/40 text-[#0369A1]"
                                  : "bg-[#F8FAF8] border-black/10 text-[#32433B]"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleAllowedPage(page.key)}
                                className="w-4 h-4 accent-[#0088FF]"
                              />
                              <span className="truncate">{page.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isCreatingAdmin}
                        className="px-5 h-[42px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] disabled:opacity-60 text-white text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                      >
                        {isCreatingAdmin ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        <span>Create Sub-Admin</span>
                      </button>
                    </div>
                  </form>
                </section>

                {/* Existing Admins List */}
                <section className="bg-white rounded-[22px] p-5 border border-black/5 shadow-xs space-y-3.5">
                  <h2 className="text-[17px] font-semibold text-[#021B17]">
                    Team Members ({adminsList.length})
                  </h2>

                  {isLoadingTeam ? (
                    <div className="py-10 flex items-center justify-center gap-2 text-[#606060]">
                      <Loader2 className="w-5 h-5 animate-spin text-[#0088FF]" />
                      <span className="text-[13px]">Loading team...</span>
                    </div>
                  ) : (
                    <div className="divide-y divide-black/5">
                      {adminsList.map((member) => {
                        const memberMaster = isMasterAdmin(member);
                        return (
                          <div
                            key={member.id}
                            className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[15.5px] font-semibold text-[#021B17]">
                                  {member.name}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                    memberMaster
                                      ? "bg-[#32433B] text-white"
                                      : "bg-[#E0F2FE] text-[#0369A1]"
                                  }`}
                                >
                                  <ShieldCheck className="w-3 h-3" />
                                  {memberMaster ? "Master Admin" : "Sub-Admin"}
                                </span>
                              </div>
                              <p className="text-[13px] text-[#606060]">
                                {member.email}
                              </p>

                              {!memberMaster && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {(member.allowedPages || []).map((pg) => (
                                    <span
                                      key={`${member.id}-${pg}`}
                                      className="px-2 py-0.5 rounded-full bg-[#F4F6F3] text-[#32433B] text-[11px] font-medium capitalize"
                                    >
                                      {pg.replace("-", " ")}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {!memberMaster && (
                              <button
                                type="button"
                                disabled={deletingAdminId === member.id}
                                onClick={() => handleDeleteSubAdmin(member)}
                                className="px-3.5 h-[34px] rounded-full bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center"
                              >
                                {deletingAdminId === member.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        )}

        {/* TAB 2: MASTER ADMIN SECURITY */}
        {activeTab === "security" && (
          <section className="bg-white rounded-[22px] p-5 border border-black/5 shadow-xs space-y-4 max-w-[620px]">
            {!masterUser ? (
              <p className="text-[14px] text-[#606060]">
                Only the Master Admin can change the master password.
              </p>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#0088FF]" />
                  <div>
                    <h2 className="text-[17px] font-semibold text-[#021B17]">
                      Master Admin Profile &amp; Password
                    </h2>
                    <p className="text-[12.5px] text-[#606060]">
                      Update your display name shown in the sidebar and
                      optionally change your login password. Default master
                      recovery stays protected.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleUpdateMasterPassword}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                      Admin Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={masterName}
                      onChange={(e) => setMasterName(e.target.value)}
                      placeholder="e.g., Ameen Sarguroh"
                      className="w-full h-[42px] px-3.5 rounded-[12px] border border-black/15 outline-none text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                      New Password (optional)
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Leave blank to keep existing password"
                      className="w-full h-[42px] px-3.5 rounded-[12px] border border-black/15 outline-none text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password if changing"
                      className="w-full h-[42px] px-3.5 rounded-[12px] border border-black/15 outline-none text-[14px]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="px-6 h-[42px] rounded-full bg-[#32433B] hover:bg-[#27352e] disabled:opacity-60 text-white text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    {isUpdatingPassword ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>
                      {isUpdatingPassword ? "Saving..." : "Save Security Changes"}
                    </span>
                  </button>
                </form>
              </>
            )}
          </section>
        )}

        {/* TAB 3: STOREFRONT SEO & STORE META */}
        {activeTab === "seo" && (
          <form onSubmit={handleSaveStoreSettings} className="space-y-5">
            {isLoadingStore ? (
              <div className="py-14 bg-white rounded-[22px] flex items-center justify-center gap-2 text-[#606060]">
                <Loader2 className="w-5 h-5 animate-spin text-[#0088FF]" />
                <span className="text-[13.5px]">
                  Loading storefront metadata...
                </span>
              </div>
            ) : (
              <>
                <section className="bg-white rounded-[22px] p-5 border border-black/5 shadow-xs space-y-4">
                  <div className="flex items-center gap-2">
                    <Globe className="w-5 h-5 text-[#0088FF]" />
                    <div>
                      <h2 className="text-[17px] font-semibold text-[#021B17]">
                        Storefront SEO &amp; Metadata
                      </h2>
                      <p className="text-[12.5px] text-[#606060]">
                        Updates the live browser &lt;title&gt; and &lt;meta
                        name=&quot;description&quot;&gt; rendered on eazstore
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                      User Storefront Page Title (&lt;title&gt;)
                    </label>
                    <input
                      type="text"
                      value={storeForm.seoTitle}
                      onChange={(e) =>
                        setStoreForm((prev) => ({
                          ...prev,
                          seoTitle: e.target.value,
                        }))
                      }
                      placeholder="COCO N CURRY | Digital Menu & Online Ordering"
                      className="w-full h-[42px] px-3.5 rounded-[12px] border border-black/15 outline-none text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#32433B] mb-1">
                      Meta Description (&lt;meta name=&quot;description&quot;&gt;)
                    </label>
                    <textarea
                      rows={3}
                      value={storeForm.seoDescription}
                      onChange={(e) =>
                        setStoreForm((prev) => ({
                          ...prev,
                          seoDescription: e.target.value,
                        }))
                      }
                      placeholder="Explore COCO N CURRY's fresh menu..."
                      className="w-full p-3.5 rounded-[12px] border border-black/15 outline-none text-[14px] resize-none"
                    />
                  </div>

                  {/* Live Google Search Snippet Preview */}
                  <div className="rounded-[16px] bg-[#F8FAF8] border border-black/10 p-4 space-y-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#606060]">
                      Google Search Preview
                    </span>
                    <p className="text-[12px] text-[#016766]">
                      https://eazstore.online/coco-n-curry
                    </p>
                    <p className="text-[17px] font-medium text-[#1A0DAB] leading-snug">
                      {storeForm.seoTitle ||
                        "COCO N CURRY | Digital Menu & Online Ordering"}
                    </p>
                    <p className="text-[13px] text-[#4D5156] line-clamp-2">
                      {storeForm.seoDescription ||
                        "Explore COCO N CURRY's fresh Indian, Arabic, Indo-Chinese & Continental menu. Order online for fast delivery."}
                    </p>
                  </div>
                </section>

                {/* General Store & Discount Config */}
                <section className="bg-white rounded-[22px] p-5 border border-black/5 shadow-xs space-y-4">
                  <h2 className="text-[16px] font-semibold text-[#021B17]">
                    Store Contact, Delivery &amp; Discount Rules
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                        Store Name
                      </label>
                      <input
                        type="text"
                        value={storeForm.storeName}
                        onChange={(e) =>
                          setStoreForm((prev) => ({
                            ...prev,
                            storeName: e.target.value,
                          }))
                        }
                        className="w-full h-[40px] px-3.5 rounded-[12px] border border-black/15 outline-none text-[13.5px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                        WhatsApp Number
                      </label>
                      <input
                        type="text"
                        value={storeForm.contact.whatsapp}
                        onChange={(e) =>
                          setStoreForm((prev) => ({
                            ...prev,
                            contact: {
                              ...prev.contact,
                              whatsapp: e.target.value,
                            },
                          }))
                        }
                        className="w-full h-[40px] px-3.5 rounded-[12px] border border-black/15 outline-none text-[13.5px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                        Store Address
                      </label>
                      <input
                        type="text"
                        value={storeForm.location.address}
                        onChange={(e) =>
                          setStoreForm((prev) => ({
                            ...prev,
                            location: {
                              ...prev.location,
                              address: e.target.value,
                            },
                          }))
                        }
                        className="w-full h-[40px] px-3.5 rounded-[12px] border border-black/15 outline-none text-[13.5px]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                          Delivery Radius (km)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={storeForm.location.deliveryRadiusKm}
                          onChange={(e) =>
                            setStoreForm((prev) => ({
                              ...prev,
                              location: {
                                ...prev.location,
                                deliveryRadiusKm: Number(e.target.value),
                              },
                            }))
                          }
                          className="w-full h-[40px] px-3 rounded-[12px] border border-black/15 outline-none text-[13.5px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-[#32433B] mb-1">
                          Min Order (AED)
                        </label>
                        <input
                          type="number"
                          value={storeForm.discountRules.minOrderAed}
                          onChange={(e) =>
                            setStoreForm((prev) => ({
                              ...prev,
                              discountRules: {
                                ...prev.discountRules,
                                minOrderAed: Number(e.target.value) || 0,
                              },
                            }))
                          }
                          className="w-full h-[40px] px-3 rounded-[12px] border border-black/15 outline-none text-[13.5px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[12.5px] font-semibold text-[#32433B]">
                        Discount Tiers
                      </span>
                      <button
                        type="button"
                        onClick={handleAddDiscountTier}
                        className="px-3 h-[30px] rounded-full bg-[#F4F6F3] text-[#32433B] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Tier</span>
                      </button>
                    </div>

                    {storeForm.discountRules.tiers.map((tier, idx) => (
                      <div
                        key={`tier-${idx}`}
                        className="flex items-center gap-2.5 bg-[#F4F6F3] p-2.5 rounded-[12px]"
                      >
                        <input
                          type="number"
                          value={tier.minAmount}
                          onChange={(e) =>
                            handleUpdateDiscountTier(
                              idx,
                              "minAmount",
                              e.target.value
                            )
                          }
                          placeholder="Min AED"
                          className="flex-1 h-[34px] px-3 rounded-[10px] bg-white border border-black/10 text-[13px]"
                        />
                        <input
                          type="number"
                          value={tier.discountAmount}
                          onChange={(e) =>
                            handleUpdateDiscountTier(
                              idx,
                              "discountAmount",
                              e.target.value
                            )
                          }
                          placeholder="Discount AED"
                          className="flex-1 h-[34px] px-3 rounded-[10px] bg-white border border-black/10 text-[13px]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveDiscountTier(idx)}
                          className="w-8 h-8 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSavingStore}
                    className="px-7 h-[44px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] disabled:opacity-60 text-white text-[14.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    {isSavingStore ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>
                      {isSavingStore ? "Saving..." : "Save Storefront Settings"}
                    </span>
                  </button>
                </div>
              </>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
