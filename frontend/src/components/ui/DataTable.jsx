import React, { useState, useMemo } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import EmptyState from "./EmptyState";
import { TableSkeleton } from "./LoadingSkeleton";

/**
 * Reusable sortable Enterprise DataTable with sticky header and Midnight Intelligence styling.
 * Columns: [{ key, header, align?, sortable?, sortValue?, render, className?, headerClassName? }]
 */
const DataTable = ({
  columns = [],
  data = [],
  rowKey = (row, idx) => row.id ?? idx,
  onRowClick,
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filter criteria.",
  emptyIcon,
  emptyAction,
  accent = "violet",
  initialSort = null,
  stickyHeader = true,
  footer,
}) => {
  const [sortConfig, setSortConfig] = useState(initialSort);

  const handleSort = (col) => {
    if (!col.sortable) return;
    setSortConfig((prev) => {
      if (prev?.key === col.key) {
        if (prev.direction === "asc") return { key: col.key, direction: "desc" };
        return null;
      }
      return { key: col.key, direction: "asc" };
    });
  };

  const sortedData = useMemo(() => {
    if (!sortConfig) return data;
    const col = columns.find((c) => c.key === sortConfig.key);
    if (!col) return data;

    const getValue = (row) => {
      if (col.sortValue) return col.sortValue(row);
      return row[col.key];
    };

    return [...data].sort((a, b) => {
      const av = getValue(a);
      const bv = getValue(b);
      if (av === bv) return 0;
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;

      if (typeof av === "number" && typeof bv === "number") {
        return sortConfig.direction === "asc" ? av - bv : bv - av;
      }

      const strA = String(av).toLowerCase();
      const strB = String(bv).toLowerCase();
      const cmp = strA.localeCompare(strB, undefined, { numeric: true });
      return sortConfig.direction === "asc" ? cmp : -cmp;
    });
  }, [data, sortConfig, columns]);

  if (loading) {
    return <TableSkeleton rows={6} cols={Math.min(columns.length || 6, 8)} />;
  }

  if (!sortedData || sortedData.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        accent={accent}
      />
    );
  }

  const alignClass = (align) => {
    if (align === "right") return "text-right";
    if (align === "center") return "text-center";
    return "text-left";
  };

  return (
    <div className="rounded-[14px] border border-white/[0.075] bg-[#131A2B] shadow-[0_4px_24px_-8px_rgba(0,0,0,0.5)] overflow-hidden">
      <div className="overflow-x-auto max-h-[640px]">
        <table className="w-full border-collapse text-sm">
          <thead className={stickyHeader ? "sticky top-0 z-10" : ""}>
            <tr className="bg-[#0D1222] border-b border-white/[0.08]">
              {columns.map((col) => {
                const isSorted = sortConfig?.key === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    onClick={() => handleSort(col)}
                    className={`py-3.5 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#9BA6BD] whitespace-nowrap select-none ${alignClass(
                      col.align
                    )} ${col.sortable ? "cursor-pointer hover:text-[#F4F5FF] transition-colors" : ""} ${
                      col.headerClassName || ""
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 ${
                        col.align === "right"
                          ? "flex-row-reverse"
                          : col.align === "center"
                          ? "justify-center"
                          : ""
                      }`}
                    >
                      <span>{col.header}</span>
                      {col.sortable && (
                        <span className="text-[#69758D]">
                          {isSorted ? (
                            sortConfig.direction === "asc" ? (
                              <ArrowUp size={12} className="text-[#9177FF]" />
                            ) : (
                              <ArrowDown size={12} className="text-[#9177FF]" />
                            )
                          ) : (
                            <ArrowUpDown size={12} className="opacity-50" />
                          )}
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/[0.055]">
            {sortedData.map((row, idx) => (
              <tr
                key={rowKey(row, idx)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors duration-150 ${
                  onRowClick
                    ? "cursor-pointer hover:bg-[#192238]/80"
                    : "hover:bg-white/[0.025]"
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`py-3.5 px-4 text-sm text-[#F4F5FF] ${alignClass(
                      col.align
                    )} ${col.className || ""}`}
                  >
                    {col.render ? col.render(row, idx) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {footer}
    </div>
  );
};

export default DataTable;
