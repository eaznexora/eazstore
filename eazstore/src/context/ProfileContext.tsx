"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { storeFetch } from "@/lib/api";

export interface UserProfile {
  name: string;
  phone: string;
  address: string;
}

interface BackendCustomerResponse {
  customer: {
    id: string;
    name: string;
    phone: string;
    deliveryAddress: string;
  } | null;
}

interface ProfileContextType {
  profile: UserProfile;
  updateProfile: (newProfile: UserProfile) => void;
  saveProfileToBackend: (newProfile: UserProfile) => Promise<UserProfile | null>;
  syncProfileFromPhone: (phone: string) => Promise<UserProfile | null>;
  clearProfile: () => void;
  isHydrated: boolean;
}

const LOCAL_STORAGE_PROFILE_KEY = "qissa_user_profile";

const DEFAULT_PROFILE: UserProfile = {
  name: "",
  phone: "",
  address: "",
};

const ProfileContext = createContext<ProfileContextType>({
  profile: DEFAULT_PROFILE,
  updateProfile: () => {},
  saveProfileToBackend: async () => null,
  syncProfileFromPhone: async () => null,
  clearProfile: () => {},
  isHydrated: false,
});

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_PROFILE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setProfile({
            name: parsed.name ?? "",
            phone: parsed.phone ?? "",
            address: parsed.address ?? "",
          });
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const updateProfile = useCallback((newProfile: UserProfile) => {
    setProfile(newProfile);
    try {
      localStorage.setItem(
        LOCAL_STORAGE_PROFILE_KEY,
        JSON.stringify(newProfile)
      );
    } catch {
      // ignore storage errors
    }
  }, []);

  const syncProfileFromPhone = useCallback(
    async (phone: string): Promise<UserProfile | null> => {
      const digits = String(phone || "").replace(/[^0-9]/g, "");
      if (digits.length < 7) return null;

      try {
        const res = await storeFetch<BackendCustomerResponse>(
          `/customers/profile?phone=${encodeURIComponent(phone)}`
        );
        if (!res?.customer) return null;

        const fetched: UserProfile = {
          name: res.customer.name || "",
          phone: res.customer.phone || phone,
          address: res.customer.deliveryAddress || "",
        };
        return fetched;
      } catch {
        return null;
      }
    },
    []
  );

  const saveProfileToBackend = useCallback(
    async (newProfile: UserProfile): Promise<UserProfile | null> => {
      updateProfile(newProfile);

      const digits = String(newProfile.phone || "").replace(/[^0-9]/g, "");
      if (digits.length < 7) {
        return newProfile;
      }

      try {
        const res = await storeFetch<BackendCustomerResponse>(
          "/customers/profile",
          {
            method: "PUT",
            body: JSON.stringify({
              name: newProfile.name,
              phone: newProfile.phone,
              deliveryAddress: newProfile.address,
            }),
          }
        );

        if (res?.customer) {
          const synced: UserProfile = {
            name: res.customer.name || newProfile.name,
            phone: newProfile.phone,
            address: res.customer.deliveryAddress || newProfile.address,
          };
          updateProfile(synced);
          return synced;
        }
      } catch {
        // Keep localStorage save even if backend is temporarily unreachable
      }
      return newProfile;
    },
    [updateProfile]
  );

  const clearProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    try {
      localStorage.removeItem(LOCAL_STORAGE_PROFILE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        updateProfile,
        saveProfileToBackend,
        syncProfileFromPhone,
        clearProfile,
        isHydrated,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
