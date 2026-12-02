"use client";

import { useEffect } from "react";

const activeLocks = new Set<symbol>();

/**
 * Reference-counted body scroll lock hook.
 * Locks background page scroll while any modal, alert, or drawer is open,
 * safely handling overlapping/chained modals without premature unlock.
 */
export function useBodyScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (!isLocked) return;

    const token = Symbol("scroll-lock");
    activeLocks.add(token);

    if (activeLocks.size === 1) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    }

    return () => {
      activeLocks.delete(token);
      if (activeLocks.size === 0) {
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
      }
    };
  }, [isLocked]);
}
