"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good Morning,";
  if (hour >= 12 && hour < 17) return "Good Afternoon,";
  return "Good Evening,";
}

export default function StatusHeader() {
  const [isOpen, setIsOpen] = useState(true);
  const [storeName, setStoreName] = useState("COCO N CURRY");
  const [isLoading, setIsLoading] = useState(true);
  const [isToggling, setIsToggling] = useState(false);
  const [greeting, setGreeting] = useState("Good Evening,");

  useEffect(() => {
    setGreeting(getTimeGreeting());
    let active = true;

    apiFetch("/store")
      .then((data) => {
        if (!active || !data?.store) return;
        setIsOpen(Boolean(data.store.isOpen));
        if (data.store.storeName) {
          setStoreName(data.store.storeName);
        }
      })
      .catch(() => {
        // Keep fallback UI state if request fails transiently
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleToggle = async () => {
    if (isToggling) return;
    const nextState = !isOpen;
    setIsOpen(nextState);
    setIsToggling(true);

    try {
      const res = await apiFetch("/store/status", {
        method: "PATCH",
        body: JSON.stringify({ isOpen: nextState }),
      });
      if (typeof res.isOpen === "boolean") {
        setIsOpen(res.isOpen);
      }
    } catch {
      setIsOpen(!nextState);
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <section className="mt-[20px] md:mt-0 flex items-center justify-between w-full min-h-[75px] md:h-[75px]">
      {/* Left Column */}
      <div className="flex flex-col items-start gap-[3px] min-w-0 pr-2">
        <p className="font-normal text-[18px] leading-[22px] text-black">
          {greeting}
        </p>
        <h1 className="font-semibold text-[24px] leading-[29px] text-black truncate">
          {storeName}
        </h1>
        <p className="font-normal text-[15px] leading-[18px] text-black">
          Here&rsquo;s what&rsquo;s Happening Today
        </p>
      </div>

      {/* Right Column */}
      <div className="flex flex-col items-center gap-[6px] w-[116px] shrink-0">
        <span className="font-normal text-[13px] leading-[16px] text-black text-center">
          Restaurant Status
        </span>

        <button
          type="button"
          role="switch"
          aria-checked={isOpen}
          aria-label="Toggle restaurant status"
          disabled={isLoading || isToggling}
          onClick={handleToggle}
          style={{
            backgroundColor: isOpen ? "#34C759" : "#8E8E93",
            transition: "background-color 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)",
          }}
          className="group relative w-[92px] h-[28px] rounded-[59px] p-[2px] flex items-center cursor-pointer select-none disabled:opacity-75"
        >
          <span
            className={`absolute font-medium text-[13.33px] leading-[18px] tracking-[-0.08px] text-white pointer-events-none ${
              isOpen ? "left-[10px]" : "right-[8px]"
            }`}
          >
            {isOpen ? "Open" : "Closed"}
          </span>

          <span
            style={{
              transition:
                "transform 0.25s cubic-bezier(0.25, 0.1, 0.25, 1), width 0.15s ease",
            }}
            className={`w-[39px] group-active:w-[43px] h-[24px] bg-white rounded-full shadow-xs shrink-0 ${
              isOpen
                ? "translate-x-[49px] group-active:translate-x-[45px]"
                : "translate-x-0"
            }`}
          />
        </button>

        <span className="italic font-normal text-[12px] leading-[15px] text-[#727272] text-center">
          {isLoading ? "Syncing..." : isOpen ? "Menu is Live" : "Menu is Offline"}
        </span>
      </div>
    </section>
  );
}
