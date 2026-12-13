import React from "react";
import { Check, Truck, XCircle, Eye, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import DataTable from "../ui/DataTable";
import StatusBadge from "../ui/StatusBadge";
import { IconButton } from "../ui/Button";
import { Money, Num, Units, StockRop } from "../ui/Display";
import Pagination from "../common/Pagination";

const STEPS = ["PENDING", "APPROVED", "ORDERED"];

const InlineStatusStepper = ({ status, justApproved = false }) => {
  if (status === "REJECTED") {
    return <StatusBadge status="REJECTED" size="sm" />;
  }

  const currentIdx = Math.max(0, STEPS.indexOf(status));

  return (
    <div
      className="inline-flex items-center gap-1 whitespace-nowrap"
      aria-label={`Status: ${status}`}
    >
      {STEPS.map((step, idx) => {
        const isDone = idx < currentIdx || (step === "ORDERED" && currentIdx === 2);
        const isCurrent = idx === currentIdx;
        const label =
          step === "PENDING" ? "Pend" : step === "APPROVED" ? "Appr" : "Ord";

        return (
          <React.Fragment key={step}>
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[6px] text-[10px] font-medium transition-colors ${
                isCurrent
                  ? step === "ORDERED"
                    ? "bg-emerald-400/15 text-[var(--status-healthy)] border border-emerald-400/30"
                    : step === "APPROVED"
                    ? "bg-[var(--secondary-soft)] text-[var(--secondary)] border border-[var(--secondary-border)]"
                    : "bg-amber-400/15 text-[var(--status-low)] border border-amber-400/30"
                  : isDone
                  ? "text-[var(--status-healthy)]"
                  : "text-[var(--text-muted)] opacity-55"
              }`}
            >
              {isDone && (
                <motion.svg
                  viewBox="0 0 12 12"
                  className="w-2.5 h-2.5 shrink-0"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M2.5 6.5 L5 9 L9.5 3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={justApproved ? { pathLength: 0 } : { pathLength: 1 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  />
                </motion.svg>
              )}
              {label}
            </span>
            {idx < STEPS.length - 1 && (
              <span
                className={`w-2 h-[1px] ${
                  idx < currentIdx
                    ? "bg-[var(--status-healthy)]"
                    : "bg-[var(--border-strong)]"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const ReorderTable = ({
  recommendations = [],
  loading = false,
  onUpdateStatus,
  onInspect,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  justApprovedId = null,
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
  emptyAction,
}) => {
  const allVisibleSelected =
    recommendations.length > 0 &&
    recommendations.every((r) => selectedIds.includes(r.id));

  const columns = [
    ...(onToggleSelect
      ? [
          {
            key: "_select",
            colWidth: "40px",
            header: (
              <input
                type="checkbox"
                aria-label="Select all visible rows"
                checked={allVisibleSelected}
                onChange={() => onToggleSelectAll?.(recommendations)}
                className="w-3.5 h-3.5 rounded accent-[var(--accent)] cursor-pointer"
              />
            ),
            align: "center",
            render: (r) => (
              <div onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  aria-label={`Select ${r.productSku}`}
                  checked={selectedIds.includes(r.id)}
                  onChange={() => onToggleSelect(r.id)}
                  className="w-3.5 h-3.5 rounded accent-[var(--accent)] cursor-pointer"
                />
              </div>
            ),
          },
        ]
      : []),
    {
      key: "productSku",
      header: "SKU",
      sortable: true,
      colWidth: "96px",
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-[var(--status-low)] whitespace-nowrap">
          {r.productSku}
        </span>
      ),
    },
    {
      key: "productName",
      header: "Product",
      sortable: true,
      colWidth: "165px",
      render: (r) => (
        <div className="min-w-0">
          <p
            className="font-medium text-[var(--text-primary)] leading-snug truncate"
            title={r.productName}
          >
            {r.productName}
          </p>
          {r.categoryName && (
            <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
              {r.categoryName}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "currentStock",
      header: "Stock / ROP",
      align: "right",
      sortable: true,
      colWidth: "94px",
      sortValue: (r) => Number(r.currentStock || 0),
      render: (r) => (
        <StockRop stock={r.currentStock} rop={r.reorderPoint} className="num-table" />
      ),
    },
    {
      key: "recommendedQuantity",
      header: "Order Qty",
      align: "right",
      sortable: true,
      colWidth: "102px",
      sortValue: (r) => Number(r.recommendedQuantity || 0),
      render: (r) => (
        <Units
          value={r.recommendedQuantity}
          signed
          className="num-table font-semibold text-[var(--accent-ink)]"
        />
      ),
    },
    {
      key: "leadTimeDays",
      header: "Lead",
      align: "right",
      sortable: true,
      colWidth: "66px",
      sortValue: (r) => Number(r.leadTimeDays || 0),
      render: (r) => (
        <span className="num-table text-[var(--text-secondary)] whitespace-nowrap">
          <Num value={r.leadTimeDays} />
          {r.leadTimeDays != null && <span className="text-[var(--text-muted)]">d</span>}
        </span>
      ),
    },
    {
      key: "urgency",
      header: "Risk",
      sortable: true,
      colWidth: "92px",
      render: (r) => <StatusBadge status={r.urgency} size="sm" />,
    },
    {
      key: "reason",
      header: "Reason",
      // Flexible remaining space in table-layout: fixed, clamped to 2 lines with full tooltip
      render: (r) => (
        <p
          title={r.reason}
          className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed"
        >
          {r.reason}
        </p>
      ),
    },
    {
      key: "estimatedCost",
      header: "Est. Cost",
      align: "right",
      sortable: true,
      colWidth: "112px",
      sortValue: (r) => Number(r.estimatedCost || 0),
      render: (r) => (
        <Money
          value={r.estimatedCost}
          className="num-table font-semibold text-[var(--text-primary)]"
        />
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      colWidth: "164px",
      render: (r) => (
        <InlineStatusStepper
          status={r.status}
          justApproved={justApprovedId === r.id}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "center",
      colWidth: "110px",
      render: (r) => (
        <div
          className="flex items-center justify-center gap-0.5 whitespace-nowrap"
          onClick={(e) => e.stopPropagation()}
        >
          {onInspect && (
            <span className="sm:opacity-0 sm:group-hover/row:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
              <IconButton
                size="sm"
                title="Inspect Recommendation"
                ariaLabel={`Inspect ${r.productName}`}
                onClick={() => onInspect(r)}
              >
                <Eye size={14} strokeWidth={1.5} />
              </IconButton>
            </span>
          )}

          {r.status === "PENDING" && (
            <>
              <IconButton
                size="sm"
                variant="primary"
                title="Approve Recommendation"
                ariaLabel={`Approve ${r.productName}`}
                onClick={() => onUpdateStatus(r.id, "APPROVED")}
              >
                <Check size={14} strokeWidth={1.5} />
              </IconButton>
              <IconButton
                size="sm"
                variant="emerald"
                title="Mark as Ordered & Receive Stock"
                ariaLabel={`Order ${r.productName}`}
                onClick={() => onUpdateStatus(r.id, "ORDERED")}
              >
                <Truck size={14} strokeWidth={1.5} />
              </IconButton>
              <IconButton
                size="sm"
                variant="danger"
                title="Dismiss Recommendation"
                ariaLabel={`Dismiss ${r.productName}`}
                onClick={() => onUpdateStatus(r.id, "REJECTED")}
              >
                <XCircle size={14} strokeWidth={1.5} />
              </IconButton>
            </>
          )}

          {r.status === "APPROVED" && (
            <button
              type="button"
              onClick={() => onUpdateStatus(r.id, "ORDERED")}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-[8px] text-xs font-medium bg-emerald-400/15 hover:bg-emerald-400/25 text-[var(--status-healthy)] border border-emerald-400/30 transition-colors cursor-pointer"
            >
              <Truck size={12} strokeWidth={1.5} /> Order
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
      selectedIds={selectedIds}
      loading={loading}
      onRowClick={onInspect}
      accent="amber"
      tableLayout="fixed"
      minTableWidth="min-w-[1080px]"
      compactCells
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
