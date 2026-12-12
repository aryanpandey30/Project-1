import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Package,
  IndianRupee,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  ArrowRight,
  BarChart2,
  Activity,
  BrainCircuit,
  ShieldCheck,
  Clock,
  Sparkles,
} from "lucide-react";
import Header from "../../components/layout/Header";
import PageHeader from "../../components/ui/PageHeader";
import MetricCard from "../../components/ui/MetricCard";
import StatusBadge from "../../components/ui/StatusBadge";
import EmptyState from "../../components/ui/EmptyState";
import { MetricGridSkeleton, ChartSkeleton } from "../../components/ui/LoadingSkeleton";
import { PrimaryButton, SecondaryButton } from "../../components/ui/Button";
import ChartCard from "../../components/charts/ChartCard";
import {
  RevenueTrendChart,
  HealthDonutChart,
} from "../../components/charts/AnalyticsCharts";
import { getDashboardSummary } from "../../services/dashboardService";
import {
  formatCurrency,
  formatNumber,
  sortChronologicalMonths,
} from "../../design/tokens";

const staggerCard = (index) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: {
    delay: index * 0.04,
    duration: 0.25,
    ease: [0.16, 1, 0.3, 1],
  },
});

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [chartMode, setChartMode] = useState("area");
  const [periodFilter, setPeriodFilter] = useState("ALL");
  const [hoveredDonutSegment, setHoveredDonutSegment] = useState(null);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      else setLoading(true);
      const res = await getDashboardSummary();
      setData(res);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Failed to load dashboard summary", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Chronologically sorted trend (fixes Dec -> Sep reverse ordering)
  const chronologicalTrend = useMemo(
    () => sortChronologicalMonths(data?.monthlySalesTrend || [], "month"),
    [data]
  );

  const filteredTrend = useMemo(() => {
    if (periodFilter === "3M") return chronologicalTrend.slice(-3);
    if (periodFilter === "6M") return chronologicalTrend.slice(-6);
    return chronologicalTrend;
  }, [chronologicalTrend, periodFilter]);

  const sparklineValues = useMemo(
    () => chronologicalTrend.map((item) => Number(item.revenue || 0)),
    [chronologicalTrend]
  );

  const stockDistribution = useMemo(
    () => [
      { name: "Healthy", value: Number(data?.inStockCount || 0), color: "#34D399" },
      { name: "Low Stock", value: Number(data?.lowStockCount || 0), color: "#FFB347" },
      { name: "Critical", value: Number(data?.outOfStockCount || 0), color: "#FF6B7A" },
      { name: "Overstock", value: Number(data?.overstockedCount || 0), color: "#38BDF8" },
    ],
    [data]
  );

  const totalTrackedStock = stockDistribution.reduce((s, d) => s + d.value, 0);
  const healthyPct =
    totalTrackedStock > 0
      ? ((Number(data?.inStockCount || 0) / totalTrackedStock) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Command Surface"
        breadcrumbs={[{ label: "DemandOpt AI" }, { label: "Command Surface" }]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6">
        <PageHeader
          title="Command Surface"
          subtitle="Live inventory telemetry, demand velocity, and automated EOQ replenishment."
          accent="dashboard"
          icon={Activity}
          badge={
            lastUpdated
              ? `Synced ${lastUpdated.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`
              : undefined
          }
          actions={
            <>
              <div className="inline-flex items-center p-1 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-[10px]">
                {[
                  { id: "ALL", label: "All" },
                  { id: "6M", label: "6M" },
                  { id: "3M", label: "3M" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPeriodFilter(opt.id)}
                    className={`px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors cursor-pointer ${
                      periodFilter === opt.id
                        ? "bg-[var(--bg-overlay)] text-[var(--text-primary)] border border-[var(--border-strong)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <SecondaryButton
                size="sm"
                icon={RefreshCw}
                loading={refreshing}
                onClick={() => fetchSummary(true)}
              >
                Refresh
              </SecondaryButton>

              <Link to="/forecasts">
                <PrimaryButton size="sm" icon={Sparkles} shimmer>
                  Run AI Forecast
                </PrimaryButton>
              </Link>
            </>
          }
        />

        {/* Primary KPI Row */}
        {loading ? (
          <MetricGridSkeleton count={4} />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <motion.div {...staggerCard(0)}>
                <MetricCard
                  priority="primary"
                  title="Inventory Valuation"
                  value={formatCurrency(data?.totalInventoryValue)}
                  numericValue={Number(data?.totalInventoryValue || 0)}
                  formatter={(v) => formatCurrency(v)}
                  subtitle={`${formatNumber(data?.totalProducts)} active catalog SKUs`}
                  icon={IndianRupee}
                  accent="cyan"
                />
              </motion.div>

              <motion.div {...staggerCard(1)}>
                <MetricCard
                  title="Gross Sales Revenue"
                  value={formatCurrency(data?.totalSalesRevenue)}
                  numericValue={Number(data?.totalSalesRevenue || 0)}
                  formatter={(v) => formatCurrency(v)}
                  subtitle={`${formatNumber(data?.totalSalesCount)} historical orders`}
                  icon={TrendingUp}
                  accent="violet"
                  sparklineData={sparklineValues}
                />
              </motion.div>

              <motion.div {...staggerCard(2)}>
                <MetricCard
                  title="Stock Alerts"
                  value={formatNumber(data?.criticalAlertsCount)}
                  numericValue={Number(data?.criticalAlertsCount || 0)}
                  formatter={(v) => formatNumber(Math.round(v))}
                  subtitle={`${data?.outOfStockCount || 0} Critical · ${data?.lowStockCount || 0} Low Stock`}
                  icon={AlertTriangle}
                  accent="rose"
                />
              </motion.div>

              <motion.div {...staggerCard(3)}>
                <MetricCard
                  title="Pending Reorders"
                  value={formatNumber(data?.pendingReordersCount)}
                  numericValue={Number(data?.pendingReordersCount || 0)}
                  formatter={(v) => formatNumber(Math.round(v))}
                  subtitle="Automated EOQ queue"
                  icon={RefreshCw}
                  accent="amber"
                />
              </motion.div>
            </div>

            {/* Secondary Operational Metrics Bar */}
            <motion.div
              {...staggerCard(4)}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <div className="rounded-[10px] surface-raised px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Package size={14} strokeWidth={1.5} className="text-[var(--secondary)]" />
                  <span className="text-xs text-[var(--text-secondary)]">Tracked SKUs</span>
                </div>
                <span className="text-sm font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {formatNumber(data?.totalProducts)}
                </span>
              </div>

              <div className="rounded-[10px] surface-raised px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={14} strokeWidth={1.5} className="text-[var(--status-healthy)]" />
                  <span className="text-xs text-[var(--text-secondary)]">Healthy Stock Ratio</span>
                </div>
                <span className="text-sm font-mono font-semibold text-[var(--status-healthy)] tabular-nums">
                  {healthyPct}%
                </span>
              </div>

              <div className="rounded-[10px] surface-raised px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrainCircuit size={14} strokeWidth={1.5} className="text-[var(--accent-ink)]" />
                  <span className="text-xs text-[var(--text-secondary)]">Active Models</span>
                </div>
                <span className="text-sm font-mono font-semibold text-[var(--accent-ink)] tabular-nums">
                  {data?.recentForecasts?.length || 0} forecasts
                </span>
              </div>
            </motion.div>
          </>
        )}

        {/* Main Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ChartCard
              title="Monthly Historical Sales Revenue"
              subtitle="Chronological transaction revenue feeding demand models"
              loading={loading}
              isEmpty={!loading && filteredTrend.length === 0}
              emptyTitle="No historical revenue recorded"
              emptyDescription="Record sales orders to plot chronological revenue trends."
              badge={
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-[6px] bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)] tabular-nums">
                  Total {formatCurrency(data?.totalSalesRevenue)}
                </span>
              }
              actions={
                <div className="inline-flex items-center p-0.5 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-[10px]">
                  {["area", "bar"].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setChartMode(mode)}
                      className={`px-2.5 py-1 rounded-[6px] text-xs font-medium capitalize transition-colors cursor-pointer ${
                        chartMode === mode
                          ? "bg-[var(--bg-overlay)] text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              }
              height="h-72"
            >
              <RevenueTrendChart
                data={filteredTrend}
                mode={chartMode}
                accentHex="#C6F432"
                secondaryHex="#8B7CFF"
              />
            </ChartCard>
          </div>

          <div>
            {loading ? (
              <ChartSkeleton height="h-72" />
            ) : (
              <ChartCard
                title="Inventory Health Breakdown"
                subtitle="Catalog SKU distribution by stock band"
                height="h-52"
                isEmpty={totalTrackedStock === 0}
                emptyTitle="No inventory records"
                footer={
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {stockDistribution.map((item) => {
                      const pct =
                        totalTrackedStock > 0
                          ? ((item.value / totalTrackedStock) * 100).toFixed(0)
                          : 0;
                      const isHighlighted = hoveredDonutSegment === item.name;
                      return (
                        <div
                          key={item.name}
                          onMouseEnter={() => setHoveredDonutSegment(item.name)}
                          onMouseLeave={() => setHoveredDonutSegment(null)}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-[8px] border transition-colors cursor-default ${
                            isHighlighted
                              ? "bg-[var(--bg-overlay)] border-[var(--border-strong)]"
                              : "bg-[var(--bg-base)]/60 border-[var(--border-subtle)]"
                          }`}
                        >
                          <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.name}
                          </span>
                          <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                            {item.value}{" "}
                            <span className="text-[10px] text-[var(--text-muted)]">
                              {pct}%
                            </span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                }
              >
                <HealthDonutChart
                  data={stockDistribution}
                  centerLabel="Tracked SKUs"
                  centerValue={totalTrackedStock}
                  unitLabel="SKUs"
                  activeSegment={hoveredDonutSegment}
                  onHoverSegment={setHoveredDonutSegment}
                />
              </ChartCard>
            )}
          </div>
        </div>

        {/* Lower Intelligence Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Low Stock Alerts with severity bar + stock vs ROP meter */}
          <div className="rounded-[14px] surface-raised p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={15} strokeWidth={1.5} className="text-[var(--status-critical)]" />
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Active Low Stock Alerts
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      SKUs at or below reorder threshold
                    </p>
                  </div>
                </div>
                <Link
                  to="/inventory"
                  className="text-xs font-medium text-[var(--accent-ink)] hover:underline inline-flex items-center gap-1"
                >
                  Inventory <ArrowRight size={12} strokeWidth={1.5} />
                </Link>
              </div>

              <div className="space-y-2.5">
                {!data?.lowStockAlerts || data.lowStockAlerts.length === 0 ? (
                  <EmptyState
                    compact
                    icon={ShieldCheck}
                    accent="emerald"
                    title="All thresholds nominal"
                    description="No SKUs are breaching safety stock buffers."
                  />
                ) : (
                  data.lowStockAlerts.slice(0, 4).map((al) => {
                    const isCritical = al.currentStock === 0 || al.status === "OUT_OF_STOCK";
                    const rop = Math.max(1, Number(al.reorderPoint || 1));
                    const fillPct = Math.min(100, Math.round((Number(al.currentStock || 0) / rop) * 100));

                    return (
                      <div
                        key={al.id}
                        className="relative overflow-hidden flex items-center justify-between gap-3 p-3.5 pl-4 rounded-[10px] bg-[var(--bg-base)]/80 border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r ${
                            isCritical
                              ? "bg-[var(--status-critical)]"
                              : "bg-[var(--status-low)]"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-[var(--status-critical)]">
                              {al.productSku}
                            </span>
                            <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                              {al.productName}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center gap-3">
                            <div className="w-24 h-1.5 rounded-full bg-[var(--bg-overlay)] overflow-hidden">
                              <div
                                style={{ width: `${fillPct}%` }}
                                className={`h-full rounded-full ${
                                  isCritical
                                    ? "bg-[var(--status-critical)]"
                                    : "bg-[var(--status-low)]"
                                }`}
                              />
                            </div>
                            <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                              {al.currentStock} / {al.reorderPoint} ROP
                            </span>
                          </div>
                        </div>
                        <StatusBadge status={al.status} size="sm" />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Top Replenishment Suggestions with mini current vs recommended bar */}
          <div className="rounded-[14px] surface-raised p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <RefreshCw size={15} strokeWidth={1.5} className="text-[var(--status-low)]" />
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Replenishment Queue
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      EOQ-sized purchase recommendations
                    </p>
                  </div>
                </div>
                <Link
                  to="/reorders"
                  className="text-xs font-medium text-[var(--accent-ink)] hover:underline inline-flex items-center gap-1"
                >
                  Reorders <ArrowRight size={12} strokeWidth={1.5} />
                </Link>
              </div>

              <div className="space-y-2.5">
                {!data?.topReorderSuggestions ||
                data.topReorderSuggestions.length === 0 ? (
                  <EmptyState
                    compact
                    icon={BarChart2}
                    accent="amber"
                    title="No pending replenishments"
                    description="Run reorder optimization to inspect EOQ triggers."
                  />
                ) : (
                  data.topReorderSuggestions.slice(0, 4).map((rec) => {
                    const curr = Number(rec.currentStock || 0);
                    const add = Number(rec.recommendedQuantity || 0);
                    const totalAfter = Math.max(1, curr + add);
                    const currPct = Math.round((curr / totalAfter) * 100);
                    const addPct = 100 - currPct;

                    return (
                      <div
                        key={rec.id}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-[10px] bg-[var(--bg-base)]/80 border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                              {rec.productName}
                            </span>
                            <StatusBadge status={rec.urgency} size="sm" />
                          </div>
                          <div className="mt-2 flex items-center gap-2.5">
                            <div
                              className="w-28 h-1.5 rounded-full bg-[var(--bg-overlay)] overflow-hidden flex gap-0.5"
                              title={`Current: ${curr} · Recommended: +${add}`}
                            >
                              <div
                                style={{ width: `${currPct}%` }}
                                className="h-full bg-[var(--text-muted)] rounded-l-full"
                              />
                              <div
                                style={{ width: `${addPct}%` }}
                                className="h-full bg-[var(--accent)] rounded-r-full"
                              />
                            </div>
                            <span className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                              {curr} → {curr + add} units
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <span className="font-mono font-semibold text-sm text-[var(--accent-ink)] block">
                            +{rec.recommendedQuantity}
                          </span>
                          <span className="text-xs font-mono text-[var(--text-muted)]">
                            {formatCurrency(rec.estimatedCost)}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recent AI Demand Predictions */}
        {data?.recentForecasts && data.recentForecasts.length > 0 && (
          <div className="rounded-[14px] surface-raised p-5">
            <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <BrainCircuit size={15} strokeWidth={1.5} className="text-[var(--accent-ink)]" />
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Recent Demand Predictions
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Latest model projections across tracked SKUs
                  </p>
                </div>
              </div>
              <Link
                to="/forecasts"
                className="text-xs font-medium text-[var(--accent-ink)] hover:underline inline-flex items-center gap-1"
              >
                Forecast Console <ArrowRight size={12} strokeWidth={1.5} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {data.recentForecasts.slice(0, 4).map((f) => (
                <div
                  key={f.id}
                  className="p-3.5 rounded-[10px] bg-[var(--bg-base)]/80 border border-[var(--border-subtle)] flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--accent-ink)]">
                      {f.productSku}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-[6px] bg-[var(--bg-overlay)] text-[var(--text-secondary)]">
                      {f.targetPeriod}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                    {f.productName}
                  </p>
                  <div className="flex items-baseline justify-between pt-2 border-t border-[var(--border-subtle)] tabular-nums">
                    <span className="text-base font-mono font-semibold text-[var(--status-healthy)]">
                      {f.predictedDemand} units
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-1">
                      <Clock size={10} strokeWidth={1.5} />
                      {f.accuracyMetric || "92.0"}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
