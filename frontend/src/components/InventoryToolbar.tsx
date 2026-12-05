import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { incomingApi } from "@/lib/api";

export interface SavedFilterOption {
  label: string;
  value: string;
}

interface InventoryToolbarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  filterLabel: string;
  filterOptions?: string[];
  selectedFilter?: string;
  onFilterChange?: (val: string) => void;
  sortAsc?: boolean;
  onToggleSort?: () => void;
  savedFilters?: SavedFilterOption[];
  selectedSavedFilter?: string;
  onSavedFilterChange?: (val: string) => void;
  extraFilterOpen?: boolean;
  onToggleExtraFilter?: () => void;
  hasActiveExtraFilter?: boolean;
  incomingCount?: number;
}

export default function InventoryToolbar({
  searchQuery,
  onSearchChange,
  filterLabel,
  filterOptions = [],
  selectedFilter = "",
  onFilterChange,
  sortAsc = true,
  onToggleSort,
  savedFilters = [],
  selectedSavedFilter = "",
  onSavedFilterChange,
  extraFilterOpen = false,
  onToggleExtraFilter,
  hasActiveExtraFilter = false,
  incomingCount,
}: InventoryToolbarProps) {
  const [liveIncomingCount, setLiveIncomingCount] = useState<number>(2);

  useEffect(() => {
    if (typeof incomingCount === "number") return;
    let active = true;
    incomingApi
      .list()
      .then((res) => {
        if (!active || !Array.isArray(res?.itemsToReceive)) return;
        const sendingCount = res.itemsToReceive.filter(
          (item) => item.status === "Sending"
        ).length;
        setLiveIncomingCount(sendingCount);
      })
      .catch(() => {
        // fallback ke nilai default jika backend offline
      });
    return () => {
      active = false;
    };
  }, [incomingCount]);

  const badgeCount =
    typeof incomingCount === "number" ? incomingCount : liveIncomingCount;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-[220px] flex-1 items-center gap-3 rounded-[8px] bg-[#d4d4d8]/60 px-3 py-2.5">
        <img
          src="/assets/imgTablerIconSearch.svg"
          alt=""
          width={20}
          height={20}
          className="size-5 shrink-0 opacity-60"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search"
          className="w-full bg-transparent text-[15px] text-[#09090b] placeholder:text-[#71717b] focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Dropdown Filter Utama */}
        <div className="relative flex items-center gap-2 rounded-[8px] bg-[#d4d4d8]/75 px-3 py-2.5 text-[14px] font-medium text-[#52525c]">
          <img
            src="/assets/imgTablerIconFilter2.svg"
            alt=""
            width={18}
            height={18}
            className="size-[18px] shrink-0"
          />
          {filterOptions.length > 0 && onFilterChange ? (
            <select
              value={selectedFilter}
              onChange={(e) => onFilterChange(e.target.value)}
              className="cursor-pointer appearance-none bg-transparent pr-5 text-[14px] font-medium text-[#52525c] focus:outline-none"
              aria-label={filterLabel}
            >
              <option value="">{filterLabel}</option>
              {filterOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : (
            <span>{filterLabel}</span>
          )}
          <img
            src="/assets/imgTablerIconChevronDown1.svg"
            alt=""
            width={16}
            height={16}
            className="pointer-events-none -ml-4 size-4 shrink-0"
          />
        </div>

        {/* Tombol Sort A-Z / Z-A */}
        <button
          type="button"
          onClick={onToggleSort}
          className="flex items-center gap-2 rounded-[8px] bg-[#d4d4d8]/75 px-3 py-2.5 text-[14px] font-medium text-[#52525c] transition-colors hover:bg-[#d4d4d8]"
        >
          <img
            src="/assets/imgTablerIconSortAscendingLetters.svg"
            alt=""
            width={18}
            height={18}
            className="size-[18px] shrink-0"
          />
          <span>{sortAsc ? "Sort A-Z" : "Sort Z-A"}</span>
          <img
            src="/assets/imgTablerIconChevronDown1.svg"
            alt=""
            width={16}
            height={16}
            className={`size-4 shrink-0 transition-transform ${
              sortAsc ? "" : "rotate-180"
            }`}
          />
        </button>

        {/* Dropdown Saved Filters */}
        <div className="relative flex items-center gap-2 rounded-[8px] bg-[#d4d4d8]/75 px-3 py-2.5 text-[14px] font-medium text-[#52525c]">
          {savedFilters.length > 0 && onSavedFilterChange ? (
            <select
              value={selectedSavedFilter}
              onChange={(e) => onSavedFilterChange(e.target.value)}
              className="cursor-pointer appearance-none bg-transparent pr-5 text-[14px] font-medium text-[#52525c] focus:outline-none"
              aria-label="Saved Filters"
            >
              <option value="">Saved Filters</option>
              {savedFilters.map((preset) => (
                <option key={preset.value} value={preset.value}>
                  {preset.label}
                </option>
              ))}
            </select>
          ) : (
            <span>Saved Filters</span>
          )}
          <img
            src="/assets/imgTablerIconChevronDown1.svg"
            alt=""
            width={16}
            height={16}
            className="pointer-events-none -ml-4 size-4 shrink-0"
          />
        </div>

        {/* Tombol Ikon Filter Lanjutan */}
        <button
          type="button"
          onClick={onToggleExtraFilter}
          aria-label="Filter lanjutan"
          title="Filter lanjutan & Reset"
          className={`relative flex items-center justify-center rounded-[8px] p-2.5 text-[#52525c] transition-colors hover:bg-[#d4d4d8] ${
            extraFilterOpen || hasActiveExtraFilter
              ? "bg-[#9f9fa9]/60 text-[#09090b]"
              : "bg-[#d4d4d8]/75"
          }`}
        >
          <img
            src="/assets/imgTablerIconFilter.svg"
            alt=""
            width={20}
            height={20}
            className="size-5 shrink-0"
          />
          {hasActiveExtraFilter && (
            <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-[#09090b]" />
          )}
        </button>

        {/* Shortcut & Counter Dinamis Incoming Items */}
        <Link
          to="/inventory/incoming"
          className="flex items-center gap-2 rounded-[8px] bg-[#d4d4d8]/75 px-3 py-2 text-[14px] font-medium text-[#52525c] transition-colors hover:bg-[#d4d4d8]"
        >
          <span className="flex size-6 items-center justify-center rounded-[4px] bg-white text-[13px] font-semibold text-[#09090b]">
            {badgeCount}
          </span>
          <span>Incoming Items</span>
        </Link>
      </div>
    </div>
  );
}
