import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Num } from "../ui/Display";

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
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-[var(--bg-base)]/75 border-t border-[var(--border-subtle)]">
      <div className="text-xs text-[var(--text-secondary)] num">
        {totalItems ? (
          <>
            Showing{" "}
            <Num value={startItem} className="font-semibold text-[var(--text-primary)]" />
            –
            <Num value={endItem} className="font-semibold text-[var(--text-primary)]" />{" "}
            of{" "}
            <Num value={totalItems} className="font-semibold text-[var(--text-primary)]" />
          </>
        ) : (
          <>
            Page{" "}
            <Num value={currentPage} className="font-semibold text-[var(--text-primary)]" />{" "}
            of{" "}
            <Num value={totalPages} className="font-semibold text-[var(--text-primary)]" />
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--bg-raised)] hover:bg-[var(--bg-overlay)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-[8px] text-xs font-medium text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft size={14} strokeWidth={1.5} />
          <span>Prev</span>
        </button>

        <span className="px-2.5 py-1 text-xs num text-[var(--text-secondary)]">
          <Num value={currentPage} /> / <Num value={totalPages} />
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--bg-raised)] hover:bg-[var(--bg-overlay)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-[8px] text-xs font-medium text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight size={14} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
