"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useProfile } from "@/context/ProfileContext";
import { useStoreData } from "@/context/StoreDataContext";
import { FloatingBottomNav } from "@/components/ui/FloatingBottomNav";
import { Check, Pencil, Loader2 } from "lucide-react";

export default function ProfilePage() {
  const { getBannerImage } = useStoreData();
  const profileTopBannerUrl = getBannerImage(
    "profile_top_banner",
    "/images/menu-bg.png"
  );
  const {
    profile,
    saveProfileToBackend,
    syncProfileFromPhone,
    clearProfile,
  } = useProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [editAddress, setEditAddress] = useState(profile.address);
  const [greeting, setGreeting] = useState("Good Evening,");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const hasSavedDetails = Boolean(
    profile.name.trim() || profile.phone.trim() || profile.address.trim()
  );

  useEffect(() => {
    setEditName(profile.name);
    setEditPhone(profile.phone);
    setEditAddress(profile.address);
  }, [profile]);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      setGreeting("Good Morning,");
    } else if (hour >= 12 && hour < 17) {
      setGreeting("Good Afternoon,");
    } else {
      setGreeting("Good Evening,");
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2200);
  };

  const handlePhoneBlur = async () => {
    if (!editPhone.trim()) return;
    if (editName.trim() && editAddress.trim()) return;
    const synced = await syncProfileFromPhone(editPhone.trim());
    if (synced) {
      if (!editName.trim() && synced.name) setEditName(synced.name);
      if (!editAddress.trim() && synced.address) setEditAddress(synced.address);
      showToast("Saved details loaded from your phone number");
    }
  };

  const handleToggleEdit = async () => {
    if (isEditing) {
      setIsSaving(true);
      try {
        await saveProfileToBackend({
          name: editName.trim(),
          phone: editPhone.trim(),
          address: editAddress.trim(),
        });
        setIsEditing(false);
        showToast("Profile saved");
      } finally {
        setIsSaving(false);
      }
    } else {
      setIsEditing(true);
    }
  };

  const handleClearDetails = () => {
    clearProfile();
    setEditName("");
    setEditPhone("");
    setEditAddress("");
    setIsEditing(false);
    showToast("Saved details cleared");
  };

  return (
    <div className="w-full sm:max-w-[430px] sm:mx-auto min-h-screen bg-[#F4F6F3] relative pb-[115px] select-none flex flex-col overflow-x-clip">
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#165F52] text-white text-xs font-medium shadow-lg flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      <header
        className="w-full h-[128px] relative z-20 overflow-hidden shrink-0"
        style={{
          backgroundColor: "#32433B",
          backgroundImage: `url('${profileTopBannerUrl}')`,
          backgroundSize: "cover",
          backgroundPosition: "center right",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Link
          href="/"
          className="w-[151px] h-[54px] block absolute left-[16px] top-[15px] transition-transform active:scale-95"
          aria-label="COCO N CURRY Home"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/coco-n-curry/images/logo-text.png"
            alt="COCO N CURRY"
            className="w-[151px] h-[54px] object-contain"
          />
        </Link>

        <h1 className="text-[26px] font-medium leading-[31px] text-[#FFFFFF] absolute left-[16px] top-[82px] drop-shadow-sm">
          Your Profile
        </h1>
      </header>

      <div className="w-full h-[5px] bg-[#A06D2A] relative z-20 shrink-0" />

      <section className="relative z-10 mt-[15px] px-[24px] w-full flex flex-row justify-between items-center">
        <div className="flex flex-col">
          <span className="text-[18px] font-medium leading-[24px] text-[#000000]">
            {greeting}
          </span>
          <span className="text-[22px] font-semibold text-[#000000] leading-tight">
            {profile.name || "Guest"}
          </span>
        </div>

        <button
          type="button"
          disabled={isSaving}
          onClick={handleToggleEdit}
          aria-label={isEditing ? "Save Profile" : "Edit Profile"}
          className="w-[50px] h-[50px] rounded-[50px] flex items-center justify-center cursor-pointer active:scale-90 transition-all shrink-0 disabled:opacity-60"
          style={
            isEditing
              ? {
                  background: "linear-gradient(180deg, #1BB29E 0%, #016766 100%)",
                  border: "0.5px solid rgba(255, 255, 255, 0.25)",
                  boxShadow:
                    "0px 4px 12px rgba(27, 178, 158, 0.35), inset 0px 2px 1.8px #71E1CC",
                }
              : {
                  background:
                    "linear-gradient(180deg, rgba(229,229,229,0.45) 0%, rgba(255,255,255,0.65) 100%)",
                  border: "0.5px solid rgba(0,0,0,0.07)",
                  boxShadow:
                    "0px 0px 2.1px rgba(0,0,0,0.09), inset 0px 1px 1px #FFFFFF",
                  backdropFilter: "blur(4px)",
                  WebkitBackdropFilter: "blur(4px)",
                }
          }
        >
          {isSaving ? (
            <Loader2 className="w-5 h-5 text-white animate-spin" />
          ) : isEditing ? (
            <Check className="w-5 h-5 text-white stroke-[2.5]" />
          ) : (
            <Pencil className="w-5 h-5 text-[rgba(0,0,0,0.63)] stroke-[1.8]" />
          )}
        </button>
      </section>

      <section className="relative z-10 mt-[15px] mx-[14px] w-[calc(100%-28px)] bg-[#FFFFFF] rounded-[25px] overflow-hidden shadow-[0px_2px_10px_rgba(0,0,0,0.03)]">
        <div className="min-h-[72px] px-[16px] py-[12px] flex flex-col justify-center">
          <span className="text-[15px] font-medium tracking-[-0.43px] text-[rgba(60,60,67,0.35)]">
            Your Name
          </span>
          {isEditing ? (
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Enter your full name"
              className="mt-1 text-[17px] font-medium leading-[22px] text-[#32433B] placeholder:text-[#9CA3AF] placeholder:font-normal bg-[#F4F6F3] px-3 py-1.5 rounded-[12px] outline-none border border-[#1BB29E]/40 focus:border-[#1BB29E] focus:ring-2 focus:ring-[#1BB29E]/20 transition-all"
            />
          ) : (
            <span
              className={`mt-0.5 text-[18px] font-medium leading-[22px] ${
                profile.name ? "text-[#32433B]" : "text-[#9CA3AF] font-normal"
              }`}
            >
              {profile.name || "Not added yet"}
            </span>
          )}
        </div>

        <div className="w-full h-[1px] bg-[#E6E6E6]" />

        <div className="min-h-[72px] px-[16px] py-[12px] flex flex-col justify-center">
          <span className="text-[15px] font-medium tracking-[-0.43px] text-[rgba(60,60,67,0.35)]">
            Contact Number
          </span>
          {isEditing ? (
            <input
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              onBlur={handlePhoneBlur}
              placeholder="+971 5X XXX XXXX"
              className="mt-1 text-[17px] font-medium leading-[22px] text-[#32433B] placeholder:text-[#9CA3AF] placeholder:font-normal bg-[#F4F6F3] px-3 py-1.5 rounded-[12px] outline-none border border-[#1BB29E]/40 focus:border-[#1BB29E] focus:ring-2 focus:ring-[#1BB29E]/20 transition-all"
            />
          ) : (
            <span
              className={`mt-0.5 text-[18px] font-medium leading-[22px] ${
                profile.phone ? "text-[#32433B]" : "text-[#9CA3AF] font-normal"
              }`}
            >
              {profile.phone || "Not added yet"}
            </span>
          )}
        </div>

        <div className="w-full h-[1px] bg-[#E6E6E6]" />

        <div className="min-h-[72px] px-[16px] py-[12px] flex flex-col justify-center">
          <span className="text-[15px] font-medium tracking-[-0.43px] text-[rgba(60,60,67,0.35)]">
            Delivery Address
          </span>
          {isEditing ? (
            <input
              type="text"
              value={editAddress}
              onChange={(e) => setEditAddress(e.target.value)}
              placeholder="Building, Floor, Room / Street in Barsha Heights"
              className="mt-1 text-[17px] font-medium leading-[22px] text-[#32433B] placeholder:text-[#9CA3AF] placeholder:font-normal bg-[#F4F6F3] px-3 py-1.5 rounded-[12px] outline-none border border-[#1BB29E]/40 focus:border-[#1BB29E] focus:ring-2 focus:ring-[#1BB29E]/20 transition-all"
            />
          ) : (
            <span
              className={`mt-0.5 text-[18px] font-medium leading-[22px] ${
                profile.address ? "text-[#32433B]" : "text-[#9CA3AF] font-normal"
              }`}
            >
              {profile.address || "Not added yet"}
            </span>
          )}
        </div>
      </section>

      {hasSavedDetails && (
        <div className="relative z-10 mt-4 flex justify-center">
          <button
            type="button"
            onClick={handleClearDetails}
            className="text-[13.5px] font-medium text-[#6B7280] hover:text-[#DC2626] underline-offset-4 hover:underline px-3 py-1.5 rounded-full transition-colors cursor-pointer"
          >
            Clear Saved Details
          </button>
        </div>
      )}

      <FloatingBottomNav activeTabOverride="account" />
    </div>
  );
}
