import React, { useState, useMemo } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import EmptyState from "./EmptyState";
import { TableSkeleton } from "./LoadingSkeleton";

const DataTable = ({
  columns = [],
  data = [],
  rowKey = (row, idx) => row.id ?? idx,
  onRowClick,
  selectedIds = [],
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filter criteria.",
  emptyIcon,
  emptyAction,
  accent = "violet",
  initialSort = null,
  stickyHeader = true,
  tableLayout = "auto",
  minTableWidth = "",
  compactCells = false,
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

  const cellPad = compactCells ? "py-3 px-3" : "py-3.5 px-4";
  const hasColGroup = columns.some((c) => c.colWidth);

  return (
    <div className="rounded-[14px] surface-raised overflow-hidden">
      <div className="overflow-x-auto max-h-[640px] scroll-fade-x">
        <table
          className={`w-full border-collapse text-sm ${
            tableLayout === "fixed" ? "table-fixed" : "table-auto"
          } ${minTableWidth}`}
        >
          {hasColGroup && (
            <colgroup>
              {columns.map((col) => (
                <col
                  key={`col-${col.key}`}
                  style={col.colWidth ? { width: col.colWidth } : undefined}
                />
              ))}
            </colgroup>
          )}
          <thead
            className={
              stickyHeader
                ? "sticky top-0 z-10 bg-[var(--bg-glass)] backdrop-blur-md"
                : "bg-[var(--bg-base)]"
            }
          >
            <tr className="border-b border-[var(--border-subtle)]">
              {columns.map((col) => {
                const isSorted = sortConfig?.key === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    onClick={() => handleSort(col)}
                    className={`${cellPad} micro-label whitespace-nowrap select-none ${alignClass(
                      col.align
                    )} ${
                      col.sortable
                        ? "cursor-pointer hover:text-[var(--text-primary)] transition-colors"
                        : ""
                    } ${col.headerClassName || ""}`}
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
                        <span className="text-[var(--text-muted)]">
                          {isSorted ? (
                            sortConfig.direction === "asc" ? (
                              <ArrowUp size={12} className="text-[var(--accent-ink)]" />
                            ) : (
                              <ArrowDown size={12} className="text-[var(--accent-ink)]" />
                            )
                          ) : (
                            <ArrowUpDown size={12} className="opacity-45" />
                          )}
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border-subtle)]">
            {sortedData.map((row, idx) => {
              const id = rowKey(row, idx);
              const isSelected = Array.isArray(selectedIds) && selectedIds.includes(row.id);

              return (
                <tr
                  key={id}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onRowClick(row);
                          }
                        }
                      : undefined
                  }
                  className={`group/row relative transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--accent-ink)] focus-visible:-outline-offset-2 ${
                    isSelected
                      ? "bg-[var(--accent-soft)]"
                      : onRowClick
                      ? "cursor-pointer hover:bg-[var(--bg-overlay)]/85"
                      : "hover:bg-[var(--bg-overlay)]/55"
                  }`}
                >
                  {columns.map((col, cIdx) => (
                    <td
                      key={col.key}
                      className={`relative ${cellPad} text-sm text-[var(--text-primary)] ${alignClass(
                        col.align
                      )} ${col.className || ""}`}
                    >
                      {/* Sliding 2px left accent bar on row hover / selection */}
                      {cIdx === 0 && (
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r bg-[var(--accent-ink)] transition-all duration-150 ${
                            isSelected
                              ? "opacity-100 translate-x-0"
                              : "opacity-0 -translate-x-1 group-hover/row:opacity-100 group-hover/row:translate-x-0"
                          }`}
                        />
                      )}
                      {col.render ? col.render(row, idx) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {footer}
    </div>
  );
};

export default DataTable;
