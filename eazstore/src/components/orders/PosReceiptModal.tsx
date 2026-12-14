"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Download,
  Printer,
  ReceiptText,
  RotateCcw,
  X,
} from "lucide-react";

export interface PosReceiptAddon {
  title: string;
  price: number;
}

export interface PosReceiptItem {
  menuItemId?: string | { _id?: string; imageUrl?: string; slug?: string };
  title: string;
  unitPrice: number;
  quantity: number;
  selectedAddons?: PosReceiptAddon[];
  itemTotal: number;
}

export interface PosReceiptOrder {
  _id: string;
  orderNumber: number;
  customerName?: string;
  customerPhone?: string;
  status: "pending" | "accepted" | "overdue" | "completed" | "cancelled";
  issueReported?: boolean;
  issueNote?: string;
  items: PosReceiptItem[];
  subtotal: number;
  discount: number;
  finalTotal: number;
  deliveryAddress?: string;
  note?: string;
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
}

interface PosReceiptModalProps {
  isOpen: boolean;
  order: PosReceiptOrder | null;
  onClose: () => void;
  onReorder?: (order: PosReceiptOrder) => void;
  storeName?: string;
  storeAddress?: string;
  storePhone?: string;
}

function formatReceiptDateTime(iso?: string): string {
  if (!iso) return "N/A";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusBadgeStyle(status: PosReceiptOrder["status"]) {
  switch (status) {
    case "completed":
      return {
        label: "COMPLETED",
        className: "bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]",
      };
    case "accepted":
      return {
        label: "ACCEPTED",
        className: "bg-[#E0F2FE] text-[#075985] border border-[#7DD3FC]",
      };
    case "overdue":
      return {
        label: "OVERDUE",
        className: "bg-[#FFEDD5] text-[#9A3412] border border-[#FDBA74]",
      };
    case "cancelled":
      return {
        label: "CANCELLED",
        className: "bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5]",
      };
    case "pending":
    default:
      return {
        label: "PENDING",
        className: "bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D]",
      };
  }
}

function escapeHtml(text: unknown): string {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildPrintHtml(
  order: PosReceiptOrder,
  store: { name: string; address: string; phone: string }
): string {
  const items = Array.isArray(order.items) ? order.items : [];
  const statusLabel = getStatusBadgeStyle(order.status).label;
  const formattedDate = formatReceiptDateTime(order.createdAt);

  const itemRows = items
    .map((item) => {
      const unitRate = Number(item.unitPrice ?? 0);
      const lineTotal = Number(
        item.itemTotal ?? unitRate * (item.quantity || 1)
      );
      const addonsHtml =
        Array.isArray(item.selectedAddons) && item.selectedAddons.length > 0
          ? item.selectedAddons
              .map(
                (addon) => `
                  <tr class="addon-row">
                    <td colspan="3">+ ${escapeHtml(addon.title)} x1</td>
                    <td class="num">+${Number(addon.price || 0)}</td>
                  </tr>
                `
              )
              .join("")
          : "";

      return `
        <tr>
          <td class="item-name">${escapeHtml(item.title)}</td>
          <td class="num">${Number(item.quantity || 1)}</td>
          <td class="num">${unitRate}</td>
          <td class="num">${lineTotal}</td>
        </tr>
        ${addonsHtml}
      `;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>CocoNCurry-Receipt-${escapeHtml(order.orderNumber)}</title>
  <style>
    @page { size: 80mm auto; margin: 4mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 12px;
      font-family: "Courier New", Courier, monospace;
      color: #111827;
      background: #ffffff;
      font-size: 12px;
      line-height: 1.4;
    }
    .receipt { width: 100%; max-width: 76mm; margin: 0 auto; }
    .center { text-align: center; }
    .store-name { font-size: 16px; font-weight: 700; letter-spacing: 0.5px; margin: 0 0 2px; }
    .muted { color: #4B5563; font-size: 11px; margin: 0; }
    .invoice-tag {
      margin: 8px 0 4px;
      padding: 4px 0;
      border-top: 1px dashed #9CA3AF;
      border-bottom: 1px dashed #9CA3AF;
      font-weight: 700;
      letter-spacing: 1px;
      font-size: 12px;
    }
    .meta-grid { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 11px; }
    .meta-grid td { padding: 2px 0; vertical-align: top; }
    .meta-grid td.val { text-align: right; font-weight: 700; }
    .section-box { border-top: 1px dashed #9CA3AF; padding: 7px 0; font-size: 11px; }
    .section-title { font-weight: 700; text-transform: uppercase; margin-bottom: 3px; }
    table.items {
      width: 100%;
      border-collapse: collapse;
      border-top: 1px dashed #9CA3AF;
      border-bottom: 1px dashed #9CA3AF;
      margin: 6px 0;
    }
    table.items th {
      text-align: left;
      font-size: 10.5px;
      padding: 5px 2px;
      border-bottom: 1px dashed #9CA3AF;
    }
    table.items th.num, table.items td.num { text-align: right; white-space: nowrap; }
    table.items td { padding: 5px 2px; vertical-align: top; font-size: 11.5px; }
    table.items td.item-name { font-weight: 700; }
    table.items tr.addon-row td { padding: 1px 2px 4px 10px; font-size: 10.5px; color: #374151; }
    .totals { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 12px; }
    .totals td { padding: 2px 0; }
    .totals td.val { text-align: right; font-weight: 700; }
    .grand td {
      border-top: 1px dashed #111827;
      border-bottom: 1px dashed #111827;
      padding: 6px 0;
      font-size: 14px;
      font-weight: 700;
    }
    .ref-bar { margin-top: 10px; text-align: center; font-size: 12px; font-weight: 700; letter-spacing: 1.5px; }
    .thanks { margin-top: 6px; text-align: center; font-size: 10.5px; color: #4B5563; }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="center">
      <p class="store-name">${escapeHtml(store.name)}</p>
      <p class="muted">${escapeHtml(store.address)}</p>
      <p class="muted">Tel: ${escapeHtml(store.phone)}</p>
      <div class="invoice-tag">ORDER RECEIPT / TAX INVOICE</div>
    </div>

    <table class="meta-grid">
      <tr><td>Order No:</td><td class="val">#${escapeHtml(order.orderNumber)}</td></tr>
      <tr><td>Date & Time:</td><td class="val">${escapeHtml(formattedDate)}</td></tr>
      <tr><td>Status:</td><td class="val">${escapeHtml(statusLabel)}</td></tr>
      <tr><td>Order Type:</td><td class="val">Delivery</td></tr>
      <tr><td>Payment:</td><td class="val">Pay on Delivery</td></tr>
    </table>

    <div class="section-box">
      <div class="section-title">Customer Details</div>
      <div>Name: ${escapeHtml(order.customerName || "Guest Customer")}</div>
      <div>Phone: ${escapeHtml(order.customerPhone || "N/A")}</div>
      <div>Address: ${escapeHtml(order.deliveryAddress || "N/A")}</div>
      ${order.note ? `<div>Note: ${escapeHtml(order.note)}</div>` : ""}
    </div>

    <table class="items">
      <thead>
        <tr>
          <th>ITEM</th>
          <th class="num">QTY</th>
          <th class="num">PRICE</th>
          <th class="num">TOTAL</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <table class="totals">
      <tr><td>Subtotal</td><td class="val">${Number(order.subtotal || 0)} AED</td></tr>
      <tr><td>Discount</td><td class="val">${
        Number(order.discount || 0) > 0
          ? `-${Number(order.discount)} AED`
          : "0 AED"
      }</td></tr>
      <tr><td>Delivery Fee</td><td class="val">FREE</td></tr>
      <tr class="grand"><td>GRAND TOTAL</td><td class="val">${Number(
        order.finalTotal || 0
      )} AED</td></tr>
    </table>

    <div class="ref-bar">*COCONCURRY-${escapeHtml(order.orderNumber)}*</div>
    <p class="thanks">Thank you for ordering with COCO N CURRY</p>
  </div>
</body>
</html>`;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = String(text || "").split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [""];
}

function generateReceiptPngBlob(
  order: PosReceiptOrder,
  store: { name: string; address: string; phone: string }
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      const items = Array.isArray(order.items) ? order.items : [];
      const width = 760;
      const padX = 48;
      const contentWidth = width - padX * 2;
      const scale = 2;

      const measureCanvas = document.createElement("canvas");
      const mCtx = measureCanvas.getContext("2d");
      if (!mCtx) {
        reject(new Error("Canvas unavailable"));
        return;
      }

      mCtx.font = "18px 'Courier New', monospace";
      const addressLines = wrapTextLines(
        mCtx,
        `Address: ${order.deliveryAddress || "N/A"}`,
        contentWidth
      );
      const noteLines = order.note
        ? wrapTextLines(mCtx, `Note: ${order.note}`, contentWidth)
        : [];

      let totalLinesHeight = 0;
      items.forEach((item) => {
        mCtx.font = "bold 20px 'Courier New', monospace";
        const titleLines = wrapTextLines(mCtx, item.title || "Item", 320);
        totalLinesHeight += Math.max(30, titleLines.length * 24) + 12;
        if (
          Array.isArray(item.selectedAddons) &&
          item.selectedAddons.length > 0
        ) {
          totalLinesHeight += item.selectedAddons.length * 24;
        }
      });

      const height =
        430 +
        addressLines.length * 24 +
        noteLines.length * 24 +
        totalLinesHeight +
        240;

      const canvas = document.createElement("canvas");
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context unavailable"));
        return;
      }

      ctx.scale(scale, scale);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "#32433B";
      ctx.fillRect(0, 0, width, 16);

      let y = 62;
      const drawDashedLine = (yPos: number) => {
        ctx.save();
        ctx.strokeStyle = "#9CA3AF";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(padX, yPos);
        ctx.lineTo(width - padX, yPos);
        ctx.stroke();
        ctx.restore();
      };

      const drawPair = (
        left: string,
        right: string,
        yPos: number,
        isBold = false,
        color = "#111827"
      ) => {
        ctx.fillStyle = color;
        ctx.font = `${isBold ? "bold " : ""}19px 'Courier New', monospace`;
        ctx.textAlign = "left";
        ctx.fillText(left, padX, yPos);
        ctx.textAlign = "right";
        ctx.fillText(right, width - padX, yPos);
        ctx.textAlign = "left";
      };

      ctx.fillStyle = "#021B17";
      ctx.font = "bold 30px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(store.name.toUpperCase(), width / 2, y);
      y += 28;

      ctx.fillStyle = "#4B5563";
      ctx.font = "18px 'Courier New', monospace";
      ctx.fillText(store.address, width / 2, y);
      y += 24;
      ctx.fillText(`Tel: ${store.phone}`, width / 2, y);
      y += 26;

      drawDashedLine(y);
      y += 28;

      ctx.fillStyle = "#111827";
      ctx.font = "bold 20px 'Courier New', monospace";
      ctx.fillText("ORDER RECEIPT / TAX INVOICE", width / 2, y);
      y += 18;
      ctx.textAlign = "left";
      drawDashedLine(y);
      y += 30;

      const statusText = getStatusBadgeStyle(order.status).label;
      drawPair("Order No:", `#${order.orderNumber}`, y, true);
      y += 26;
      drawPair("Date & Time:", formatReceiptDateTime(order.createdAt), y);
      y += 26;
      drawPair("Status:", statusText, y, true);
      y += 26;
      drawPair("Order Type:", "Delivery", y);
      y += 26;
      drawPair("Payment Method:", "Pay on Delivery", y);
      y += 20;

      drawDashedLine(y);
      y += 28;

      ctx.fillStyle = "#111827";
      ctx.font = "bold 18px 'Courier New', monospace";
      ctx.fillText("CUSTOMER DETAILS", padX, y);
      y += 26;

      ctx.font = "18px 'Courier New', monospace";
      ctx.fillStyle = "#374151";
      ctx.fillText(`Name: ${order.customerName || "Guest Customer"}`, padX, y);
      y += 24;
      ctx.fillText(`Phone: ${order.customerPhone || "N/A"}`, padX, y);
      y += 24;

      addressLines.forEach((line) => {
        ctx.fillText(line, padX, y);
        y += 24;
      });
      noteLines.forEach((line) => {
        ctx.fillText(line, padX, y);
        y += 24;
      });

      y += 8;
      drawDashedLine(y);
      y += 26;

      ctx.fillStyle = "#111827";
      ctx.font = "bold 17px 'Courier New', monospace";
      ctx.fillText("ITEM", padX, y);
      ctx.textAlign = "right";
      ctx.fillText("QTY", padX + 410, y);
      ctx.fillText("PRICE", padX + 530, y);
      ctx.fillText("TOTAL", width - padX, y);
      ctx.textAlign = "left";
      y += 14;
      drawDashedLine(y);
      y += 28;

      items.forEach((item) => {
        const unitRate = Number(item.unitPrice ?? 0);
        const lineTotal = Number(
          item.itemTotal ?? unitRate * (item.quantity || 1)
        );
        ctx.fillStyle = "#111827";
        ctx.font = "bold 19px 'Courier New', monospace";
        const titleLines = wrapTextLines(mCtx, item.title || "Item", 320);

        titleLines.forEach((tLine, idx) => {
          ctx.textAlign = "left";
          ctx.fillText(tLine, padX, y);
          if (idx === 0) {
            ctx.textAlign = "right";
            ctx.fillText(String(item.quantity || 1), padX + 410, y);
            ctx.fillText(`${unitRate}`, padX + 530, y);
            ctx.fillText(`${lineTotal}`, width - padX, y);
          }
          y += 24;
        });

        ctx.textAlign = "left";
        if (
          Array.isArray(item.selectedAddons) &&
          item.selectedAddons.length > 0
        ) {
          ctx.fillStyle = "#4B5563";
          ctx.font = "17px 'Courier New', monospace";
          item.selectedAddons.forEach((addon) => {
            ctx.fillText(`  + ${addon.title} x1`, padX, y);
            ctx.textAlign = "right";
            ctx.fillText(`+${Number(addon.price || 0)}`, width - padX, y);
            ctx.textAlign = "left";
            y += 22;
          });
        }
        y += 10;
      });

      drawDashedLine(y);
      y += 30;

      drawPair("Subtotal", `${Number(order.subtotal || 0)} AED`, y);
      y += 28;
      const discountVal = Number(order.discount || 0);
      drawPair(
        "Discount",
        discountVal > 0 ? `-${discountVal} AED` : "0 AED",
        y,
        discountVal > 0,
        discountVal > 0 ? "#016766" : "#111827"
      );
      y += 28;
      drawPair("Delivery Fee", "FREE", y);
      y += 20;

      drawDashedLine(y);
      y += 34;

      ctx.fillStyle = "#021B17";
      ctx.font = "bold 26px 'Courier New', monospace";
      ctx.textAlign = "left";
      ctx.fillText("GRAND TOTAL", padX, y);
      ctx.textAlign = "right";
      ctx.fillText(`${Number(order.finalTotal || 0)} AED`, width - padX, y);
      y += 22;

      drawDashedLine(y);
      y += 38;

      ctx.textAlign = "center";
      ctx.fillStyle = "#111827";
      ctx.font = "bold 20px 'Courier New', monospace";
      ctx.fillText(`*COCONCURRY-${order.orderNumber}*`, width / 2, y);
      y += 28;

      ctx.fillStyle = "#6B7280";
      ctx.font = "16px 'Courier New', monospace";
      ctx.fillText(
        "Thank you for ordering with COCO N CURRY",
        width / 2,
        y
      );

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("Could not render PNG"));
          return;
        }
        resolve(blob);
      }, "image/png");
    } catch (err) {
      reject(err);
    }
  });
}

export default function PosReceiptModal({
  isOpen,
  order,
  onClose,
  onReorder,
  storeName = "COCO N CURRY",
  storeAddress = "Barsha Heights, Dubai, UAE",
  storePhone = "+971 54 424 3690",
}: PosReceiptModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen || !order) return null;

  const store = {
    name: storeName,
    address: storeAddress,
    phone: storePhone,
  };

  const items = Array.isArray(order.items) ? order.items : [];
  const statusBadge = getStatusBadgeStyle(order.status);

  const handlePrintReceipt = () => {
    const html = buildPrintHtml(order, store);
    const popup = window.open("", "_blank", "width=420,height=720");

    if (popup) {
      popup.document.open();
      popup.document.write(html);
      popup.document.close();
      popup.focus();
      setTimeout(() => {
        popup.print();
      }, 250);
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1000);
      }, 250);
    }
  };

  const handleDownloadBill = async () => {
    setIsDownloading(true);
    try {
      const blob = await generateReceiptPngBlob(order, store);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `CocoNCurry-Receipt-${order.orderNumber}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Tax Invoice for Order ${order.orderNumber}`}
        className="w-full sm:max-w-[420px] bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Top Modal Header */}
        <div className="bg-[#32433B] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
              <ReceiptText className="w-5 h-5 text-[#71E1CC]" />
            </div>
            <div>
              <h3 className="text-[16px] font-semibold leading-tight">
                POS Order Receipt
              </h3>
              <p className="text-[11.5px] text-white/75">
                Invoice #{order.orderNumber}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Thermal Receipt Paper Surface */}
        <div className="p-4 sm:p-5 overflow-y-auto bg-[#F8FAF8]">
          {(order.status === "cancelled" ||
            order.issueReported ||
            order.issueNote) && (
            <div className="mb-3 px-3.5 py-2.5 rounded-[14px] bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[12px] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
              <div>
                <p className="font-semibold">Status Note</p>
                <p>{order.issueNote || "Order cancelled by restaurant."}</p>
              </div>
            </div>
          )}

          <div className="bg-white border border-dashed border-neutral-300 rounded-[14px] p-4 sm:p-5 shadow-xs font-mono text-[12px] text-[#111827] space-y-3.5">
            {/* Store Header */}
            <div className="text-center space-y-1">
              <div className="flex items-center justify-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/coco-n-curry/images/logo-text.png"
                  alt={store.name}
                  className="h-7 w-auto object-contain"
                />
              </div>
              <p className="text-[11px] text-neutral-600">{store.address}</p>
              <p className="text-[11px] text-neutral-600">Tel: {store.phone}</p>
              <div className="mt-2 py-1.5 border-y border-dashed border-neutral-300 text-[11px] font-bold tracking-widest uppercase text-neutral-800">
                ORDER RECEIPT / TAX INVOICE
              </div>
            </div>

            {/* Order Meta Grid */}
            <div className="grid grid-cols-2 gap-y-1.5 text-[11.5px]">
              <span className="text-neutral-500">Order No:</span>
              <span className="text-right font-bold">#{order.orderNumber}</span>

              <span className="text-neutral-500">Date &amp; Time:</span>
              <span className="text-right font-semibold">
                {formatReceiptDateTime(order.createdAt)}
              </span>

              <span className="text-neutral-500">Status:</span>
              <span className="text-right">
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-sans font-bold ${statusBadge.className}`}
                >
                  {statusBadge.label}
                </span>
              </span>

              <span className="text-neutral-500">Order Type:</span>
              <span className="text-right font-semibold">Delivery</span>

              <span className="text-neutral-500">Payment:</span>
              <span className="text-right font-semibold">Pay on Delivery</span>
            </div>

            {/* Customer Block */}
            <div className="border-t border-dashed border-neutral-300 pt-2.5 space-y-1 text-[11.5px]">
              <p className="font-bold uppercase text-[10.5px] tracking-wider text-neutral-500">
                Customer Details
              </p>
              <p>
                <span className="text-neutral-500">Name:</span>{" "}
                <span className="font-semibold">
                  {order.customerName || "Guest Customer"}
                </span>
              </p>
              <p>
                <span className="text-neutral-500">Phone:</span>{" "}
                <span className="font-semibold">
                  {order.customerPhone || "N/A"}
                </span>
              </p>
              <p className="break-words">
                <span className="text-neutral-500">Address:</span>{" "}
                <span>{order.deliveryAddress || "N/A"}</span>
              </p>
              {order.note && (
                <p className="italic text-neutral-700">
                  <span className="not-italic text-neutral-500">Note:</span>{" "}
                  {order.note}
                </p>
              )}
            </div>

            {/* POS Line Items Table */}
            <div className="border-y border-dashed border-neutral-300 py-2">
              <table className="w-full border-collapse text-[11.5px]">
                <thead>
                  <tr className="border-b border-dashed border-neutral-300 text-neutral-500 text-[10.5px]">
                    <th className="text-left pb-1.5 font-bold">ITEM</th>
                    <th className="text-right pb-1.5 font-bold w-9">QTY</th>
                    <th className="text-right pb-1.5 font-bold w-12">PRICE</th>
                    <th className="text-right pb-1.5 font-bold w-14">TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, idx) => {
                    const unitRate = Number(it.unitPrice ?? 0);
                    const lineTotal = Number(
                      it.itemTotal ?? unitRate * (it.quantity || 1)
                    );
                    return (
                      <tr key={`cust-pos-item-${idx}`} className="align-top">
                        <td className="py-1.5 pr-2 font-semibold text-[#111827]">
                          <div>{it.title}</div>
                          {Array.isArray(it.selectedAddons) &&
                            it.selectedAddons.length > 0 && (
                              <div className="pl-2.5 mt-0.5 space-y-0.5 font-normal text-[10.5px] text-neutral-600">
                                {it.selectedAddons.map((addon, aIdx) => (
                                  <div
                                    key={`cust-pos-addon-${idx}-${aIdx}`}
                                    className="flex justify-between gap-2"
                                  >
                                    <span>+ {addon.title} x1</span>
                                    <span>+{Number(addon.price || 0)}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                        </td>
                        <td className="py-1.5 text-right">{it.quantity || 1}</td>
                        <td className="py-1.5 text-right">{unitRate}</td>
                        <td className="py-1.5 text-right font-semibold">
                          {lineTotal}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-1.5 text-[11.5px]">
              <div className="flex justify-between">
                <span className="text-neutral-600">Subtotal</span>
                <span className="font-semibold">
                  {Number(order.subtotal || 0)} AED
                </span>
              </div>
              <div
                className={`flex justify-between ${
                  Number(order.discount || 0) > 0
                    ? "text-[#016766] font-bold"
                    : "text-neutral-600"
                }`}
              >
                <span>Discount</span>
                <span>
                  {Number(order.discount || 0) > 0
                    ? `-${Number(order.discount)} AED`
                    : "0 AED"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Delivery Fee</span>
                <span className="font-semibold text-[#166534]">FREE</span>
              </div>

              <div className="border-y border-dashed border-neutral-400 py-2 mt-1 flex justify-between items-center text-[14.5px] font-bold text-[#021B17]">
                <span>GRAND TOTAL</span>
                <span>{Number(order.finalTotal || 0)} AED</span>
              </div>
            </div>

            {/* Monospace Reference Footer */}
            <div className="pt-1 text-center space-y-1">
              <div className="font-bold tracking-[0.2em] text-[12px] text-[#021B17]">
                *COCONCURRY-{order.orderNumber}*
              </div>
              <p className="text-[10.5px] text-neutral-500">
                Thank you for ordering with COCO N CURRY
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons Footer */}
        <div className="p-4 border-t border-black/10 bg-white flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrintReceipt}
            className="flex-1 min-w-[110px] h-[42px] px-3 rounded-full bg-[#32433B] hover:bg-[#27352e] text-white text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all whitespace-nowrap"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>Print Receipt</span>
          </button>

          <button
            type="button"
            disabled={isDownloading}
            onClick={handleDownloadBill}
            className="flex-1 min-w-[115px] h-[42px] px-3 rounded-full bg-[#0088FF] hover:bg-[#0077E6] disabled:opacity-60 text-white text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{isDownloading ? "Generating..." : "Download Bill"}</span>
          </button>

          {onReorder && (
            <button
              type="button"
              onClick={() => onReorder(order)}
              className="w-full sm:w-auto sm:flex-1 min-w-[120px] h-[42px] px-3.5 rounded-full bg-[#CCD9D3] hover:bg-[#becdc6] text-[#32433B] text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Reorder Items</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
