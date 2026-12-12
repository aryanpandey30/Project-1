import React from "react";
import { PlusCircle, Eye, Boxes } from "lucide-react";
import DataTable from "../ui/DataTable";
import StatusBadge from "../ui/StatusBadge";
import { IconButton } from "../ui/Button";
import Pagination from "../common/Pagination";
import { formatCurrency } from "../../design/tokens";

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
      render: (inv) => (
        <span className="font-mono text-xs font-semibold text-[#26D99A]">
          {inv.productSku}
        </span>
      ),
    },
    {
      key: "productName",
      header: "Product",
      sortable: true,
      render: (inv) => (
        <div className="min-w-[170px]">
          <p className="font-medium text-[#F4F5FF] leading-snug">{inv.productName}</p>
          {inv.categoryName && (
            <p className="text-[11px] text-[#69758D] mt-0.5">{inv.categoryName}</p>
          )}
        </div>
      ),
    },
    {
      key: "currentStock",
      header: "Current Stock",
      align: "center",
      sortable: true,
      sortValue: (inv) => Number(inv.currentStock || 0),
      render: (inv) => {
        const opt = Math.max(1, Number(inv.optimalStockLevel || inv.maxStockLevel || 100));
        const pct = Math.min(100, Math.round((Number(inv.currentStock || 0) / opt) * 100));
        const barColor =
          inv.currentStock === 0
            ? "bg-[#FF647C]"
            : inv.currentStock <= inv.reorderPoint
            ? "bg-[#FFB84D]"
            : inv.status === "OVERSTOCKED"
            ? "bg-[#7957FF]"
            : "bg-[#26D99A]";

        return (
          <div className="inline-flex flex-col items-center gap-1 min-w-[78px]">
            <span className="font-mono font-semibold text-sm text-[#F4F5FF] tabular-nums">
              {inv.currentStock}
            </span>
            <div className="w-16 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
              <div
                style={{ width: `${pct}%` }}
                className={`h-full rounded-full ${barColor}`}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: "safetyStock",
      header: "Safety Stock",
      align: "center",
      sortable: true,
      sortValue: (inv) => Number(inv.safetyStock || 0),
      render: (inv) => (
        <span className="font-mono text-xs text-[#9BA6BD] tabular-nums">
          {inv.safetyStock}
        </span>
      ),
    },
    {
      key: "reorderPoint",
      header: "Reorder Point",
      align: "center",
      sortable: true,
      sortValue: (inv) => Number(inv.reorderPoint || 0),
      render: (inv) => (
        <span className="font-mono text-xs font-semibold text-[#F4F5FF] tabular-nums">
          {inv.reorderPoint}
        </span>
      ),
    },
    {
      key: "optimalStockLevel",
      header: "Optimal / Max",
      align: "center",
      sortable: true,
      sortValue: (inv) => Number(inv.optimalStockLevel || 0),
      render: (inv) => (
        <span className="font-mono text-xs text-[#9BA6BD] tabular-nums">
          {inv.optimalStockLevel}
          {inv.maxStockLevel ? ` / ${inv.maxStockLevel}` : ""}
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
        <span className="font-mono font-medium text-[#F4F5FF] tabular-nums">
          {formatCurrency(inv.totalInventoryValue)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "center",
      sortable: true,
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
            <IconButton
              size="sm"
              title="Inspect Inventory Details"
              onClick={() => onInspect(inv)}
            >
              <Eye size={15} />
            </IconButton>
          )}
          <button
            type="button"
            onClick={() => onOpenAdjustModal(inv)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-xs font-medium bg-[#26D99A]/12 hover:bg-[#26D99A]/22 text-[#26D99A] border border-[#26D99A]/25 transition-colors cursor-pointer whitespace-nowrap"
          >
            <PlusCircle size={13} />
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
