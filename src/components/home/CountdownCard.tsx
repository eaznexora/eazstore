"use client";

import React, { useState, useEffect } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export const CountdownCard: React.FC = () => {
  // Live ticking countdown to Ramadan 1, 1448 AH (Feb 8, 2027 at 00:00:00)
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const [currentDate, setCurrentDate] = useState<string>("Nov 21, 2026");
  const [hijriDate, setHijriDate] = useState<string>("Jumada II 11, 1448");
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);

    const target = new Date("2027-02-08T00:00:00");

    const updateCountdownAndDates = () => {
      const now = new Date();

      // Dynamic Countdown calculation
      const diff = Math.max(0, target.getTime() - now.getTime());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });

      // Gregorian Date (e.g. "Nov 21, 2026")
      const gregStr = now.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      setCurrentDate(gregStr);

      // Islamic (Hijri) Date using Intl.DateTimeFormat 'en-US-u-ca-islamic-umalqura'
      try {
        const hijriFormatter = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", {
          month: "long",
          day: "numeric",
          year: "numeric",
        });
        const formattedHijri = hijriFormatter.format(now).replace(/\s*AH\s*$/i, "").trim();
        setHijriDate(formattedHijri);
      } catch {
        setHijriDate("Jumada II 11, 1448");
      }
    };

    updateCountdownAndDates();
    const interval = setInterval(updateCountdownAndDates, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatUnit = (num: number) => String(num).padStart(2, "0");

  return (
    <div
      className="mt-[18px] mx-[16px] p-[10px] flex flex-col gap-[10px] relative select-none"
      style={{
        background:
          "linear-gradient(0deg, rgba(170, 192, 186, 0.21) 0%, rgba(255, 255, 255, 0.21) 100%)",
        border: "1px solid #FFFFFF",
        boxShadow: "0px 3px 4px rgba(0, 0, 0, 0.25), inset 0px 4px 3px #FFFFFF",
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
        borderRadius: "30px",
      }}
    >
      {/* 1. Header: "Time Until Ramadan" */}
      <h2 className="text-[16px] font-normal text-[#32433B] text-center tracking-normal leading-none pt-[4px]">
        Time Until Ramadan
      </h2>

      {/* 4 Timer Boxes (gap: 12px, height: 63px) */}
      <div className="flex items-center gap-[12px] h-[63px] w-full">
        {[
          { label: "Days", val: mounted ? formatUnit(timeLeft.days) : "78" },
          { label: "Hours", val: mounted ? formatUnit(timeLeft.hours) : "11" },
          { label: "Minutes", val: mounted ? formatUnit(timeLeft.minutes) : "24" },
          { label: "Seconds", val: mounted ? formatUnit(timeLeft.seconds) : "06" },
        ].map((unit, idx) => (
          <div
            key={idx}
            className="flex-1 h-full rounded-[17.36px] py-[3px] flex flex-col items-center justify-center"
            style={{
              background:
                "linear-gradient(180deg, #F5F5F5 0%, #EEEFED 65%, #FFFFFF 100%)",
              border: "0.43px solid rgba(0, 0, 0, 0.07)",
              boxShadow:
                "0px 2px 1.82px rgba(0, 0, 0, 0.09), inset 0px 1.74px 2.95px #FFFFFF",
            }}
          >
            <span className="text-[34.7px] font-medium leading-[42px] text-black tracking-tight font-sans">
              {unit.val}
            </span>
            <span className="text-[9.55px] font-medium leading-none text-[rgba(0,0,0,0.63)] mt-[-2px]">
              {unit.label}
            </span>
          </div>
        ))}
      </div>

      {/* 2. Footer Date Row (Dynamic Current Gregorian | Current Hijri) */}
      <div className="h-[28px] px-[25px] flex items-center justify-between">
        <span className="text-[16px] font-normal text-[#32433B] leading-none">
          {currentDate}
        </span>
        <div className="w-[1px] h-[22px] bg-black/60" />
        <span className="text-[16px] font-normal text-[#32433B] leading-none">
          {hijriDate}
        </span>
      </div>
    </div>
  );
};

export default CountdownCard;
