import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Package,
  CheckCircle2,
  Layers,
  IndianRupee,
  Filter,
  TrendingUp,
  Edit2,
} from "lucide-react";
import Header from "../../components/layout/Header";
import PageHeader from "../../components/ui/PageHeader";
import MetricCard from "../../components/ui/MetricCard";
import SearchInput from "../../components/ui/SearchInput";
import FilterDropdown from "../../components/ui/FilterDropdown";
import Drawer from "../../components/ui/Drawer";
import StatusBadge from "../../components/ui/StatusBadge";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { PrimaryButton, SecondaryButton } from "../../components/ui/Button";
import { MetricGridSkeleton } from "../../components/ui/LoadingSkeleton";
import ProductTable from "../../components/product/ProductTable";
import { getAllProducts, deleteProduct } from "../../services/productService";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { formatCurrency, formatNumber, getCategoryTone } from "../../design/tokens";

const PAGE_SIZE = 10;

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { isAdmin } = useAuth();
  const { success, error } = useToast();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getAllProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load products", err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteProduct(deleteTarget.id);
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      if (selectedProduct?.id === deleteTarget.id) setSelectedProduct(null);
      success(`Product ${deleteTarget.sku} deleted successfully.`);
      setDeleteTarget(null);
    } catch (err) {
      error(err.response?.data?.message || "Failed to delete product");
    } finally {
      setDeleting(false);
    }
  };

  const categories = useMemo(() => {
    const names = Array.from(
      new Set(products.map((p) => p.category?.name || "General"))
    ).sort();
    return [
      { value: "ALL", label: "All Categories" },
      ...names.map((n) => ({ value: n, label: n })),
    ];
  }, [products]);

  const metrics = useMemo(() => {
    const healthy = products.filter((p) => p.stockStatus === "IN_STOCK").length;
    const categoryCount = new Set(
      products.map((p) => p.category?.name || "General")
    ).size;
    const totalValuation = products.reduce(
      (sum, p) => sum + Number(p.unitCost || 0) * Number(p.currentStock || 0),
      0
    );
    return {
      total: products.length,
      healthy,
      categoryCount,
      totalValuation,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q);
      const matchesCat =
        categoryFilter === "ALL" ||
        (p.category?.name || "General") === categoryFilter;
      const matchesStatus =
        statusFilter === "ALL" || p.stockStatus === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [products, searchTerm, categoryFilter, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const selectedMarginPct =
    selectedProduct && Number(selectedProduct.unitPrice) > 0
      ? (
          ((Number(selectedProduct.unitPrice) - Number(selectedProduct.unitCost)) /
            Number(selectedProduct.unitPrice)) *
          100
        ).toFixed(1)
      : "0.0";

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Product Catalog"
        breadcrumbs={[
          { label: "DemandOpt AI", to: "/dashboard" },
          { label: "Catalog" },
          { label: "Product Catalog" },
        ]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6">
        <PageHeader
          title="Product Catalog"
          subtitle="SKU portfolio, unit economics, and supplier lead-time parameters."
          accent="products"
          icon={Package}
          badge={`${products.length} SKUs`}
          actions={
            isAdmin && (
              <Link to="/products/add">
                <PrimaryButton size="sm" icon={Plus}>
                  Add Product
                </PrimaryButton>
              </Link>
            )
          }
        />

        {/* Summary KPIs */}
        {loading ? (
          <MetricGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard
              title="Total Products"
              value={formatNumber(metrics.total)}
              numericValue={metrics.total}
              formatter={(v) => formatNumber(Math.round(v))}
              subtitle="Tracked portfolio SKUs"
              icon={Package}
              accent="blue"
            />
            <MetricCard
              title="Healthy Stock SKUs"
              value={formatNumber(metrics.healthy)}
              numericValue={metrics.healthy}
              formatter={(v) => formatNumber(Math.round(v))}
              subtitle="Above safety & ROP buffers"
              icon={CheckCircle2}
              accent="emerald"
            />
            <MetricCard
              title="Product Categories"
              value={formatNumber(metrics.categoryCount)}
              numericValue={metrics.categoryCount}
              formatter={(v) => formatNumber(Math.round(v))}
              subtitle="Active catalog groupings"
              icon={Layers}
              accent="violet"
            />
            <MetricCard
              priority="primary"
              title="Catalog Cost Value"
              value={formatCurrency(metrics.totalValuation)}
              numericValue={metrics.totalValuation}
              formatter={(v) => formatCurrency(v)}
              subtitle="Based on unit purchase cost"
              icon={IndianRupee}
              accent="cyan"
            />
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="rounded-[14px] surface-raised p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search by SKU, product name, or category..."
            className="lg:max-w-sm"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <FilterDropdown
              label="Category filter"
              icon={Layers}
              value={categoryFilter}
              onChange={setCategoryFilter}
              options={categories}
            />

            <FilterDropdown
              label="Status filter"
              icon={Filter}
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "ALL", label: "All Statuses" },
                { value: "IN_STOCK", label: "Healthy" },
                { value: "LOW_STOCK", label: "Low Stock" },
                { value: "OUT_OF_STOCK", label: "Critical / Out" },
                { value: "OVERSTOCKED", label: "Overstock" },
              ]}
            />
          </div>
        </div>

        {/* Product Table */}
        <ProductTable
          products={paginatedProducts}
          loading={loading}
          onDelete={(prod) => setDeleteTarget(prod)}
          onInspect={(prod) => setSelectedProduct(prod)}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredProducts.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          emptyAction={
            (searchTerm || categoryFilter !== "ALL" || statusFilter !== "ALL") && (
              <SecondaryButton
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setCategoryFilter("ALL");
                  setStatusFilter("ALL");
                }}
              >
                Reset Filters
              </SecondaryButton>
            )
          }
        />
      </div>

      {/* Product Detail Drawer */}
      <Drawer
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct?.name || "Product Details"}
        subtitle={selectedProduct?.sku}
        badge={
          selectedProduct && (
            <StatusBadge status={selectedProduct.stockStatus} size="sm" />
          )
        }
        footer={
          selectedProduct && (
            <>
              <Link to="/forecasts">
                <SecondaryButton size="sm" icon={TrendingUp}>
                  Forecast Demand
                </SecondaryButton>
              </Link>
              {isAdmin && (
                <Link to={`/products/edit/${selectedProduct.id}`}>
                  <PrimaryButton size="sm" icon={Edit2}>
                    Edit Product
                  </PrimaryButton>
                </Link>
              )}
            </>
          )
        }
      >
        {selectedProduct && (
          <div className="space-y-5">
            {selectedProduct.description && (
              <div className="p-4 rounded-[12px] surface-raised">
                <p className="micro-label mb-1">Specification</p>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {selectedProduct.description}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-[12px] surface-raised">
                <span className="micro-label block">Selling Price</span>
                <span className="text-lg font-mono font-semibold text-[var(--text-primary)] tabular-nums mt-1 block">
                  {formatCurrency(selectedProduct.unitPrice)}
                </span>
              </div>
              <div className="p-3.5 rounded-[12px] surface-raised">
                <span className="micro-label block">Purchase Cost</span>
                <span className="text-lg font-mono font-semibold text-[var(--text-secondary)] tabular-nums mt-1 block">
                  {formatCurrency(selectedProduct.unitCost)}
                </span>
              </div>
              <div className="p-3.5 rounded-[12px] surface-raised">
                <span className="micro-label block">Gross Margin</span>
                <span className="text-lg font-mono font-semibold text-[var(--status-healthy)] tabular-nums mt-1 block">
                  {selectedMarginPct}%
                </span>
              </div>
              <div className="p-3.5 rounded-[12px] surface-raised">
                <span className="micro-label block">Current Stock</span>
                <span className="text-lg font-mono font-semibold text-[var(--accent-ink)] tabular-nums mt-1 block">
                  {selectedProduct.currentStock ?? 0} units
                </span>
              </div>
            </div>

            <div className="rounded-[12px] surface-raised divide-y divide-[var(--border-subtle)] text-xs">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Category</span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-[6px] border text-[11px] font-medium ${getCategoryTone(
                    selectedProduct.category?.name || "General"
                  )}`}
                >
                  {selectedProduct.category?.name || "General"}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Supplier Lead Time</span>
                <span className="font-mono text-[var(--text-primary)]">
                  {selectedProduct.leadTimeDays} days
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Ordering / Setup Cost</span>
                <span className="font-mono text-[var(--text-primary)]">
                  {formatCurrency(selectedProduct.orderCost)}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Annual Holding Rate</span>
                <span className="font-mono text-[var(--text-primary)]">
                  {(Number(selectedProduct.holdingCostRate || 0) * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Product SKU"
        description={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.sku})? All associated inventory records for this SKU will also be removed.`}
        confirmLabel="Delete Product"
      />
    </div>
  );
};

export default ProductList;
