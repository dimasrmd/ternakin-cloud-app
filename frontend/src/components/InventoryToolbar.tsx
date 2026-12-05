import { Link } from "react-router-dom";

interface InventoryToolbarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  filterLabel: string;
  filterOptions?: string[];
  selectedFilter?: string;
  onFilterChange?: (val: string) => void;
  sortAsc?: boolean;
  onToggleSort?: () => void;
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
  incomingCount = 2,
}: InventoryToolbarProps) {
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
            className="pointer-events-none size-4 shrink-0"
          />
        </div>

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
            className="size-4 shrink-0"
          />
        </button>

        <button
          type="button"
          className="flex items-center gap-2 rounded-[8px] bg-[#d4d4d8]/75 px-3 py-2.5 text-[14px] font-medium text-[#52525c] transition-colors hover:bg-[#d4d4d8]"
        >
          <span>Saved Filters</span>
          <img
            src="/assets/imgTablerIconChevronDown1.svg"
            alt=""
            width={16}
            height={16}
            className="size-4 shrink-0"
          />
        </button>

        <button
          type="button"
          aria-label="Filter"
          className="flex items-center justify-center rounded-[8px] bg-[#d4d4d8]/75 p-2.5 text-[#52525c] transition-colors hover:bg-[#d4d4d8]"
        >
          <img
            src="/assets/imgTablerIconFilter.svg"
            alt=""
            width={20}
            height={20}
            className="size-5 shrink-0"
          />
        </button>

        <Link
          to="/inventory/incoming"
          className="flex items-center gap-2 rounded-[8px] bg-[#d4d4d8]/75 px-3 py-2 text-[14px] font-medium text-[#52525c] transition-colors hover:bg-[#d4d4d8]"
        >
          <span className="flex size-6 items-center justify-center rounded-[4px] bg-white text-[13px] font-semibold text-[#09090b]">
            {incomingCount}
          </span>
          <span>Incoming Items</span>
        </Link>
      </div>
    </div>
  );
}
