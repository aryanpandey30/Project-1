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
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-[var(--bg-base)]/75 border-t border-[var(--border-subtle)]">
      <div className="text-xs text-[var(--text-secondary)] tabular-nums">
        {totalItems ? (
          <>
            Showing <span className="font-mono font-semibold text-[var(--text-primary)]">{startItem}</span>–
            <span className="font-mono font-semibold text-[var(--text-primary)]">{endItem}</span> of{" "}
            <span className="font-mono font-semibold text-[var(--text-primary)]">{totalItems}</span>
          </>
        ) : (
          <>
            Page <span className="font-mono font-semibold text-[var(--text-primary)]">{currentPage}</span> of{" "}
            <span className="font-mono font-semibold text-[var(--text-primary)]">{totalPages}</span>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--bg-raised)] hover:bg-[var(--bg-overlay)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-[8px] text-xs font-medium text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft size={14} strokeWidth={1.5} />
          <span>Prev</span>
        </button>

        <span className="px-2.5 py-1 text-xs font-mono text-[var(--text-secondary)] tabular-nums">
          {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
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
