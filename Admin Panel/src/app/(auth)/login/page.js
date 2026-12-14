"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { adminAssetPath } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace("/");
    }
  }, [authLoading, isAuthenticated, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace("/");
    } catch (err) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#F4F6F3] flex items-center justify-center p-4">
        <Loader2 className="w-7 h-7 text-[#0088FF] animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F6F3] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[400px] bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_10px_35px_rgba(0,0,0,0.06)] border border-[#E6E6E6]/80 flex flex-col gap-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="h-[52px] flex items-center justify-center">
            <img
              src={adminAssetPath("/images/logo-text.png")}
              alt="COCO N CURRY"
              className="h-[48px] w-auto object-contain"
            />
          </div>
          <div className="mt-1">
            <h1 className="text-[22px] font-semibold tracking-tight text-[#021B17]">
              COCO N CURRY Admin
            </h1>
            <p className="text-[14px] text-[#606060] mt-1">
              Sign in to manage COCO N CURRY menu &amp; live orders
            </p>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="rounded-[16px] bg-[#FF383C]/10 border border-[#FF383C]/25 px-3.5 py-2.5 flex items-start gap-2.5 text-[13px] font-medium text-[#D92D20]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-email"
              className="text-[13px] font-medium text-[#3E3E3E] pl-1"
            >
              Email Address
            </label>
            <div className="h-[46px] px-3.5 rounded-[16px] bg-[#F4F6F3] border border-[#E5E7EB] focus-within:border-[#0088FF] focus-within:bg-white transition-colors flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#727272] shrink-0" />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@eazstore.online"
                className="w-full bg-transparent text-[15px] text-black placeholder:text-black/35 outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-password"
              className="text-[13px] font-medium text-[#3E3E3E] pl-1"
            >
              Password
            </label>
            <div className="h-[46px] px-3.5 rounded-[16px] bg-[#F4F6F3] border border-[#E5E7EB] focus-within:border-[#0088FF] focus-within:bg-white transition-colors flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#727272] shrink-0" />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-transparent text-[15px] text-black placeholder:text-black/35 outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-[#727272] hover:text-black transition-colors cursor-pointer shrink-0"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 w-full h-[46px] rounded-full bg-[#0088FF] hover:bg-[#0077E6] disabled:opacity-60 text-white text-[15px] font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all shadow-[0_4px_14px_rgba(0,136,255,0.22)]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
