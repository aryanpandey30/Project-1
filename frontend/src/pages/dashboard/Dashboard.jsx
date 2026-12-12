import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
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
import { formatCurrency, formatNumber } from "../../design/tokens";

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [chartMode, setChartMode] = useState("area");
  const [periodFilter, setPeriodFilter] = useState("ALL");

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

  const filteredTrend = useMemo(() => {
    const raw = data?.monthlySalesTrend || [];
    if (periodFilter === "3M") return raw.slice(-3);
    if (periodFilter === "6M") return raw.slice(-6);
    return raw;
  }, [data, periodFilter]);

  const sparklineValues = useMemo(
    () => (data?.monthlySalesTrend || []).map((item) => Number(item.revenue || 0)),
    [data]
  );

  const stockDistribution = useMemo(
    () => [
      { name: "Healthy", value: Number(data?.inStockCount || 0), color: "#26D99A" },
      { name: "Low Stock", value: Number(data?.lowStockCount || 0), color: "#FFB84D" },
      { name: "Critical", value: Number(data?.outOfStockCount || 0), color: "#FF647C" },
      { name: "Overstock", value: Number(data?.overstockedCount || 0), color: "#7957FF" },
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
        title="Overview"
        breadcrumbs={[{ label: "DemandOpt AI" }, { label: "Overview" }]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6">
        <PageHeader
          title="Overview"
          subtitle="Monitor your inventory performance, demand patterns, and operational health."
          accent="dashboard"
          icon={Activity}
          badge={
            lastUpdated
              ? `Updated ${lastUpdated.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`
              : undefined
          }
          actions={
            <>
              <div className="inline-flex items-center p-1 bg-[#0D1222] border border-white/[0.075] rounded-[10px]">
                {[
                  { id: "ALL", label: "All Months" },
                  { id: "6M", label: "6M" },
                  { id: "3M", label: "3M" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPeriodFilter(opt.id)}
                    className={`px-2.5 py-1 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
                      periodFilter === opt.id
                        ? "bg-[#7957FF]/20 text-[#F4F5FF] border border-[#7957FF]/35"
                        : "text-[#9BA6BD] hover:text-[#F4F5FF]"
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
                <PrimaryButton size="sm" icon={Sparkles}>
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
              <MetricCard
                priority="primary"
                title="Inventory Valuation"
                value={formatCurrency(data?.totalInventoryValue)}
                numericValue={Number(data?.totalInventoryValue || 0)}
                formatter={(v) => formatCurrency(v)}
                subtitle={`${formatNumber(data?.totalProducts)} active catalog SKUs`}
                icon={IndianRupee}
                accent="emerald"
              />

              <MetricCard
                priority="primary"
                title="Gross Sales Revenue"
                value={formatCurrency(data?.totalSalesRevenue)}
                numericValue={Number(data?.totalSalesRevenue || 0)}
                formatter={(v) => formatCurrency(v)}
                subtitle={`${formatNumber(data?.totalSalesCount)} historical orders`}
                icon={TrendingUp}
                accent="violet"
                sparklineData={sparklineValues}
              />

              <MetricCard
                title="Stock Alerts"
                value={formatNumber(data?.criticalAlertsCount)}
                numericValue={Number(data?.criticalAlertsCount || 0)}
                formatter={(v) => formatNumber(Math.round(v))}
                subtitle={`${data?.outOfStockCount || 0} Critical · ${data?.lowStockCount || 0} Low Stock`}
                icon={AlertTriangle}
                accent="rose"
              />

              <MetricCard
                title="Pending Reorders"
                value={formatNumber(data?.pendingReordersCount)}
                numericValue={Number(data?.pendingReordersCount || 0)}
                formatter={(v) => formatNumber(Math.round(v))}
                subtitle="EOQ replenishment queue"
                icon={RefreshCw}
                accent="amber"
              />
            </div>

            {/* Secondary Operational Metrics Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-[12px] bg-[#131A2B]/80 border border-white/[0.065] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Package size={15} className="text-[#9177FF]" />
                  <span className="text-xs text-[#9BA6BD]">Tracked Products</span>
                </div>
                <span className="text-sm font-mono font-semibold text-[#F4F5FF] tabular-nums">
                  {formatNumber(data?.totalProducts)} SKUs
                </span>
              </div>

              <div className="rounded-[12px] bg-[#131A2B]/80 border border-white/[0.065] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={15} className="text-[#26D99A]" />
                  <span className="text-xs text-[#9BA6BD]">Healthy Stock Ratio</span>
                </div>
                <span className="text-sm font-mono font-semibold text-[#26D99A] tabular-nums">
                  {healthyPct}%
                </span>
              </div>

              <div className="rounded-[12px] bg-[#131A2B]/80 border border-white/[0.065] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrainCircuit size={15} className="text-[#42D6FF]" />
                  <span className="text-xs text-[#9BA6BD]">Active AI Forecasts</span>
                </div>
                <span className="text-sm font-mono font-semibold text-[#42D6FF] tabular-nums">
                  {data?.recentForecasts?.length || 0} models
                </span>
              </div>
            </div>
          </>
        )}

        {/* Main Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ChartCard
              title="Monthly Historical Sales Revenue"
              subtitle="Aggregated transaction revenue feeding time-series demand models"
              loading={loading}
              isEmpty={!loading && filteredTrend.length === 0}
              emptyTitle="No historical revenue data"
              emptyDescription="Record sales transactions to unlock monthly revenue analytics."
              badge={
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#7957FF]/12 text-[#9177FF] border border-[#7957FF]/25 tabular-nums">
                  Total {formatCurrency(data?.totalSalesRevenue)}
                </span>
              }
              actions={
                <div className="inline-flex items-center p-0.5 bg-[#0D1222] border border-white/[0.08] rounded-[9px]">
                  <button
                    type="button"
                    onClick={() => setChartMode("area")}
                    className={`px-2.5 py-1 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
                      chartMode === "area"
                        ? "bg-[#192238] text-[#F4F5FF]"
                        : "text-[#9BA6BD] hover:text-[#F4F5FF]"
                    }`}
                  >
                    Area
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode("bar")}
                    className={`px-2.5 py-1 rounded-[7px] text-xs font-medium transition-colors cursor-pointer ${
                      chartMode === "bar"
                        ? "bg-[#192238] text-[#F4F5FF]"
                        : "text-[#9BA6BD] hover:text-[#F4F5FF]"
                    }`}
                  >
                    Bar
                  </button>
                </div>
              }
              height="h-72"
            >
              <RevenueTrendChart
                data={filteredTrend}
                mode={chartMode}
                accentHex="#7957FF"
                secondaryHex="#42D6FF"
              />
            </ChartCard>
          </div>

          <div>
            {loading ? (
              <ChartSkeleton height="h-72" />
            ) : (
              <ChartCard
                title="Inventory Health Breakdown"
                subtitle="Real-time SKU distribution by stock state"
                height="h-52"
                isEmpty={totalTrackedStock === 0}
                emptyTitle="No inventory records"
                footer={
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {stockDistribution.map((item) => {
                      const pct =
                        totalTrackedStock > 0
                          ? ((item.value / totalTrackedStock) * 100).toFixed(0)
                          : 0;
                      return (
                        <div
                          key={item.name}
                          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#0D1222]/80 border border-white/[0.05]"
                        >
                          <span className="flex items-center gap-1.5 text-[#9BA6BD]">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.name}
                          </span>
                          <span className="font-mono font-semibold text-[#F4F5FF] tabular-nums">
                            {item.value}{" "}
                            <span className="text-[10px] text-[#69758D]">({pct}%)</span>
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
                />
              </ChartCard>
            )}
          </div>
        </div>

        {/* Lower Intelligence Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Low Stock Alerts */}
          <div className="rounded-[14px] border border-white/[0.075] bg-[#131A2B] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-[#FF647C]/12 text-[#FF647C] border border-[#FF647C]/25">
                    <AlertTriangle size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#F4F5FF]">
                      Active Low Stock Alerts
                    </h3>
                    <p className="text-xs text-[#69758D]">
                      SKUs at or below reorder point
                    </p>
                  </div>
                </div>
                <Link
                  to="/inventory"
                  className="text-xs font-medium text-[#9177FF] hover:text-[#42D6FF] inline-flex items-center gap-1 transition-colors"
                >
                  View inventory <ArrowRight size={12} />
                </Link>
              </div>

              <div className="space-y-2.5">
                {!data?.lowStockAlerts || data.lowStockAlerts.length === 0 ? (
                  <EmptyState
                    compact
                    icon={ShieldCheck}
                    accent="emerald"
                    title="All Stock Levels Healthy"
                    description="No SKUs are currently breaching safety stock thresholds."
                  />
                ) : (
                  data.lowStockAlerts.slice(0, 4).map((al) => (
                    <div
                      key={al.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-[12px] bg-[#0D1222]/85 border border-white/[0.065] hover:border-white/[0.12] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#FF647C]">
                            {al.productSku}
                          </span>
                          <span className="text-sm font-medium text-[#F4F5FF] truncate">
                            {al.productName}
                          </span>
                        </div>
                        <p className="text-xs text-[#69758D] font-mono mt-1 tabular-nums">
                          Safety: {al.safetyStock} · ROP: {al.reorderPoint}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-xs font-mono font-semibold text-[#F4F5FF] tabular-nums">
                          {al.currentStock} left
                        </span>
                        <StatusBadge status={al.status} size="sm" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Top Replenishment Suggestions */}
          <div className="rounded-[14px] border border-white/[0.075] bg-[#131A2B] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-[#FFB84D]/12 text-[#FFB84D] border border-[#FFB84D]/25">
                    <RefreshCw size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#F4F5FF]">
                      Top Replenishment Suggestions
                    </h3>
                    <p className="text-xs text-[#69758D]">
                      EOQ-backed purchase recommendations
                    </p>
                  </div>
                </div>
                <Link
                  to="/reorders"
                  className="text-xs font-medium text-[#9177FF] hover:text-[#42D6FF] inline-flex items-center gap-1 transition-colors"
                >
                  Manage reorders <ArrowRight size={12} />
                </Link>
              </div>

              <div className="space-y-2.5">
                {!data?.topReorderSuggestions ||
                data.topReorderSuggestions.length === 0 ? (
                  <EmptyState
                    compact
                    icon={BarChart2}
                    accent="amber"
                    title="No Pending Replenishments"
                    description="Run reorder optimization analysis to check EOQ triggers."
                  />
                ) : (
                  data.topReorderSuggestions.slice(0, 4).map((rec) => (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-[12px] bg-[#0D1222]/85 border border-white/[0.065] hover:border-white/[0.12] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-[#F4F5FF] truncate">
                            {rec.productName}
                          </span>
                          <StatusBadge status={rec.urgency} size="sm" />
                        </div>
                        <p className="text-xs text-[#9BA6BD] truncate mt-1 max-w-sm">
                          {rec.reason}
                        </p>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <span className="font-mono font-semibold text-sm text-[#42D6FF] block">
                          +{rec.recommendedQuantity} units
                        </span>
                        <span className="text-xs font-mono text-[#69758D]">
                          {formatCurrency(rec.estimatedCost)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Forecasts Summary Strip (when available) */}
        {data?.recentForecasts && data.recentForecasts.length > 0 && (
          <div className="rounded-[14px] border border-white/[0.075] bg-[#131A2B] p-5">
            <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#42D6FF]/12 text-[#42D6FF] border border-[#42D6FF]/25">
                  <BrainCircuit size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#F4F5FF]">
                    Recent AI Demand Predictions
                  </h3>
                  <p className="text-xs text-[#69758D]">
                    Latest model outputs across catalog SKUs
                  </p>
                </div>
              </div>
              <Link
                to="/forecasts"
                className="text-xs font-medium text-[#42D6FF] hover:underline inline-flex items-center gap-1"
              >
                Open Forecasting Console <ArrowRight size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {data.recentForecasts.slice(0, 4).map((f) => (
                <div
                  key={f.id}
                  className="p-3.5 rounded-[12px] bg-[#0D1222]/80 border border-white/[0.065] flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#42D6FF]">
                      {f.productSku}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-[#9BA6BD]">
                      {f.targetPeriod}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#F4F5FF] truncate">
                    {f.productName}
                  </p>
                  <div className="flex items-baseline justify-between pt-2 border-t border-white/[0.05] tabular-nums">
                    <span className="text-base font-mono font-semibold text-[#26D99A]">
                      {f.predictedDemand} units
                    </span>
                    <span className="text-[11px] font-mono text-[#69758D] flex items-center gap-1">
                      <Clock size={10} />
                      {f.accuracyMetric || "92.0"}% acc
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
