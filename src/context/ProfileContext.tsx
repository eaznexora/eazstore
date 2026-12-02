"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface UserProfile {
  name: string;
  phone: string;
  address: string;
}

interface ProfileContextType {
  profile: UserProfile;
  updateProfile: (newProfile: UserProfile) => void;
  isHydrated: boolean;
}

const LOCAL_STORAGE_PROFILE_KEY = "qissa_user_profile";

const DEFAULT_PROFILE: UserProfile = {
  name: "Ameen Sarguroh",
  phone: "+971 50924 1052",
  address: "Greenview 1, 4th floor, Room 406",
};

const ProfileContext = createContext<ProfileContextType>({
  profile: DEFAULT_PROFILE,
  updateProfile: () => {},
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

  const updateProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    try {
      localStorage.setItem(LOCAL_STORAGE_PROFILE_KEY, JSON.stringify(newProfile));
    } catch {
      // ignore storage errors
    }
  };

  return (
    <ProfileContext.Provider value={{ profile, updateProfile, isHydrated }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
