import React from "react";
import { Edit2, Trash2, Eye, Package } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import DataTable from "../ui/DataTable";
import StatusBadge from "../ui/StatusBadge";
import { IconButton } from "../ui/Button";
import Pagination from "../common/Pagination";
import { formatCurrency } from "../../design/tokens";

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
      render: (p) => (
        <span className="font-mono text-xs font-semibold text-blue-400">
          {p.sku}
        </span>
      ),
    },
    {
      key: "name",
      header: "Product",
      sortable: true,
      render: (p) => (
        <div className="min-w-[180px]">
          <p className="font-medium text-[#F4F5FF] leading-snug">{p.name}</p>
          {p.description && (
            <p className="text-xs text-[#69758D] truncate max-w-[260px] mt-0.5">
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
      render: (p) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.07] text-xs text-[#9BA6BD]">
          {p.category?.name || "General"}
        </span>
      ),
    },
    {
      key: "unitPrice",
      header: "Unit Price",
      align: "right",
      sortable: true,
      sortValue: (p) => Number(p.unitPrice || 0),
      render: (p) => (
        <span className="font-mono font-medium text-[#F4F5FF] tabular-nums">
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
        <span className="font-mono text-[#9BA6BD] tabular-nums">
          {formatCurrency(p.unitCost)}
        </span>
      ),
    },
    {
      key: "leadTimeDays",
      header: "Lead Time",
      align: "center",
      sortable: true,
      sortValue: (p) => Number(p.leadTimeDays || 0),
      render: (p) => (
        <span className="font-mono text-xs text-[#9BA6BD] tabular-nums">
          {p.leadTimeDays}d
        </span>
      ),
    },
    {
      key: "currentStock",
      header: "Stock",
      align: "center",
      sortable: true,
      sortValue: (p) => Number(p.currentStock || 0),
      render: (p) => (
        <span className="font-mono font-semibold text-[#F4F5FF] tabular-nums">
          {p.currentStock ?? 0}
        </span>
      ),
    },
    {
      key: "stockStatus",
      header: "Status",
      align: "center",
      sortable: true,
      render: (p) => <StatusBadge status={p.stockStatus} size="sm" />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "center",
      render: (p) => (
        <div
          className="flex items-center justify-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          {onInspect && (
            <IconButton
              size="sm"
              title="View Product Details"
              onClick={() => onInspect(p)}
            >
              <Eye size={15} />
            </IconButton>
          )}
          {isAdmin && (
            <>
              <Link to={`/products/edit/${p.id}`} title="Edit Product">
                <IconButton size="sm" variant="primary" title="Edit Product">
                  <Edit2 size={15} />
                </IconButton>
              </Link>
              <IconButton
                size="sm"
                variant="danger"
                title="Delete Product"
                onClick={() => onDelete(p)}
              >
                <Trash2 size={15} />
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
      emptyTitle="No matching products found"
      emptyDescription="Try clearing your search or filters, or add a new SKU to the catalog."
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
