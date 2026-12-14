"use client";

import { useState, useEffect, useMemo } from "react";
import { apiFetch } from "@/lib/api";

function buildSmoothPath(points, yKey) {
  if (!points.length) return "";
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0][yKey]}`;
  }
  let d = `M ${points[0].x} ${points[0][yKey]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0[yKey]}, ${cx} ${p1[yKey]}, ${p1.x} ${p1[yKey]}`;
  }
  return d;
}

function formatShortDate(isoDate) {
  if (!isoDate) return "";
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function RevenueChart({ range = "30d", refreshKey = 0 }) {
  const [series, setSeries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    apiFetch(`/analytics/charts?range=${encodeURIComponent(range)}`)
      .then((data) => {
        if (!active) return;
        const raw = Array.isArray(data.dailySeries) ? data.dailySeries : [];
        setSeries(raw);
        setActiveIndex(raw.length > 0 ? raw.length - 1 : 0);
      })
      .catch(() => {
        if (active) setSeries([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [range, refreshKey]);

  const chartPoints = useMemo(() => {
    if (!series.length) return [];
    const maxRev = Math.max(...series.map((d) => d.revenue || 0), 1);
    const maxOrd = Math.max(...series.map((d) => d.orders || 0), 1);
    const leftX = 24;
    const rightX = 355;
    const topY = 18;
    const bottomY = 110;
    const spanY = bottomY - topY;

    return series.map((pt, idx) => {
      const x =
        series.length === 1
          ? (leftX + rightX) / 2
          : leftX + (idx / (series.length - 1)) * (rightX - leftX);
      const ry = bottomY - ((pt.revenue || 0) / maxRev) * spanY;
      const oy = bottomY - ((pt.orders || 0) / maxOrd) * (spanY * 0.85);

      return {
        label: formatShortDate(pt.date),
        revenue: pt.revenue || 0,
        orders: pt.orders || 0,
        x: Math.round(x * 10) / 10,
        ry: Math.round(ry * 10) / 10,
        oy: Math.round(oy * 10) / 10,
      };
    });
  }, [series]);

  const safeIdx =
    chartPoints.length > 0 ? Math.min(activeIndex, chartPoints.length - 1) : 0;
  const activePoint = chartPoints[safeIdx];

  const revenueLine = buildSmoothPath(chartPoints, "ry");
  const ordersLine = buildSmoothPath(chartPoints, "oy");
  const revenueArea =
    chartPoints.length > 1
      ? `${revenueLine} L ${chartPoints[chartPoints.length - 1].x} 122 L ${chartPoints[0].x} 122 Z`
      : "";
  const ordersArea =
    chartPoints.length > 1
      ? `${ordersLine} L ${chartPoints[chartPoints.length - 1].x} 122 L ${chartPoints[0].x} 122 Z`
      : "";

  return (
    <div className="w-full h-[151px] md:h-[229px] bg-[#FFFFFF] md:bg-[#FAFAFA] md:border md:border-neutral-100 rounded-[25px] overflow-hidden relative px-2 md:px-4 pt-2 md:pt-3 pb-1 md:pb-2 flex flex-col justify-between">
      {/* Legend & Active Tooltip */}
      <div className="flex items-center justify-between px-2.5 text-[10px] text-neutral-500">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#34C759]" />
            Revenue
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#E3D255]" />
            Orders
          </span>
        </div>
        <span className="font-medium text-neutral-800 truncate">
          {activePoint
            ? `${activePoint.label}: AED ${activePoint.revenue.toLocaleString()} · ${activePoint.orders} orders`
            : isLoading
              ? "Loading chart..."
              : "No orders in period"}
        </span>
      </div>

      {chartPoints.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-[12px] text-neutral-400">
          {isLoading
            ? "Fetching revenue & order trends..."
            : "Chart data will appear once orders are placed."}
        </div>
      ) : (
        <svg
          viewBox="0 0 379 132"
          className="w-full h-[126px] md:h-[188px] select-none"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34C759" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#34C759" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E3D255" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#E3D255" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[28, 58, 88, 118].map((y) => (
            <line
              key={y}
              x1="14"
              y1={y}
              x2="366"
              y2={y}
              stroke="#F1F3F1"
              strokeWidth="1"
            />
          ))}

          {revenueArea && <path d={revenueArea} fill="url(#revGrad)" />}
          {ordersArea && <path d={ordersArea} fill="url(#ordGrad)" />}

          {chartPoints.length > 1 && (
            <>
              <path
                d={revenueLine}
                fill="none"
                stroke="#34C759"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d={ordersLine}
                fill="none"
                stroke="#E3D255"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}

          {activePoint && (
            <line
              x1={activePoint.x}
              y1="14"
              x2={activePoint.x}
              y2="120"
              stroke="#E5E7EB"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          )}

          {chartPoints.map((pt, idx) => {
            const isSelected = idx === safeIdx;
            const showLabel =
              chartPoints.length <= 7 ||
              idx === 0 ||
              idx === chartPoints.length - 1 ||
              idx % Math.ceil(chartPoints.length / 6) === 0;

            return (
              <g
                key={`${pt.label}-${idx}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.ry}
                  r={isSelected ? 4.5 : 2.5}
                  fill={isSelected ? "#34C759" : "#FFFFFF"}
                  stroke="#34C759"
                  strokeWidth="2"
                />
                <circle
                  cx={pt.x}
                  cy={pt.oy}
                  r={isSelected ? 4 : 2}
                  fill={isSelected ? "#E3D255" : "#FFFFFF"}
                  stroke="#E3D255"
                  strokeWidth="1.75"
                />
                <rect
                  x={pt.x - 16}
                  y="10"
                  width="32"
                  height="115"
                  fill="transparent"
                />
                {(showLabel || isSelected) && (
                  <text
                    x={pt.x}
                    y="130"
                    textAnchor="middle"
                    fontSize="9"
                    fill={isSelected ? "#111827" : "#9CA3AF"}
                    fontWeight={isSelected ? "600" : "400"}
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
