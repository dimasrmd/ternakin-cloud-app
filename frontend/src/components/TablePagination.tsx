interface TablePaginationProps {
  rowsPerPage?: number;
  onRowsPerPageChange?: (val: number) => void;
  rangeLabel?: string;
  onPrev?: () => void;
  onNext?: () => void;
}

export default function TablePagination({
  rowsPerPage = 10,
  onRowsPerPageChange,
  rangeLabel = "1-5 of 14",
  onPrev,
  onNext,
}: TablePaginationProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-4 pt-3">
      <div className="flex items-center rounded-[10px] bg-[#e4e4e7] p-0.5">
        <div className="flex items-center gap-3 rounded-[8px] bg-[#d4d4d8] px-3 py-2">
          <span className="text-[14px] font-medium text-[#71717b]">
            Rows per page
          </span>
          <div className="relative flex items-center rounded-[4px] bg-[#e4e4e7] px-2 py-0.5">
            {onRowsPerPageChange ? (
              <select
                value={rowsPerPage}
                onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
                className="cursor-pointer appearance-none bg-transparent pr-5 text-[14px] font-medium text-black focus:outline-none"
                aria-label="Rows per page"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
            ) : (
              <span className="pr-1 text-[14px] font-medium text-black">
                {rowsPerPage}
              </span>
            )}
            <img
              src="/assets/imgTablerIconChevronDown2.svg"
              alt=""
              width={18}
              height={18}
              className="pointer-events-none size-[18px] shrink-0"
            />
          </div>
        </div>
        <div className="px-3 py-2 text-[14px] font-medium text-[#71717b]">
          {rangeLabel}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous page"
          className="flex size-10 items-center justify-center rounded-[8px] bg-[#9f9fa9] text-white transition-colors hover:bg-[#71717b]"
        >
          <img
            src="/assets/imgTablerIconChevronLeft.svg"
            alt=""
            width={20}
            height={20}
            className="size-5"
          />
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Next page"
          className="flex size-10 items-center justify-center rounded-[8px] bg-[#9f9fa9] text-white transition-colors hover:bg-[#71717b]"
        >
          <img
            src="/assets/imgTablerIconChevronRight.svg"
            alt=""
            width={20}
            height={20}
            className="size-5"
          />
        </button>
      </div>
    </div>
  );
}
