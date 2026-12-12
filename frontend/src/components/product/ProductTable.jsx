import React from "react";
import { Edit2, Trash2, Eye, Package } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import DataTable from "../ui/DataTable";
import StatusBadge from "../ui/StatusBadge";
import { IconButton } from "../ui/Button";
import Pagination from "../common/Pagination";
import { formatCurrency, getCategoryTone } from "../../design/tokens";

const ProductTable = ({
  products = [],
  loading = false,
  onDelete,
  onInspect,
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
  emptyAction,
}) => {
  const { isAdmin } = useAuth();

  const columns = [
    {
      key: "sku",
      header: "SKU",
      sortable: true,
      headerClassName: "min-w-[110px]",
      render: (p) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-ink)] whitespace-nowrap">
          {p.sku}
        </span>
      ),
    },
    {
      key: "name",
      header: "Product",
      sortable: true,
      headerClassName: "min-w-[200px]",
      render: (p) => (
        <div className="min-w-[180px]">
          <p className="font-medium text-[var(--text-primary)] leading-snug" title={p.name}>
            {p.name}
          </p>
          {p.description && (
            <p
              title={p.description}
              className="text-xs text-[var(--text-muted)] truncate max-w-[260px] mt-0.5"
            >
              {p.description}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      sortable: true,
      sortValue: (p) => p.category?.name || "General",
      render: (p) => {
        const name = p.category?.name || "General";
        return (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-[6px] border text-[11px] font-medium whitespace-nowrap ${getCategoryTone(
              name
            )}`}
          >
            {name}
          </span>
        );
      },
    },
    {
      key: "unitPrice",
      header: "Unit Price",
      align: "right",
      sortable: true,
      sortValue: (p) => Number(p.unitPrice || 0),
      render: (p) => (
        <span className="font-mono font-medium text-[var(--text-primary)] tabular-nums whitespace-nowrap">
          {formatCurrency(p.unitPrice)}
        </span>
      ),
    },
    {
      key: "unitCost",
      header: "Unit Cost",
      align: "right",
      sortable: true,
      sortValue: (p) => Number(p.unitCost || 0),
      render: (p) => (
        <span className="font-mono text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
          {formatCurrency(p.unitCost)}
        </span>
      ),
    },
    {
      key: "leadTimeDays",
      header: "Lead Time",
      align: "right",
      sortable: true,
      sortValue: (p) => Number(p.leadTimeDays || 0),
      render: (p) => (
        <span className="font-mono text-xs text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
          {p.leadTimeDays}d
        </span>
      ),
    },
    {
      key: "currentStock",
      header: "Stock",
      align: "right",
      sortable: true,
      sortValue: (p) => Number(p.currentStock || 0),
      render: (p) => {
        const qty = Number(p.currentStock || 0);
        const pct = Math.min(100, Math.round((qty / 120) * 100));
        const barColor =
          p.stockStatus === "OUT_OF_STOCK"
            ? "bg-[var(--status-critical)]"
            : p.stockStatus === "LOW_STOCK"
            ? "bg-[var(--status-low)]"
            : p.stockStatus === "OVERSTOCKED"
            ? "bg-[var(--status-overstock)]"
            : "bg-[var(--status-healthy)]";

        return (
          <div className="inline-flex flex-col items-end gap-1 min-w-[68px]">
            <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
              {qty}
            </span>
            <div className="w-14 h-1 rounded-full bg-[var(--bg-overlay)] overflow-hidden">
              <div style={{ width: `${pct}%` }} className={`h-full rounded-full ${barColor}`} />
            </div>
          </div>
        );
      },
    },
    {
      key: "stockStatus",
      header: "Status",
      sortable: true,
      headerClassName: "min-w-[120px]",
      render: (p) => <StatusBadge status={p.stockStatus} size="sm" />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "center",
      render: (p) => (
        <div
          className="flex items-center justify-center gap-1 sm:opacity-0 sm:group-hover/row:opacity-100 focus-within:opacity-100 transition-opacity duration-150"
          onClick={(e) => e.stopPropagation()}
        >
          {onInspect && (
            <IconButton
              size="sm"
              title="View Product Details"
              ariaLabel={`View details for ${p.name}`}
              onClick={() => onInspect(p)}
            >
              <Eye size={14} strokeWidth={1.5} />
            </IconButton>
          )}
          {isAdmin && (
            <>
              <Link to={`/products/edit/${p.id}`} title="Edit Product">
                <IconButton
                  size="sm"
                  variant="primary"
                  title="Edit Product"
                  ariaLabel={`Edit ${p.name}`}
                >
                  <Edit2 size={14} strokeWidth={1.5} />
                </IconButton>
              </Link>
              <IconButton
                size="sm"
                variant="danger"
                title="Delete Product"
                ariaLabel={`Delete ${p.name}`}
                onClick={() => onDelete(p)}
              >
                <Trash2 size={14} strokeWidth={1.5} />
              </IconButton>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={products}
      loading={loading}
      onRowClick={onInspect}
      accent="blue"
      emptyIcon={Package}
      emptyTitle="No matching products"
      emptyDescription="Adjust active search or filters, or add a new SKU to your catalog."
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

export default ProductTable;
