import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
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
import { formatCurrency, formatNumber } from "../../design/tokens";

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
    const totalUnits = inventory.reduce(
      (s, i) => s + Number(i.currentStock || 0),
      0
    );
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

      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;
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
    { name: "Healthy", value: stats.healthy, color: "#26D99A" },
    { name: "Low Stock", value: stats.low, color: "#FFB84D" },
    { name: "Critical", value: stats.critical, color: "#FF647C" },
    { name: "Overstock", value: stats.overstocked, color: "#7957FF" },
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
          subtitle="Monitor stock availability, safety stock buffers, and replenishment thresholds."
          accent="inventory"
          icon={Boxes}
          badge={`${formatNumber(stats.totalUnits)} total units`}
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
              value={formatNumber(stats.totalUnits)}
              numericValue={stats.totalUnits}
              formatter={(v) => formatNumber(Math.round(v))}
              subtitle={`Across ${inventory.length} SKUs`}
              icon={Boxes}
              accent="emerald"
            />
            <MetricCard
              title="Healthy SKUs"
              value={formatNumber(stats.healthy)}
              subtitle="Optimal buffer zone"
              icon={CheckCircle2}
              accent="emerald"
            />
            <MetricCard
              title="Low Stock"
              value={formatNumber(stats.low)}
              subtitle="At or below ROP"
              icon={AlertTriangle}
              accent="amber"
            />
            <MetricCard
              title="Critical / Out"
              value={formatNumber(stats.critical)}
              subtitle="Immediate action"
              icon={AlertOctagon}
              accent="rose"
            />
            <MetricCard
              title="Overstocked"
              value={formatNumber(stats.overstocked)}
              subtitle="Above optimal cap"
              icon={Layers}
              accent="violet"
            />
          </div>
        )}

        {/* Health Distribution + Category Value Breakdown */}
        {!loading && inventory.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-[14px] border border-white/[0.075] bg-[#131A2B] p-5 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#F4F5FF]">
                  Stock Health Distribution
                </h3>
                <p className="text-xs text-[#9BA6BD] mt-0.5">
                  Proportional breakdown of catalog SKUs against safety stock &amp; optimal caps
                </p>
              </div>
              <HorizontalDistributionBar segments={healthSegments} />
            </div>

            <ChartCard
              title="Valuation by Category"
              subtitle="Total holding value per category"
              height="h-36"
              isEmpty={categoryBreakdown.length === 0}
            >
              <HorizontalBarComparison
                data={categoryBreakdown}
                barColor="#26D99A"
                seriesLabel="Inventory Value"
              />
            </ChartCard>
          </div>
        )}

        {/* Filter Bar */}
        <div className="rounded-[14px] border border-white/[0.075] bg-[#131A2B] p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search stock by SKU, product, or category..."
            className="lg:max-w-sm"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "ALL", label: "All" },
              { id: "IN_STOCK", label: "Healthy" },
              { id: "LOW_STOCK", label: "Low Stock" },
              { id: "OUT_OF_STOCK", label: "Critical" },
              { id: "OVERSTOCKED", label: "Overstock" },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-[9px] text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === st.id
                    ? "bg-[#26D99A]/15 text-[#26D99A] border border-[#26D99A]/35"
                    : "bg-[#0D1222] text-[#9BA6BD] border border-white/[0.07] hover:text-[#F4F5FF]"
                }`}
              >
                {st.label}
              </button>
            ))}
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
              <div className="p-4 rounded-[12px] bg-[#131A2B] border border-white/[0.07]">
                <span className="text-[11px] text-[#69758D] block">Current On-Hand</span>
                <span className="text-2xl font-mono font-semibold text-[#F4F5FF] tabular-nums">
                  {inspectedItem.currentStock}
                </span>
                <span className="text-xs text-[#9BA6BD] ml-1">units</span>
              </div>
              <div className="p-4 rounded-[12px] bg-[#131A2B] border border-white/[0.07]">
                <span className="text-[11px] text-[#69758D] block">Inventory Value</span>
                <span className="text-2xl font-mono font-semibold text-[#26D99A] tabular-nums">
                  {formatCurrency(inspectedItem.totalInventoryValue)}
                </span>
              </div>
            </div>

            <div className="rounded-[12px] bg-[#131A2B] border border-white/[0.07] divide-y divide-white/[0.06] text-xs">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9BA6BD]">Safety Stock Buffer</span>
                <span className="font-mono font-semibold text-[#F4F5FF]">
                  {inspectedItem.safetyStock} units
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9BA6BD]">Reorder Point (ROP)</span>
                <span className="font-mono font-semibold text-[#FFB84D]">
                  {inspectedItem.reorderPoint} units
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9BA6BD]">Optimal Stock Level</span>
                <span className="font-mono text-[#F4F5FF]">
                  {inspectedItem.optimalStockLevel} units
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9BA6BD]">Maximum Capacity</span>
                <span className="font-mono text-[#F4F5FF]">
                  {inspectedItem.maxStockLevel ?? "—"} units
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9BA6BD]">Last Restocked</span>
                <span className="font-mono text-[#9BA6BD]">
                  {inspectedItem.lastRestockedAt
                    ? new Date(inspectedItem.lastRestockedAt).toLocaleString()
                    : "Not recorded"}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9BA6BD]">Last Updated</span>
                <span className="font-mono text-[#9BA6BD]">
                  {inspectedItem.updatedAt
                    ? new Date(inspectedItem.updatedAt).toLocaleString()
                    : "—"}
                </span>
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
