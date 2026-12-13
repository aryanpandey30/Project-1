import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Boxes,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Layers,
  PlusCircle,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import Header from "../../components/layout/Header";
import PageHeader from "../../components/ui/PageHeader";
import MetricCard from "../../components/ui/MetricCard";
import SearchInput from "../../components/ui/SearchInput";
import Drawer from "../../components/ui/Drawer";
import StatusBadge from "../../components/ui/StatusBadge";
import { Money, Units, DateText } from "../../components/ui/Display";
import { PrimaryButton, SecondaryButton } from "../../components/ui/Button";
import { MetricGridSkeleton } from "../../components/ui/LoadingSkeleton";
import ChartCard from "../../components/charts/ChartCard";
import {
  HorizontalDistributionBar,
  HorizontalBarComparison,
} from "../../components/charts/AnalyticsCharts";
import InventoryTable from "../../components/inventory/InventoryTable";
import StockUpdateModal from "../../components/inventory/StockUpdateModal";
import { getAllInventory, updateStock } from "../../services/inventoryService";
import { useToast } from "../../context/ToastContext";
import { formatUnits } from "../../lib/format";

const PAGE_SIZE = 10;

const InventoryList = () => {
  const [inventory, setInventory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [inspectedItem, setInspectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { success, error } = useToast();

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const data = await getAllInventory();
      setInventory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load inventory", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdjustModal = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleSaveStock = async (payload) => {
    try {
      await updateStock(payload);
      await fetchInventory();
      success("Stock adjustment applied successfully!");
    } catch (err) {
      error(err.response?.data?.message || "Failed to adjust stock");
    }
  };

  const stats = useMemo(() => {
    const totalUnits = inventory.reduce((s, i) => s + Number(i.currentStock || 0), 0);
    const healthy = inventory.filter((i) => i.status === "IN_STOCK").length;
    const low = inventory.filter((i) => i.status === "LOW_STOCK").length;
    const critical = inventory.filter((i) => i.status === "OUT_OF_STOCK").length;
    const overstocked = inventory.filter((i) => i.status === "OVERSTOCKED").length;
    return { totalUnits, healthy, low, critical, overstocked };
  }, [inventory]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    inventory.forEach((item) => {
      const cat = item.categoryName || "General";
      map[cat] = (map[cat] || 0) + Number(item.totalInventoryValue || 0);
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return inventory.filter((item) => {
      const matchesSearch =
        !q ||
        item.productName?.toLowerCase().includes(q) ||
        item.productSku?.toLowerCase().includes(q) ||
        item.categoryName?.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [inventory, searchTerm, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredInventory.length / PAGE_SIZE));
  const paginatedInventory = filteredInventory.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const healthSegments = [
    { name: "Healthy", value: stats.healthy, color: "var(--status-healthy)" },
    { name: "Low Stock", value: stats.low, color: "var(--status-low)" },
    { name: "Critical", value: stats.critical, color: "var(--status-critical)" },
    { name: "Overstock", value: stats.overstocked, color: "var(--status-overstock)" },
  ];

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Inventory Management"
        breadcrumbs={[
          { label: "DemandOpt AI", to: "/dashboard" },
          { label: "Catalog" },
          { label: "Inventory Management" },
        ]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6">
        <PageHeader
          title="Inventory Management"
          subtitle="Real-time stock availability, safety stock buffers, and reorder thresholds."
          accent="inventory"
          icon={Boxes}
          badge={formatUnits(stats.totalUnits)}
          actions={
            <Link to="/reorders">
              <SecondaryButton size="sm" icon={RefreshCw}>
                Reorder Queue
              </SecondaryButton>
            </Link>
          }
        />

        {/* Summary KPIs */}
        {loading ? (
          <MetricGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <MetricCard
              priority="primary"
              title="Total Stock Units"
              numericValue={stats.totalUnits}
              valueType="int"
              subtitle={`Across ${inventory.length} SKUs`}
              icon={Boxes}
              accent="emerald"
            />
            <MetricCard
              title="Healthy SKUs"
              numericValue={stats.healthy}
              valueType="int"
              subtitle="Optimal buffer zone"
              icon={CheckCircle2}
              accent="emerald"
            />
            <MetricCard
              title="Low Stock"
              numericValue={stats.low}
              valueType="int"
              subtitle="At or below ROP"
              icon={AlertTriangle}
              accent="amber"
            />
            <MetricCard
              title="Critical / Out"
              numericValue={stats.critical}
              valueType="int"
              subtitle="Immediate action"
              icon={AlertOctagon}
              accent="rose"
            />
            <MetricCard
              title="Overstocked"
              numericValue={stats.overstocked}
              valueType="int"
              subtitle="Above optimal cap"
              icon={Layers}
              accent="sky"
            />
          </div>
        )}

        {/* Health Distribution + Category Value Breakdown */}
        {!loading && inventory.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-[14px] surface-raised p-5 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Stock Health Distribution
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Proportional SKU spread against safety stock and optimal caps
                </p>
              </div>
              <HorizontalDistributionBar segments={healthSegments} />
            </div>

            <ChartCard
              title="Valuation by Category"
              subtitle="Holding value per category"
              height="h-36"
              isEmpty={categoryBreakdown.length === 0}
            >
              <HorizontalBarComparison
                data={categoryBreakdown}
                barColor="var(--status-healthy)"
                seriesLabel="Inventory Value"
              />
            </ChartCard>
          </div>
        )}

        {/* Filter Bar with animated sliding highlight */}
        <div className="rounded-[14px] surface-raised p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search stock by SKU, product, or category..."
            className="lg:max-w-sm"
          />

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-[10px]">
            {[
              { id: "ALL", label: "All" },
              { id: "IN_STOCK", label: "Healthy" },
              { id: "LOW_STOCK", label: "Low Stock" },
              { id: "OUT_OF_STOCK", label: "Critical" },
              { id: "OVERSTOCKED", label: "Overstock" },
            ].map((st) => {
              const active = statusFilter === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`relative px-3 py-1.5 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="inventoryFilterHighlight"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-[7px] bg-[var(--bg-overlay)] border border-[var(--border-strong)]"
                    />
                  )}
                  <span className="relative z-10">{st.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inventory Table */}
        <InventoryTable
          inventory={paginatedInventory}
          loading={loading}
          onOpenAdjustModal={handleOpenAdjustModal}
          onInspect={(item) => setInspectedItem(item)}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredInventory.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          emptyAction={
            (searchTerm || statusFilter !== "ALL") && (
              <SecondaryButton
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("ALL");
                }}
              >
                Reset Filters
              </SecondaryButton>
            )
          }
        />
      </div>

      {/* Stock Detail Drawer */}
      <Drawer
        isOpen={!!inspectedItem}
        onClose={() => setInspectedItem(null)}
        title={inspectedItem?.productName || "Stock Telemetry"}
        subtitle={`${inspectedItem?.productSku || ""} · ${inspectedItem?.categoryName || "General"}`}
        badge={inspectedItem && <StatusBadge status={inspectedItem.status} size="sm" />}
        footer={
          inspectedItem && (
            <>
              <Link to="/forecasts">
                <SecondaryButton size="sm" icon={TrendingUp}>
                  Demand Forecast
                </SecondaryButton>
              </Link>
              <PrimaryButton
                size="sm"
                variant="emerald"
                icon={PlusCircle}
                onClick={() => {
                  const target = inspectedItem;
                  setInspectedItem(null);
                  handleOpenAdjustModal(target);
                }}
              >
                Adjust Stock
              </PrimaryButton>
            </>
          )
        }
      >
        {inspectedItem && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-[12px] surface-raised">
                <span className="micro-label block">Current On-Hand</span>
                <Units
                  value={inspectedItem.currentStock}
                  className="num-kpi text-[var(--text-primary)] mt-1 block"
                />
              </div>
              <div className="p-4 rounded-[12px] surface-raised">
                <span className="micro-label block">Inventory Value</span>
                <Money
                  value={inspectedItem.totalInventoryValue}
                  className="text-2xl font-semibold num text-[var(--status-healthy)] mt-1 block"
                />
              </div>
            </div>

            <div className="rounded-[12px] surface-raised divide-y divide-[var(--border-subtle)] text-xs">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Safety Stock Buffer</span>
                <Units value={inspectedItem.safetyStock} className="font-semibold text-[var(--text-primary)]" />
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Reorder Point (ROP)</span>
                <Units value={inspectedItem.reorderPoint} className="font-semibold text-[var(--status-low)]" />
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Optimal Stock Level</span>
                <Units value={inspectedItem.optimalStockLevel} className="text-[var(--text-primary)]" />
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Maximum Capacity</span>
                <Units value={inspectedItem.maxStockLevel} className="text-[var(--text-primary)]" />
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Last Restocked</span>
                <DateText
                  value={inspectedItem.lastRestockedAt}
                  mode="date"
                  className="text-[var(--text-secondary)]"
                />
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Last Updated</span>
                <DateText
                  value={inspectedItem.updatedAt}
                  mode="date"
                  className="text-[var(--text-secondary)]"
                />
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <StockUpdateModal
        item={selectedItem}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveStock}
      />
    </div>
  );
};

export default InventoryList;
