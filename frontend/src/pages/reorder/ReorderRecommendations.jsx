import React, { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
  Clock,
  X,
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
  const [justApprovedId, setJustApprovedId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [selectedRec, setSelectedRec] = useState(null);

  const { success, error } = useToast();

  useEffect(() => {
    fetchRecommendations();
    setSelectedIds([]);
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
      if (status === "APPROVED" || status === "ORDERED") {
        setJustApprovedId(id);
        setTimeout(() => setJustApprovedId(null), 1200);
      }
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

  const handleBulkUpdate = async (status) => {
    if (selectedIds.length === 0) return;
    try {
      setBulkLoading(true);
      await Promise.all(
        selectedIds.map((id) => updateRecommendationStatus(id, status))
      );
      setSelectedIds([]);
      await fetchRecommendations();
      success(
        `${selectedIds.length} recommendation${
          selectedIds.length > 1 ? "s" : ""
        } marked as ${status.toLowerCase()}.`
      );
    } catch (err) {
      error("Some bulk updates failed; please review remaining rows.");
      await fetchRecommendations();
    } finally {
      setBulkLoading(false);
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
      .map((r) => {
        const leadDays = Number(r.leadTimeDays || 7);
        const leadPct = Math.min(100, Math.round((leadDays / 21) * 100));
        const isCritical = r.urgency === "CRITICAL";
        return {
          id: r.id,
          isCritical,
          category: `${r.urgency} PRIORITY · ${r.productSku}`,
          title: `${r.productName} (+${r.recommendedQuantity} units)`,
          description: r.reason,
          metric: formatCurrency(r.estimatedCost),
          tone: isCritical ? "rose" : "amber",
          icon: isCritical ? ShieldAlert : Sparkles,
          extra: (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Clock size={11} strokeWidth={1.5} />
                  Supplier Lead Window
                </span>
                <span className="text-[var(--text-primary)]">{leadDays} days</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[var(--bg-base)] overflow-hidden">
                <div
                  style={{ width: `${leadPct}%` }}
                  className={`h-full rounded-full ${
                    isCritical
                      ? "bg-[var(--status-critical)]"
                      : "bg-[var(--status-low)]"
                  }`}
                />
              </div>
            </div>
          ),
        };
      });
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

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (visibleRows) => {
    const visibleIds = visibleRows.map((r) => r.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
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
    <div className="flex-1 pb-24">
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
          subtitle="EOQ-calibrated replenishment triggers derived from live stock velocity."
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

        {/* Priority Replenishment Intelligence with lead-time meter & critical edge glow */}
        {!loading && topPriorityInsights.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Sparkles size={15} strokeWidth={1.5} className="text-[var(--status-low)]" />
              Priority Replenishment Intelligence
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topPriorityInsights.map((ins) => (
                <InsightCard
                  key={ins.id}
                  {...ins}
                  className={
                    ins.isCritical
                      ? "shadow-[0_0_24px_-6px_rgba(255,107,122,0.38)]"
                      : ""
                  }
                />
              ))}
            </div>
          </div>
        )}

        {/* Controls Bar with animated sliding filter highlight */}
        <div className="rounded-[14px] surface-raised p-4 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-[10px]">
            {["ALL", "PENDING", "APPROVED", "ORDERED", "REJECTED"].map((st) => {
              const active = activeFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setActiveFilter(st)}
                  className={`relative px-3 py-1.5 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="reorderFilterHighlight"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-[7px] bg-[var(--bg-overlay)] border border-[var(--border-strong)]"
                    />
                  )}
                  <span className="relative z-10">{st}</span>
                </button>
              );
            })}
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
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          justApprovedId={justApprovedId}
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

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 surface-overlay backdrop-blur-md rounded-[14px] px-4 py-3 flex flex-wrap items-center gap-3 max-w-[92vw]"
          >
            <span className="text-xs font-mono font-semibold text-[var(--accent-ink)] px-2">
              {selectedIds.length} selected
            </span>
            <SecondaryButton
              size="sm"
              icon={Check}
              loading={bulkLoading}
              onClick={() => handleBulkUpdate("APPROVED")}
            >
              Approve
            </SecondaryButton>
            <PrimaryButton
              size="sm"
              variant="emerald"
              icon={Truck}
              loading={bulkLoading}
              onClick={() => handleBulkUpdate("ORDERED")}
            >
              Mark Ordered
            </PrimaryButton>
            <SecondaryButton
              size="sm"
              icon={XCircle}
              loading={bulkLoading}
              onClick={() => handleBulkUpdate("REJECTED")}
            >
              Dismiss
            </SecondaryButton>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              aria-label="Clear selection"
              className="p-1.5 rounded-[8px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recommendation Detail Drawer */}
      <Drawer
        isOpen={!!selectedRec}
        onClose={() => setSelectedRec(null)}
        title={selectedRec?.productName || "Replenishment Brief"}
        subtitle={`${selectedRec?.productSku || ""} · ${selectedRec?.categoryName || "General"}`}
        badge={
          selectedRec && (
            <div className="flex items-center gap-2">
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
              <div className="p-4 rounded-[12px] surface-raised">
                <span className="micro-label block">Suggested EOQ</span>
                <span className="font-display text-3xl text-[var(--accent-ink)] tabular-nums mt-1 inline-block">
                  +{selectedRec.recommendedQuantity}
                </span>
                <span className="text-xs text-[var(--text-secondary)] ml-1.5">units</span>
              </div>
              <div className="p-4 rounded-[12px] surface-raised">
                <span className="micro-label block">Estimated Cost</span>
                <span className="font-display text-3xl text-[var(--status-low)] tabular-nums mt-1 block">
                  {formatCurrency(selectedRec.estimatedCost)}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-[12px] bg-amber-400/[0.06] border border-amber-400/25">
              <p className="micro-label text-[var(--status-low)] mb-1">
                Algorithmic Reasoning
              </p>
              <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                {selectedRec.reason}
              </p>
            </div>

            <div className="rounded-[12px] surface-raised divide-y divide-[var(--border-subtle)] text-xs">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Current On-Hand Stock</span>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {selectedRec.currentStock} units
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Safety Stock Threshold</span>
                <span className="font-mono text-[var(--text-primary)]">
                  {selectedRec.safetyStock} units
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Reorder Point (ROP)</span>
                <span className="font-mono font-semibold text-[var(--status-low)]">
                  {selectedRec.reorderPoint} units
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[var(--text-secondary)]">Supplier Lead Time</span>
                <span className="font-mono text-[var(--text-primary)]">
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
