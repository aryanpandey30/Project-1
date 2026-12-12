import React from "react";
import { Check, Truck, XCircle, Eye, RefreshCw } from "lucide-react";
import DataTable from "../ui/DataTable";
import StatusBadge from "../ui/StatusBadge";
import { IconButton } from "../ui/Button";
import Pagination from "../common/Pagination";
import { formatCurrency } from "../../design/tokens";

const ReorderTable = ({
  recommendations = [],
  loading = false,
  onUpdateStatus,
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
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-[#FFB84D] whitespace-nowrap">
          {r.productSku}
        </span>
      ),
    },
    {
      key: "productName",
      header: "Product",
      sortable: true,
      render: (r) => (
        <div className="min-w-[160px]">
          <p className="font-medium text-[#F4F5FF] leading-snug">{r.productName}</p>
          {r.categoryName && (
            <p className="text-[11px] text-[#69758D] mt-0.5">{r.categoryName}</p>
          )}
        </div>
      ),
    },
    {
      key: "currentStock",
      header: "Stock / ROP",
      align: "center",
      sortable: true,
      sortValue: (r) => Number(r.currentStock || 0),
      render: (r) => (
        <span className="font-mono text-xs tabular-nums whitespace-nowrap">
          <strong className="text-[#F4F5FF]">{r.currentStock}</strong>{" "}
          <span className="text-[#69758D]">/ {r.reorderPoint}</span>
        </span>
      ),
    },
    {
      key: "recommendedQuantity",
      header: "Order Qty (EOQ)",
      align: "center",
      sortable: true,
      sortValue: (r) => Number(r.recommendedQuantity || 0),
      render: (r) => (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[#42D6FF]/12 text-[#42D6FF] border border-[#42D6FF]/25 tabular-nums whitespace-nowrap">
          +{r.recommendedQuantity} units
        </span>
      ),
    },
    {
      key: "leadTimeDays",
      header: "Lead Time",
      align: "center",
      sortable: true,
      sortValue: (r) => Number(r.leadTimeDays || 0),
      render: (r) => (
        <span className="font-mono text-xs text-[#9BA6BD] tabular-nums">
          {r.leadTimeDays ?? "—"}d
        </span>
      ),
    },
    {
      key: "urgency",
      header: "Stockout Risk",
      align: "center",
      sortable: true,
      render: (r) => <StatusBadge status={r.urgency} size="sm" />,
    },
    {
      key: "reason",
      header: "Algorithmic Reason",
      render: (r) => (
        <p className="text-xs text-[#9BA6BD] max-w-[240px] line-clamp-2 leading-relaxed">
          {r.reason}
        </p>
      ),
    },
    {
      key: "estimatedCost",
      header: "Est. Cost",
      align: "right",
      sortable: true,
      sortValue: (r) => Number(r.estimatedCost || 0),
      render: (r) => (
        <span className="font-mono font-semibold text-[#F4F5FF] tabular-nums whitespace-nowrap">
          {formatCurrency(r.estimatedCost)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "center",
      sortable: true,
      render: (r) => <StatusBadge status={r.status} size="sm" />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "center",
      render: (r) => (
        <div
          className="flex items-center justify-center gap-1 whitespace-nowrap"
          onClick={(e) => e.stopPropagation()}
        >
          {onInspect && (
            <IconButton
              size="sm"
              title="Inspect Recommendation"
              onClick={() => onInspect(r)}
            >
              <Eye size={15} />
            </IconButton>
          )}

          {r.status === "PENDING" && (
            <>
              <IconButton
                size="sm"
                variant="primary"
                title="Approve Recommendation"
                onClick={() => onUpdateStatus(r.id, "APPROVED")}
              >
                <Check size={15} />
              </IconButton>
              <IconButton
                size="sm"
                variant="emerald"
                title="Mark as Ordered & Receive Stock"
                onClick={() => onUpdateStatus(r.id, "ORDERED")}
              >
                <Truck size={15} />
              </IconButton>
              <IconButton
                size="sm"
                variant="danger"
                title="Dismiss Recommendation"
                onClick={() => onUpdateStatus(r.id, "REJECTED")}
              >
                <XCircle size={15} />
              </IconButton>
            </>
          )}

          {r.status === "APPROVED" && (
            <button
              type="button"
              onClick={() => onUpdateStatus(r.id, "ORDERED")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-xs font-medium bg-[#26D99A]/15 hover:bg-[#26D99A]/25 text-[#26D99A] border border-[#26D99A]/30 transition-colors cursor-pointer"
            >
              <Truck size={12} /> Order Now
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={recommendations}
      loading={loading}
      onRowClick={onInspect}
      accent="amber"
      emptyIcon={RefreshCw}
      emptyTitle="All inventory levels are optimal"
      emptyDescription="No replenishment orders match your current filter. Run optimization analysis to check latest stock and demand signals."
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

export default ReorderTable;
