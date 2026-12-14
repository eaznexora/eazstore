"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  searchable = false,
  searchPlaceholder = "Search...",
  className = "",
  triggerClassName = "",
  menuClassName = "",
  align = "left",
  disabled = false,
  ariaLabel,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [highlightedIdx, setHighlightedIdx] = useState(-1);

  const rootRef = useRef(null);
  const searchInputRef = useRef(null);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === "string" || typeof opt === "number"
          ? { value: opt, label: String(opt) }
          : opt
      ),
    [options]
  );

  const filteredOptions = useMemo(() => {
    if (!searchable || !searchTerm.trim()) return normalizedOptions;
    const q = searchTerm.trim().toLowerCase();
    return normalizedOptions.filter((opt) =>
      String(opt.label || "")
        .toLowerCase()
        .includes(q)
    );
  }, [normalizedOptions, searchable, searchTerm]);

  const selectedOption = useMemo(
    () => normalizedOptions.find((opt) => opt.value === value),
    [normalizedOptions, value]
  );

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
      setHighlightedIdx(-1);
      return;
    }

    const idx = filteredOptions.findIndex((o) => o.value === value);
    setHighlightedIdx(idx >= 0 ? idx : 0);

    if (searchable) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 20);
      return () => clearTimeout(timer);
    }
  }, [isOpen, searchable]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIdx((prev) =>
          filteredOptions.length === 0
            ? -1
            : (prev + 1) % filteredOptions.length
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIdx((prev) =>
          filteredOptions.length === 0
            ? -1
            : (prev - 1 + filteredOptions.length) % filteredOptions.length
        );
      } else if (e.key === "Enter" && highlightedIdx >= 0) {
        const picked = filteredOptions[highlightedIdx];
        if (picked) {
          e.preventDefault();
          onChange?.(picked.value);
          setIsOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, filteredOptions, highlightedIdx, onChange]);

  const handleSelect = (optValue) => {
    onChange?.(optValue);
    setIsOpen(false);
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel || placeholder}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={
          triggerClassName ||
          "w-full h-[46px] px-4 rounded-full bg-white border border-black/10 text-[14px] font-medium text-[#021B17] flex items-center justify-between gap-2.5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0088FF]/25 hover:border-black/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
        }
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#606060] shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className={`absolute top-full mt-1.5 z-50 min-w-full w-max max-w-[300px] bg-white border border-black/10 rounded-[18px] shadow-[0_12px_32px_rgba(0,0,0,0.12)] py-1.5 overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${
            align === "right" ? "right-0" : "left-0"
          } ${menuClassName}`}
        >
          {searchable && (
            <div className="px-2.5 pb-1.5 pt-1 border-b border-black/5">
              <div className="h-[34px] px-2.5 rounded-[10px] bg-[#F4F6F3] flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-[#606060] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setHighlightedIdx(0);
                  }}
                  placeholder={searchPlaceholder}
                  className="w-full bg-transparent text-[13px] text-[#021B17] placeholder:text-[#606060] outline-none"
                />
              </div>
            </div>
          )}

          <div className="max-h-[240px] overflow-y-auto py-0.5">
            {filteredOptions.length === 0 ? (
              <div className="px-3.5 py-2.5 text-[13px] text-[#606060]">
                No matches found
              </div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === highlightedIdx;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full px-3.5 py-2 text-left text-[13.5px] flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[#E0F2FE]/65 text-[#0088FF] font-semibold"
                        : isHighlighted
                          ? "bg-[#F4F6F3] text-[#021B17]"
                          : "text-[#021B17] hover:bg-[#F4F6F3]"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#0088FF] shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
