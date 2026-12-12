import React, { useState, useEffect, useMemo } from "react";
import {
  RefreshCw,
  Zap,
  Package,
  IndianRupee,
  ShieldAlert,
  Download,
  Check,
  Truck,
  XCircle,
  Sparkles,
} from "lucide-react";
import Header from "../../components/layout/Header";
import PageHeader from "../../components/ui/PageHeader";
import MetricCard from "../../components/ui/MetricCard";
import SearchInput from "../../components/ui/SearchInput";
import FilterDropdown from "../../components/ui/FilterDropdown";
import Drawer from "../../components/ui/Drawer";
import StatusBadge from "../../components/ui/StatusBadge";
import InsightCard from "../../components/ui/InsightCard";
import { PrimaryButton, SecondaryButton } from "../../components/ui/Button";
import { MetricGridSkeleton } from "../../components/ui/LoadingSkeleton";
import ReorderTable from "../../components/reorder/ReorderTable";
import { useToast } from "../../context/ToastContext";
import {
  getAllRecommendations,
  getRecommendationsByStatus,
  updateRecommendationStatus,
  triggerReorderAnalysis,
} from "../../services/reorderService";
import { formatCurrency, formatNumber } from "../../design/tokens";

const PAGE_SIZE = 10;

const ReorderRecommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [urgencyFilter, setUrgencyFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedRec, setSelectedRec] = useState(null);

  const { success, error } = useToast();

  useEffect(() => {
    fetchRecommendations();
  }, [activeFilter]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const data =
        activeFilter === "ALL"
          ? await getAllRecommendations()
          : await getRecommendationsByStatus(activeFilter);
      setRecommendations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load recommendations", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      const updated = await updateRecommendationStatus(id, status);
      await fetchRecommendations();
      if (selectedRec?.id === id) {
        setSelectedRec(updated);
      }
      success(`Recommendation marked as ${status.toLowerCase()}!`);
    } catch (err) {
      error(err.response?.data?.message || "Failed to update recommendation status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRunAnalysis = async () => {
    try {
      setAnalyzing(true);
      await triggerReorderAnalysis();
      await fetchRecommendations();
      success("Inventory optimization analysis recalculated successfully!");
    } catch (err) {
      error("Failed to run optimization analysis");
    } finally {
      setAnalyzing(false);
    }
  };

  const filteredRecommendations = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return recommendations.filter((r) => {
      const matchesSearch =
        !q ||
        r.productSku?.toLowerCase().includes(q) ||
        r.productName?.toLowerCase().includes(q) ||
        r.reason?.toLowerCase().includes(q);
      const matchesUrgency =
        urgencyFilter === "ALL" || r.urgency === urgencyFilter;
      return matchesSearch && matchesUrgency;
    });
  }, [recommendations, searchTerm, urgencyFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, urgencyFilter, searchTerm]);

  const metrics = useMemo(() => {
    const actionable = recommendations.filter(
      (r) => r.status === "PENDING" || r.status === "APPROVED"
    );
    const totalUnits = actionable.reduce(
      (s, r) => s + Number(r.recommendedQuantity || 0),
      0
    );
    const totalCost = actionable.reduce(
      (s, r) => s + Number(r.estimatedCost || 0),
      0
    );
    const criticalCount = actionable.filter((r) => r.urgency === "CRITICAL").length;

    return {
      requiringReorder: actionable.length,
      totalUnits,
      totalCost,
      criticalCount,
    };
  }, [recommendations]);

  const topPriorityInsights = useMemo(() => {
    return recommendations
      .filter((r) => r.status === "PENDING" || r.status === "APPROVED")
      .slice(0, 3)
      .map((r) => ({
        category: `${r.urgency} PRIORITY · ${r.productSku}`,
        title: `${r.productName} (+${r.recommendedQuantity} units)`,
        description: r.reason,
        metric: `${formatCurrency(r.estimatedCost)} · ${r.leadTimeDays ?? "—"}d lead`,
        tone: r.urgency === "CRITICAL" ? "rose" : "amber",
        icon: r.urgency === "CRITICAL" ? ShieldAlert : Sparkles,
      }));
  }, [recommendations]);

  const handleExportCSV = () => {
    const headers = [
      "SKU",
      "Product",
      "Current Stock",
      "Safety Stock",
      "Reorder Point",
      "Recommended Qty",
      "Lead Time Days",
      "Urgency",
      "Estimated Cost",
      "Status",
      "Reason",
    ];
    const rows = filteredRecommendations.map((r) =>
      [
        r.productSku,
        `"${(r.productName || "").replace(/"/g, '""')}"`,
        r.currentStock,
        r.safetyStock,
        r.reorderPoint,
        r.recommendedQuantity,
        r.leadTimeDays ?? "",
        r.urgency,
        Number(r.estimatedCost || 0).toFixed(2),
        r.status,
        `"${(r.reason || "").replace(/"/g, '""')}"`,
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `demandopt-reorders-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    success("Reorder recommendations exported to CSV.");
  };

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecommendations.length / PAGE_SIZE)
  );
  const paginatedRecs = filteredRecommendations.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Reorder Optimization"
        breadcrumbs={[
          { label: "DemandOpt AI", to: "/dashboard" },
          { label: "Intelligence" },
          { label: "Reorder Optimization" },
        ]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6">
        <PageHeader
          title="Reorder Optimization"
          subtitle="Turn stock signals and demand forecasts into actionable EOQ replenishment decisions."
          accent="reorders"
          icon={RefreshCw}
          badge="EOQ Engine"
          actions={
            <>
              <SecondaryButton
                size="sm"
                icon={Download}
                onClick={handleExportCSV}
                disabled={filteredRecommendations.length === 0}
              >
                Export CSV
              </SecondaryButton>
              <PrimaryButton
                size="sm"
                icon={Zap}
                loading={analyzing}
                onClick={handleRunAnalysis}
              >
                {analyzing ? "Analyzing Inventory..." : "Run Optimization"}
              </PrimaryButton>
            </>
          }
        />

        {/* Summary KPIs */}
        {loading ? (
          <MetricGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard
              title="SKUs Requiring Reorder"
              value={formatNumber(metrics.requiringReorder)}
              numericValue={metrics.requiringReorder}
              formatter={(v) => formatNumber(Math.round(v))}
              subtitle="Pending or approved queue"
              icon={RefreshCw}
              accent="amber"
            />
            <MetricCard
              title="Total Suggested Units"
              value={formatNumber(metrics.totalUnits)}
              numericValue={metrics.totalUnits}
              formatter={(v) => formatNumber(Math.round(v))}
              subtitle="Economic Order Quantity sum"
              icon={Package}
              accent="cyan"
            />
            <MetricCard
              priority="primary"
              title="Est. Replenishment Cost"
              value={formatCurrency(metrics.totalCost)}
              numericValue={metrics.totalCost}
              formatter={(v) => formatCurrency(v)}
              subtitle="Active replenishment spend"
              icon={IndianRupee}
              accent="amber"
            />
            <MetricCard
              title="Critical Alerts"
              value={formatNumber(metrics.criticalCount)}
              numericValue={metrics.criticalCount}
              formatter={(v) => formatNumber(Math.round(v))}
              subtitle="Immediate stockout risk"
              icon={ShieldAlert}
              accent="rose"
            />
          </div>
        )}

        {/* AI Recommendation Reasoning Panel */}
        {!loading && topPriorityInsights.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#F4F5FF] flex items-center gap-2">
              <Sparkles size={15} className="text-[#FFB84D]" />
              Priority Replenishment Intelligence
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topPriorityInsights.map((ins, idx) => (
                <InsightCard key={idx} {...ins} />
              ))}
            </div>
          </div>
        )}

        {/* Controls Bar */}
        <div className="rounded-[14px] border border-white/[0.075] bg-[#131A2B] p-4 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", "PENDING", "APPROVED", "ORDERED", "REJECTED"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setActiveFilter(st)}
                className={`px-3 py-1.5 rounded-[9px] text-xs font-medium transition-colors cursor-pointer ${
                  activeFilter === st
                    ? "bg-[#FFB84D]/15 text-[#FFB84D] border border-[#FFB84D]/35"
                    : "bg-[#0D1222] text-[#9BA6BD] border border-white/[0.07] hover:text-[#F4F5FF]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search SKU, product, reason..."
              className="sm:w-64"
            />
            <FilterDropdown
              label="Filter by urgency"
              icon={ShieldAlert}
              value={urgencyFilter}
              onChange={setUrgencyFilter}
              options={[
                { value: "ALL", label: "All Risk Levels" },
                { value: "CRITICAL", label: "Critical Risk" },
                { value: "HIGH", label: "High Risk" },
                { value: "MEDIUM", label: "Moderate Risk" },
                { value: "LOW", label: "Low Risk" },
              ]}
            />
          </div>
        </div>

        {/* Recommendations Table */}
        <ReorderTable
          recommendations={paginatedRecs}
          loading={loading}
          onUpdateStatus={handleUpdateStatus}
          onInspect={(rec) => setSelectedRec(rec)}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredRecommendations.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          emptyAction={
            <SecondaryButton size="sm" icon={Zap} onClick={handleRunAnalysis}>
              Run Optimization Analysis
            </SecondaryButton>
          }
        />
      </div>

      {/* Recommendation Detail Drawer */}
      <Drawer
        isOpen={!!selectedRec}
        onClose={() => setSelectedRec(null)}
        title={selectedRec?.productName || "Replenishment Brief"}
        subtitle={`${selectedRec?.productSku || ""} · ${selectedRec?.categoryName || "General"}`}
        badge={
          selectedRec && (
            <div className="flex items-center gap-1.5">
              <StatusBadge status={selectedRec.urgency} size="sm" />
              <StatusBadge status={selectedRec.status} size="sm" />
            </div>
          )
        }
        footer={
          selectedRec && (
            <>
              {selectedRec.status === "PENDING" && (
                <>
                  <SecondaryButton
                    size="sm"
                    icon={XCircle}
                    disabled={updatingId === selectedRec.id}
                    onClick={() => handleUpdateStatus(selectedRec.id, "REJECTED")}
                  >
                    Dismiss
                  </SecondaryButton>
                  <SecondaryButton
                    size="sm"
                    icon={Check}
                    disabled={updatingId === selectedRec.id}
                    onClick={() => handleUpdateStatus(selectedRec.id, "APPROVED")}
                  >
                    Approve
                  </SecondaryButton>
                  <PrimaryButton
                    size="sm"
                    variant="emerald"
                    icon={Truck}
                    loading={updatingId === selectedRec.id}
                    onClick={() => handleUpdateStatus(selectedRec.id, "ORDERED")}
                  >
                    Order &amp; Receive
                  </PrimaryButton>
                </>
              )}
              {selectedRec.status === "APPROVED" && (
                <PrimaryButton
                  size="sm"
                  variant="emerald"
                  icon={Truck}
                  loading={updatingId === selectedRec.id}
                  onClick={() => handleUpdateStatus(selectedRec.id, "ORDERED")}
                >
                  Mark as Ordered
                </PrimaryButton>
              )}
            </>
          )
        }
      >
        {selectedRec && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-[12px] bg-[#131A2B] border border-white/[0.07]">
                <span className="text-[11px] text-[#69758D] block">Suggested EOQ</span>
                <span className="text-2xl font-mono font-semibold text-[#42D6FF] tabular-nums">
                  +{selectedRec.recommendedQuantity}
                </span>
                <span className="text-xs text-[#9BA6BD] ml-1">units</span>
              </div>
              <div className="p-4 rounded-[12px] bg-[#131A2B] border border-white/[0.07]">
                <span className="text-[11px] text-[#69758D] block">Estimated Cost</span>
                <span className="text-2xl font-mono font-semibold text-[#FFB84D] tabular-nums">
                  {formatCurrency(selectedRec.estimatedCost)}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-[12px] bg-[#FFB84D]/[0.07] border border-[#FFB84D]/25">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#FFB84D] mb-1">
                Algorithmic Reasoning
              </p>
              <p className="text-sm text-[#F4F5FF] leading-relaxed">
                {selectedRec.reason}
              </p>
            </div>

            <div className="rounded-[12px] bg-[#131A2B] border border-white/[0.07] divide-y divide-white/[0.06] text-xs">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9BA6BD]">Current On-Hand Stock</span>
                <span className="font-mono font-semibold text-[#F4F5FF]">
                  {selectedRec.currentStock} units
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9BA6BD]">Safety Stock Threshold</span>
                <span className="font-mono text-[#F4F5FF]">
                  {selectedRec.safetyStock} units
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9BA6BD]">Reorder Point (ROP)</span>
                <span className="font-mono font-semibold text-[#FFB84D]">
                  {selectedRec.reorderPoint} units
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9BA6BD]">Supplier Lead Time</span>
                <span className="font-mono text-[#F4F5FF]">
                  {selectedRec.leadTimeDays ?? "—"} days
                </span>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default ReorderRecommendations;
