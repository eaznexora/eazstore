"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  apiFetch,
  getStoredToken,
  setStoredToken,
  clearStoredToken,
} from "@/lib/api";

const AuthContext = createContext({
  admin: null,
  isLoading: true,
  isAuthenticated: false,
  login: async () => {},
  logout: async () => {},
  refreshUser: async () => {},
  updateAdminState: () => {},
});

export function AuthProvider({ children }) {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setAdmin(null);
      setIsLoading(false);
      return null;
    }

    try {
      const data = await apiFetch("/auth/me", { skipAuthRedirect: true });
      setAdmin(data.admin || null);
      return data.admin || null;
    } catch {
      clearStoredToken();
      setAdmin(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email, password) => {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      skipAuthRedirect: true,
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      setStoredToken(data.token);
    }
    setAdmin(data.admin || null);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", {
        method: "POST",
        skipAuthRedirect: true,
      });
    } catch {
      // Ignore network errors on logout
    } finally {
      clearStoredToken();
      setAdmin(null);
      router.replace("/login");
    }
  }, [router]);

  const updateAdminState = useCallback((nextAdmin) => {
    if (nextAdmin) {
      setAdmin((prev) => ({ ...(prev || {}), ...nextAdmin }));
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        isLoading,
        isAuthenticated: Boolean(admin),
        login,
        logout,
        refreshUser,
        updateAdminState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
