import React from "react";
import { Receipt, Eye, ShoppingCart } from "lucide-react";
import DataTable from "../ui/DataTable";
import { IconButton } from "../ui/Button";
import Pagination from "../common/Pagination";
import { formatCurrency } from "../../design/tokens";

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
      render: (s) => (
        <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-sky-400 whitespace-nowrap">
          <Receipt size={14} className="text-[#69758D]" />
          {s.saleCode}
        </span>
      ),
    },
    {
      key: "saleDate",
      header: "Date",
      sortable: true,
      render: (s) => (
        <span className="font-mono text-xs text-[#9BA6BD] whitespace-nowrap">
          {s.saleDate}
        </span>
      ),
    },
    {
      key: "items",
      header: "Products & Line Items",
      render: (s) => {
        const summary =
          s.items?.map((it) => `${it.productName} (×${it.quantity})`).join(", ") ||
          "—";
        return (
          <div className="max-w-xs sm:max-w-sm">
            <p className="text-xs text-[#F4F5FF] truncate">{summary}</p>
            {s.notes && (
              <p className="text-[11px] text-[#69758D] truncate mt-0.5">{s.notes}</p>
            )}
          </div>
        );
      },
    },
    {
      key: "totalQuantity",
      header: "Units",
      align: "center",
      sortable: true,
      sortValue: (s) =>
        s.items?.reduce((acc, it) => acc + Number(it.quantity || 0), 0) || 0,
      render: (s) => {
        const totalQty =
          s.items?.reduce((acc, it) => acc + Number(it.quantity || 0), 0) || 0;
        return (
          <span className="font-mono font-semibold text-[#F4F5FF] tabular-nums">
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
      sortValue: (s) => Number(s.totalAmount || 0),
      render: (s) => (
        <span className="font-mono font-semibold text-[#F4F5FF] tabular-nums">
          {formatCurrency(s.totalAmount)}
        </span>
      ),
    },
    {
      key: "createdByUsername",
      header: "Operator",
      sortable: true,
      render: (s) => (
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.07] text-[#9BA6BD]">
          {s.createdByUsername || "System"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Details",
      align: "center",
      render: (s) => (
        <div onClick={(e) => e.stopPropagation()} className="flex justify-center">
          <IconButton
            size="sm"
            title="View Transaction Breakdown"
            onClick={() => onInspect?.(s)}
          >
            <Eye size={15} />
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
