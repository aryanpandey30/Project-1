import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  BrainCircuit,
  Play,
  History,
  Flame,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  CheckCircle2,
  Activity,
} from "lucide-react";
import Header from "../../components/layout/Header";
import PageHeader from "../../components/ui/PageHeader";
import MetricCard from "../../components/ui/MetricCard";
import InsightCard from "../../components/ui/InsightCard";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { Units } from "../../components/ui/Display";
import { PrimaryButton, SecondaryButton } from "../../components/ui/Button";
import ForecastChart from "../../components/forecast/ForecastChart";
import ForecastTable from "../../components/forecast/ForecastTable";
import SelectField from "../../components/common/SelectField";
import ChartCard from "../../components/charts/ChartCard";
import { HorizontalBarComparison } from "../../components/charts/AnalyticsCharts";
import { getAllProducts } from "../../services/productService";
import {
  generateForecast,
  getAllLatestForecasts,
  runBatchForecasting,
} from "../../services/forecastService";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  formatUnits,
  formatPercent,
  formatRange,
  formatInt,
} from "../../lib/format";

const PAGE_SIZE = 8;

const ForecastView = () => {
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [period, setPeriod] = useState("MONTHLY");
  const [algorithm, setAlgorithm] = useState("ENSEMBLE");
  const [eventSurgeActive, setEventSurgeActive] = useState(false);
  const [eventName, setEventName] = useState("Diwali Festive Season (+40% Spike)");
  const [forecasts, setForecasts] = useState([]);
  const [activeForecast, setActiveForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [thinkingStage, setThinkingStage] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const [batchLoading, setBatchLoading] = useState(false);
  const [showBatchConfirm, setShowBatchConfirm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const { isAdmin } = useAuth();
  const { success, error } = useToast();

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (!loading) {
      setThinkingStage(0);
      return;
    }
    const timer = setInterval(() => {
      setThinkingStage((prev) => Math.min(2, prev + 1));
    }, 380);
    return () => clearInterval(timer);
  }, [loading]);

  const fetchInitialData = async () => {
    try {
      setInitialLoading(true);
      const [prods, latest] = await Promise.all([
        getAllProducts(),
        getAllLatestForecasts(),
      ]);
      const prodList = Array.isArray(prods) ? prods : [];
      setProducts(prodList);
      setForecasts(Array.isArray(latest) ? latest : []);
      if (prodList.length > 0) {
        setSelectedProductId(String(prodList[0].id));
      }
    } catch (err) {
      console.error("Failed to load initial forecasting data", err);
    } finally {
      setInitialLoading(false);
    }
  };

  const runForecastFor = async (prodId = selectedProductId) => {
    if (!prodId) return;
    try {
      setLoading(true);
      const result = await generateForecast({
        productId: Number(prodId),
        targetPeriod: period,
        preferredAlgorithm: algorithm,
        eventSurgeActive,
        eventName: eventSurgeActive ? eventName : null,
      });
      setActiveForecast(result);

      const updated = await getAllLatestForecasts();
      setForecasts(Array.isArray(updated) ? updated : []);
      success(
        eventSurgeActive
          ? `Forecast with seasonal factor (${eventName}) computed!`
          : "AI demand forecast generated successfully!"
      );
    } catch (err) {
      error(err.response?.data?.message || "Failed to generate demand forecast");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateForecast = async (e) => {
    e.preventDefault();
    await runForecastFor(selectedProductId);
  };

  const handleBatchRun = async () => {
    try {
      setBatchLoading(true);
      await runBatchForecasting();
      const updated = await getAllLatestForecasts();
      setForecasts(Array.isArray(updated) ? updated : []);
      setShowBatchConfirm(false);
      success("Batch demand forecasting completed across all catalog SKUs!");
    } catch (err) {
      error("Failed to run batch forecasting");
    } finally {
      setBatchLoading(false);
    }
  };

  const currentSelectedProduct = useMemo(
    () => products.find((p) => String(p.id) === String(selectedProductId)),
    [products, selectedProductId]
  );

  const insights = useMemo(() => {
    if (!activeForecast) return [];
    const list = [];

    const growth = Number(activeForecast.growthTrendPercentage || 0);
    if (growth > 5) {
      list.push({
        category: "Demand Momentum",
        title: "Upward Demand Trajectory Detected",
        description: `Recent historical sales velocity increased by ${formatPercent(growth, { signed: true })} compared to the earlier half of the observation window.`,
        metric: `${formatPercent(growth, { signed: true })} trend`,
        tone: "emerald",
        icon: TrendingUp,
      });
    } else if (growth < -5) {
      list.push({
        category: "Demand Momentum",
        title: "Softening Demand Pattern",
        description: `Historical order velocity shifted by ${formatPercent(growth, { signed: true })} versus the prior baseline window. Monitor safety stock caps to prevent overstocking.`,
        metric: `${formatPercent(growth, { signed: true })} trend`,
        tone: "amber",
        icon: TrendingDown,
      });
    } else {
      list.push({
        category: "Demand Momentum",
        title: "Stable Baseline Consumption",
        description: `Demand remains steady (${formatPercent(growth, { signed: true })} variance) across ${formatInt(
          activeForecast.historicalDataPoints || 0
        )} observed historical intervals.`,
        metric: `${formatPercent(growth, { signed: true })} variance`,
        tone: "cyan",
        icon: Activity,
      });
    }

    if (currentSelectedProduct) {
      const currentStock = Number(currentSelectedProduct.currentStock || 0);
      const predicted = Number(activeForecast.predictedDemand || 0);
      const deficit = predicted - currentStock;
      if (deficit > 0) {
        list.push({
          category: "Stockout Risk",
          title: "Projected Demand Exceeds On-Hand Stock",
          description: `Current stock (${formatUnits(currentStock)}) is ${formatUnits(deficit)} below the predicted ${activeForecast.targetPeriod?.toLowerCase()} requirement (${formatUnits(predicted)}).`,
          metric: `${formatUnits(-deficit, { signed: true })} gap`,
          tone: "rose",
          icon: ShieldAlert,
        });
      } else {
        list.push({
          category: "Inventory Coverage",
          title: "Sufficient Stock for Forecast Horizon",
          description: `Current stock (${formatUnits(currentStock)}) covers the predicted ${activeForecast.targetPeriod?.toLowerCase()} demand of ${formatUnits(predicted)} with ${formatUnits(Math.abs(
            deficit
          ))} remaining.`,
          metric: `${formatUnits(Math.abs(deficit), { signed: true })} buffer`,
          tone: "emerald",
          icon: CheckCircle2,
        });
      }
    }

    list.push({
      category: "Model Telemetry",
      title: `${activeForecast.algorithmUsed} Calibration`,
      description: eventSurgeActive
        ? `Seasonal surge multiplier (Sₜ = 1.40) applied for "${eventName}" on top of ${formatInt(activeForecast.historicalDataPoints)} data points.`
        : `Computed from ${formatInt(activeForecast.historicalDataPoints)} historical data points with a 95% confidence band of ${formatRange(activeForecast.confidenceLower, activeForecast.confidenceUpper, "units")}.`,
      metric: `${formatPercent(activeForecast.accuracyMetric)} accuracy`,
      tone: eventSurgeActive ? "amber" : "violet",
      icon: eventSurgeActive ? Flame : BrainCircuit,
    });

    return list;
  }, [activeForecast, currentSelectedProduct, eventSurgeActive, eventName]);

  const comparisonData = useMemo(() => {
    const seen = new Map();
    forecasts.forEach((f) => {
      if (!seen.has(f.productSku)) {
        seen.set(f.productSku, {
          name: f.productSku,
          value: Number(f.predictedDemand || 0),
        });
      }
    });
    return Array.from(seen.values()).slice(0, 6);
  }, [forecasts]);

  const totalPages = Math.max(1, Math.ceil(forecasts.length / PAGE_SIZE));
  const paginatedForecasts = forecasts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="flex-1 pb-12">
      <Header
        title="AI Demand Forecast"
        breadcrumbs={[
          { label: "DemandOpt AI", to: "/dashboard" },
          { label: "Analytics" },
          { label: "AI Demand Forecast" },
        ]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto space-y-6">
        <PageHeader
          title="AI Demand Forecast"
          subtitle="Time-series modeling, seasonal multiplier indexation, and 95% confidence horizons."
          accent="forecasts"
          icon={BrainCircuit}
          badge="Time-Series ML"
          actions={
            isAdmin && (
              <SecondaryButton
                size="sm"
                icon={Sparkles}
                loading={batchLoading}
                onClick={() => setShowBatchConfirm(true)}
              >
                Batch Run All SKUs
              </SecondaryButton>
            )
          }
        />

        {/* Forecast Configuration Console */}
        <form
          onSubmit={handleGenerateForecast}
          className="rounded-[14px] surface-raised p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Forecast Configuration Console
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Configure target SKU, horizon, ML algorithm, and seasonal surge indexation.
              </p>
            </div>
            {currentSelectedProduct && (
              <span className="num-caption px-2.5 py-1 rounded-[6px] bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)] self-start inline-flex items-center gap-1.5">
                <span>On-hand:</span>
                <Units value={currentSelectedProduct.currentStock} className="font-semibold" />
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <SelectField
                label="Target Product"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                options={products.map((p) => ({
                  value: String(p.id),
                  label: `${p.sku} — ${p.name} (Stock: ${p.currentStock})`,
                }))}
                placeholder="Select product to forecast..."
                required
                className="mb-0"
              />
            </div>

            <SelectField
              label="Forecast Horizon"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              options={[
                { value: "WEEKLY", label: "Weekly Horizon" },
                { value: "MONTHLY", label: "Monthly Horizon" },
                { value: "QUARTERLY", label: "Quarterly Horizon" },
              ]}
              className="mb-0"
            />

            <SelectField
              label="Forecasting Algorithm"
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value)}
              options={[
                { value: "ENSEMBLE", label: "Hybrid Ensemble (Recommended)" },
                { value: "HOLT_WINTERS_SEASONAL", label: "Holt-Winters Seasonal" },
                { value: "EXPONENTIAL_SMOOTHING", label: "Exponential Smoothing" },
                { value: "LINEAR_TREND", label: "Linear Trend (OLS)" },
                { value: "MOVING_AVERAGE", label: "Weighted Moving Average" },
              ]}
              className="mb-0"
            />
          </div>

          {/* Seasonal Event Surge Panel with spring thumb toggle */}
          <div className="p-4 rounded-[10px] bg-[var(--bg-base)] border border-[var(--border-subtle)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Flame size={16} strokeWidth={1.5} className="text-[var(--status-low)] mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                    Event &amp; Promotion Surge Marker
                  </h4>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    Applies seasonal multiplier (Sₜ = 1.40) for festivals or campaigns without
                    skewing baseline demand.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={eventSurgeActive}
                aria-label="Toggle event and promotion surge marker"
                onClick={() => setEventSurgeActive((prev) => !prev)}
                className="inline-flex items-center gap-2.5 cursor-pointer shrink-0"
              >
                <span
                  className={`relative inline-flex items-center w-11 h-6 rounded-full p-0.5 transition-colors duration-150 ${
                    eventSurgeActive
                      ? "bg-[var(--status-low)]"
                      : "bg-[var(--bg-overlay)] border border-[var(--border-strong)]"
                  }`}
                >
                  <motion.span
                    layout
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className={`w-5 h-5 rounded-full bg-white shadow-sm ${
                      eventSurgeActive ? "ml-auto" : "mr-auto"
                    }`}
                  />
                </span>
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  {eventSurgeActive ? "Surge Active" : "Disabled"}
                </span>
              </button>
            </div>

            {eventSurgeActive && (
              <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <SelectField
                  label="Upcoming Event / Campaign"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  options={[
                    {
                      value: "Diwali Festive Season (+40% Spike)",
                      label: "Diwali Festival Surge (+40% Seasonal Index)",
                    },
                    {
                      value: "Black Friday / Holiday Peak (+35% Spike)",
                      label: "Black Friday & Holiday Peak (+35%)",
                    },
                    {
                      value: "Mega Clearance Discount (+25% Spike)",
                      label: "Clearance Promo Campaign (+25%)",
                    },
                    {
                      value: "Summer Seasonal Peak (+20% Spike)",
                      label: "Summer Seasonal Peak (+20%)",
                    },
                  ]}
                  className="mb-0"
                />

                <div className="p-3 rounded-[10px] bg-amber-400/[0.08] border border-amber-400/25 text-xs text-[var(--status-low)] flex items-center gap-2.5">
                  <Sparkles size={15} strokeWidth={1.5} className="shrink-0" />
                  <span>
                    Seasonal factor Sₜ = 1.40 scales peak demand projection cleanly without
                    contaminating baseline history.
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <PrimaryButton
              type="submit"
              icon={Play}
              loading={loading}
              disabled={!selectedProductId}
            >
              {loading ? "Computing Forecast..." : "Generate Demand Forecast"}
            </PrimaryButton>
          </div>
        </form>

        {/* Active Forecast Metrics */}
        {activeForecast && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          >
            <MetricCard
              priority="primary"
              title="Predicted Demand"
              numericValue={activeForecast.predictedDemand}
              valueType="units"
              subtitle={`Target horizon: ${activeForecast.targetPeriod?.toLowerCase()}`}
              icon={BrainCircuit}
              accent="cyan"
            />
            <MetricCard
              title="95% Confidence Band"
              value={formatRange(activeForecast.confidenceLower, activeForecast.confidenceUpper, "units")}
              subtitle="Lower & upper demand bounds"
              icon={Activity}
              accent="violet"
            />
            <MetricCard
              title="Model Accuracy"
              numericValue={activeForecast.accuracyMetric}
              valueType="percent"
              subtitle={`${formatInt(activeForecast.historicalDataPoints || 0)} historical points`}
              icon={CheckCircle2}
              accent="emerald"
            />
            <MetricCard
              title="Projected Momentum"
              numericValue={activeForecast.growthTrendPercentage}
              valueType="percent"
              signed
              subtitle="Period-over-period shift"
              icon={TrendingUp}
              accent={activeForecast.growthTrendPercentage >= 0 ? "cyan" : "amber"}
            />
          </motion.div>
        )}

        {/* Main Time-Series Visualization */}
        <motion.div
          key={activeForecast?.id || "empty-chart"}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <ForecastChart
            data={activeForecast?.trendData}
            loading={loading}
            thinkingStage={thinkingStage}
            productName={
              currentSelectedProduct
                ? `${currentSelectedProduct.sku} · ${currentSelectedProduct.name}`
                : ""
            }
            algorithmUsed={activeForecast?.algorithmUsed}
            onGenerateClick={() => runForecastFor(selectedProductId)}
          />
        </motion.div>

        {/* Data-Driven Forecast Insights + Product Demand Comparison */}
        {(insights.length > 0 || comparisonData.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {insights.length > 0 && (
              <div
                className={`${
                  comparisonData.length > 0 ? "lg:col-span-2" : "lg:col-span-3"
                } space-y-3`}
              >
                <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <Sparkles size={15} strokeWidth={1.5} className="text-[var(--accent-ink)]" />
                  Predictive Intelligence Insights
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {insights.map((ins, i) => (
                    <InsightCard key={i} {...ins} />
                  ))}
                </div>
              </div>
            )}

            {comparisonData.length > 0 && (
              <div className={insights.length > 0 ? "" : "lg:col-span-3"}>
                <ChartCard
                  title="SKU Demand Comparison"
                  subtitle="Latest predicted units across top SKUs"
                  height="h-56"
                >
                  <HorizontalBarComparison
                    data={comparisonData}
                    barColor="var(--secondary)"
                    seriesLabel="Predicted Demand"
                    isCurrency={false}
                  />
                </ChartCard>
              </div>
            )}
          </div>
        )}

        {/* Catalog Demand Forecasts Table */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <History size={15} strokeWidth={1.5} className="text-[var(--accent-ink)]" />
              Catalog Demand Forecasts
            </h3>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              Click any row to compute live trajectory
            </span>
          </div>

          <ForecastTable
            forecasts={paginatedForecasts}
            loading={initialLoading}
            onSelectProduct={(f) => {
              setSelectedProductId(String(f.productId));
              runForecastFor(String(f.productId));
            }}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={forecasts.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Batch Forecasting Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showBatchConfirm}
        onClose={() => setShowBatchConfirm(false)}
        onConfirm={handleBatchRun}
        loading={batchLoading}
        variant="warning"
        title="Run Batch Demand Forecasting"
        description="This will recompute monthly ensemble demand forecasts and refresh reorder triggers across every product in your catalog. Proceed?"
        confirmLabel="Run Batch Forecast"
      />
    </div>
  );
};

export default ForecastView;
