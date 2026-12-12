import React from "react";
import { Receipt, Eye, ShoppingCart } from "lucide-react";
import DataTable from "../ui/DataTable";
import { IconButton } from "../ui/Button";
import Pagination from "../common/Pagination";
import { formatCurrency, formatRelativeTime } from "../../design/tokens";

const SaleTable = ({
  sales = [],
  loading = false,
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
      key: "saleCode",
      header: "Transaction ID",
      sortable: true,
      headerClassName: "min-w-[155px]",
      render: (s) => (
        <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--status-overstock)] whitespace-nowrap">
          <Receipt size={13} strokeWidth={1.5} className="text-[var(--text-muted)] shrink-0" />
          {s.saleCode}
        </span>
      ),
    },
    {
      key: "saleDate",
      header: "Date",
      sortable: true,
      headerClassName: "min-w-[118px]",
      render: (s) => (
        <span
          title={formatRelativeTime(s.saleDate)}
          className="font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap inline-block min-w-[96px]"
        >
          {s.saleDate}
        </span>
      ),
    },
    {
      key: "items",
      header: "Products & Line Items",
      headerClassName: "min-w-[220px]",
      render: (s) => {
        const summary =
          s.items?.map((it) => `${it.productName} (×${it.quantity})`).join(", ") || "—";
        return (
          <div className="max-w-xs sm:max-w-sm">
            <p className="text-xs text-[var(--text-primary)] truncate" title={summary}>
              {summary}
            </p>
            {s.notes && (
              <p
                title={s.notes}
                className="text-[11px] text-[var(--text-muted)] truncate mt-0.5"
              >
                {s.notes}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: "totalQuantity",
      header: "Units",
      align: "right",
      sortable: true,
      sortValue: (s) =>
        s.items?.reduce((acc, it) => acc + Number(it.quantity || 0), 0) || 0,
      render: (s) => {
        const totalQty =
          s.items?.reduce((acc, it) => acc + Number(it.quantity || 0), 0) || 0;
        return (
          <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
            {totalQty}
          </span>
        );
      },
    },
    {
      key: "totalAmount",
      header: "Total Amount",
      align: "right",
      sortable: true,
      headerClassName: "min-w-[130px]",
      sortValue: (s) => Number(s.totalAmount || 0),
      render: (s) => (
        <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
          {formatCurrency(s.totalAmount)}
        </span>
      ),
    },
    {
      key: "createdByUsername",
      header: "Operator",
      sortable: true,
      render: (s) => (
        <span className="text-xs font-mono px-2 py-0.5 rounded-[6px] bg-[var(--bg-base)] border border-[var(--border-subtle)] text-[var(--text-secondary)] whitespace-nowrap">
          {s.createdByUsername || "System"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Details",
      align: "center",
      render: (s) => (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex justify-center sm:opacity-0 sm:group-hover/row:opacity-100 focus-within:opacity-100 transition-opacity duration-150"
        >
          <IconButton
            size="sm"
            title="View Transaction Breakdown"
            ariaLabel={`View transaction ${s.saleCode}`}
            onClick={() => onInspect?.(s)}
          >
            <Eye size={14} strokeWidth={1.5} />
          </IconButton>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={sales}
      loading={loading}
      onRowClick={onInspect}
      accent="sky"
      emptyIcon={ShoppingCart}
      emptyTitle="No sales transactions found"
      emptyDescription="Adjust your date range, product filter, or record a new sales order."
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

export default SaleTable;
