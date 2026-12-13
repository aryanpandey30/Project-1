import React from "react";
import { PlusCircle, Eye, Boxes } from "lucide-react";
import DataTable from "../ui/DataTable";
import StatusBadge from "../ui/StatusBadge";
import { IconButton } from "../ui/Button";
import { Money, Num } from "../ui/Display";
import Pagination from "../common/Pagination";
import { THIN_SPACE } from "../../lib/format";

const InventoryTable = ({
  inventory = [],
  loading = false,
  onOpenAdjustModal,
  onInspect,
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
  emptyAction,
}) => {
  const columns = [
    {
      key: "productSku",
      header: "SKU",
      sortable: true,
      headerClassName: "min-w-[110px]",
      render: (inv) => (
        <span className="font-mono text-xs font-semibold text-[var(--status-healthy)] whitespace-nowrap">
          {inv.productSku}
        </span>
      ),
    },
    {
      key: "productName",
      header: "Product",
      sortable: true,
      headerClassName: "min-w-[200px]",
      render: (inv) => (
        <div className="min-w-[170px]">
          <p className="font-medium text-[var(--text-primary)] leading-snug" title={inv.productName}>
            {inv.productName}
          </p>
          {inv.categoryName && (
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{inv.categoryName}</p>
          )}
        </div>
      ),
    },
    {
      key: "currentStock",
      header: "Current Stock",
      align: "right",
      sortable: true,
      sortValue: (inv) => Number(inv.currentStock || 0),
      render: (inv) => {
        const opt = Math.max(1, Number(inv.optimalStockLevel || inv.maxStockLevel || 100));
        const pct = Math.min(100, Math.round((Number(inv.currentStock || 0) / opt) * 100));
        const barColor =
          inv.currentStock === 0 || inv.status === "OUT_OF_STOCK"
            ? "bg-[var(--status-critical)]"
            : inv.status === "LOW_STOCK" || inv.currentStock <= inv.reorderPoint
            ? "bg-[var(--status-low)]"
            : inv.status === "OVERSTOCKED"
            ? "bg-[var(--status-overstock)]"
            : "bg-[var(--status-healthy)]";

        return (
          <div className="inline-flex flex-col items-end gap-1 min-w-[78px]">
            <Num
              value={inv.currentStock}
              className="num-table font-semibold text-[var(--text-primary)]"
            />
            <div className="w-16 h-1 rounded-full bg-[var(--bg-overlay)] overflow-hidden">
              <div style={{ width: `${pct}%` }} className={`h-full rounded-full ${barColor}`} />
            </div>
          </div>
        );
      },
    },
    {
      key: "safetyStock",
      header: "Safety Stock",
      align: "right",
      sortable: true,
      sortValue: (inv) => Number(inv.safetyStock || 0),
      render: (inv) => (
        <Num value={inv.safetyStock} className="num-table text-[var(--text-secondary)]" />
      ),
    },
    {
      key: "reorderPoint",
      header: "ROP",
      align: "right",
      sortable: true,
      sortValue: (inv) => Number(inv.reorderPoint || 0),
      render: (inv) => (
        <Num value={inv.reorderPoint} className="num-table font-semibold text-[var(--text-primary)]" />
      ),
    },
    {
      key: "optimalStockLevel",
      header: "Optimal / Max",
      align: "right",
      sortable: true,
      sortValue: (inv) => Number(inv.optimalStockLevel || 0),
      render: (inv) => (
        <span className="num-table text-[var(--text-secondary)] whitespace-nowrap">
          <Num value={inv.optimalStockLevel} />
          {inv.maxStockLevel != null && (
            <>
              <span className="text-[var(--text-muted)]">
                {THIN_SPACE}/{THIN_SPACE}
              </span>
              <Num value={inv.maxStockLevel} />
            </>
          )}
        </span>
      ),
    },
    {
      key: "totalInventoryValue",
      header: "Stock Value",
      align: "right",
      sortable: true,
      sortValue: (inv) => Number(inv.totalInventoryValue || 0),
      render: (inv) => (
        <Money
          value={inv.totalInventoryValue}
          className="num-table font-medium text-[var(--text-primary)]"
        />
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      headerClassName: "min-w-[125px]",
      render: (inv) => <StatusBadge status={inv.status} size="sm" />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "center",
      render: (inv) => (
        <div
          className="flex items-center justify-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {onInspect && (
            <span className="sm:opacity-0 sm:group-hover/row:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
              <IconButton
                size="sm"
                title="Inspect Inventory Details"
                ariaLabel={`Inspect ${inv.productName}`}
                onClick={() => onInspect(inv)}
              >
                <Eye size={14} strokeWidth={1.5} />
              </IconButton>
            </span>
          )}
          <button
            type="button"
            onClick={() => onOpenAdjustModal(inv)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-xs font-medium bg-[var(--bg-base)] hover:bg-[var(--bg-overlay)] text-[var(--status-healthy)] border border-[var(--border-subtle)] hover:border-emerald-400/35 transition-colors cursor-pointer whitespace-nowrap"
          >
            <PlusCircle size={13} strokeWidth={1.5} />
            Adjust
          </button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={inventory}
      loading={loading}
      onRowClick={onInspect}
      accent="emerald"
      emptyIcon={Boxes}
      emptyTitle="No inventory records match"
      emptyDescription="Try changing your stock status filter or search query."
      emptyAction={emptyAction}
      footer={
        onPageChange && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={onPageChange}
          />
        )
      }
    />
  );
};

export default InventoryTable;
