"use client";

import React, { useRef, useState, useCallback } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export interface LiquidGlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "cream" | "emerald" | "gold" | "pill" | "neutral";
  interactive?: boolean;
  withGlint?: boolean;
  refractiveBorder?: boolean;
  as?: React.ElementType;
}

export const LiquidGlassCard: React.FC<LiquidGlassCardProps> = ({
  children,
  className,
  variant = "cream",
  interactive = false,
  withGlint = true,
  refractiveBorder = true,
  as: Component = "div",
  onMouseMove,
  onMouseLeave,
  style,
  ...props
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!withGlint || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setMousePos({ x, y, active: true });
      if (onMouseMove) onMouseMove(e);
    },
    [withGlint, onMouseMove]
  );

  const handleMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      setMousePos((prev) => ({ ...prev, active: false }));
      if (onMouseLeave) onMouseLeave(e);
    },
    [onMouseLeave]
  );

  const variantStyles = {
    cream:
      "bg-white/85 text-[#142B23] border border-[#E5EAE6] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.85),0_12px_32px_-6px_rgba(11,59,43,0.08)]",
    emerald:
      "bg-gradient-to-b from-[#124E3B]/92 to-[#0B3B2B]/95 text-white border border-emerald-600/35 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.3),0_16px_36px_-8px_rgba(6,31,23,0.45)]",
    gold:
      "bg-gradient-to-b from-[#F9F5EB]/90 to-[#F2E8D5]/80 text-[#3A2D13] border border-[#D4AF37]/40 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.9),0_12px_28px_-6px_rgba(212,175,55,0.18)]",
    pill:
      "bg-white/80 text-[#0B3B2B] border border-[#E5EAE6] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_16px_rgba(11,59,43,0.06)] rounded-full",
    neutral:
      "bg-[#F6F7F4]/90 text-[#123126] border border-[#E0E7E2] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.7),0_8px_20px_rgba(11,59,43,0.05)]",
  };

  return (
    <Component
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        ...style,
      }}
      className={cn(
        "relative overflow-hidden backdrop-blur-[24px] backdrop-saturate-[180%] transition-all duration-300 transform-gpu",
        refractiveBorder && "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-white/40",
        interactive && "cursor-pointer hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {/* Specular pointer glint highlight */}
      {withGlint && (
        <div
          className={cn(
            "pointer-events-none absolute -inset-px transition-opacity duration-500 rounded-[inherit]",
            mousePos.active ? "opacity-100" : "opacity-0"
          )}
          style={{
            background:
              variant === "emerald"
                ? `radial-gradient(400px circle at ${mousePos.x}% ${mousePos.y}%, rgba(255, 255, 255, 0.16), transparent 70%)`
                : `radial-gradient(350px circle at ${mousePos.x}% ${mousePos.y}%, rgba(255, 255, 255, 0.45), transparent 60%)`,
          }}
          aria-hidden="true"
        />
      )}

      {/* Optical top-rim bevel highlight for liquid refraction feel */}
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-[1.5px] rounded-t-[inherit]",
          variant === "emerald"
            ? "bg-gradient-to-r from-transparent via-white/40 to-transparent"
            : "bg-gradient-to-r from-transparent via-white/90 to-transparent"
        )}
        aria-hidden="true"
      />

      {/* Content wrapper */}
      <div className="relative z-10 w-full">{children}</div>
    </Component>
  );
};

export default LiquidGlassCard;
