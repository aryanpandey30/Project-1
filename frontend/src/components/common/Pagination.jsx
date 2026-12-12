import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const startItem = totalItems ? (currentPage - 1) * pageSize + 1 : null;
  const endItem = totalItems ? Math.min(currentPage * pageSize, totalItems) : null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-[#0D1222]/80 border-t border-white/[0.075]">
      <div className="text-xs text-[#9BA6BD] tabular-nums">
        {totalItems ? (
          <>
            Showing <span className="font-semibold text-[#F4F5FF]">{startItem}</span>–
            <span className="font-semibold text-[#F4F5FF]">{endItem}</span> of{" "}
            <span className="font-semibold text-[#F4F5FF]">{totalItems}</span>
          </>
        ) : (
          <>
            Page <span className="font-semibold text-[#F4F5FF]">{currentPage}</span> of{" "}
            <span className="font-semibold text-[#F4F5FF]">{totalPages}</span>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#131A2B] hover:bg-[#192238] border border-white/[0.085] rounded-[9px] text-xs font-medium text-[#F4F5FF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft size={14} />
          <span>Prev</span>
        </button>

        <span className="px-2.5 py-1 text-xs font-mono text-[#9BA6BD] tabular-nums">
          {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#131A2B] hover:bg-[#192238] border border-white/[0.085] rounded-[9px] text-xs font-medium text-[#F4F5FF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
