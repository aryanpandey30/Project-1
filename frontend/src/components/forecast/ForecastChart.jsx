import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { BrainCircuit, Sparkles, Flame } from "lucide-react";
import { CHART_THEME } from "../../design/tokens";
import { ChartSkeleton } from "../ui/LoadingSkeleton";
import EmptyState from "../ui/EmptyState";

const ForecastTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  const hasActual = row.actualSales !== null && row.actualSales !== undefined;
  const hasForecast = row.predictedDemand !== null && row.predictedDemand !== undefined;
  const hasCI =
    row.confidenceLower !== null &&
    row.confidenceLower !== undefined &&
    row.confidenceUpper !== null &&
    row.confidenceUpper !== undefined;

  return (
    <div className="rounded-[12px] bg-[#192238]/95 border border-white/[0.12] px-3.5 py-3 shadow-[0_16px_38px_-6px_rgba(0,0,0,0.85)] backdrop-blur-md min-w-[200px]">
      <div className="flex items-center justify-between gap-3 pb-2 mb-2 border-b border-white/[0.08]">
        <span className="text-[11px] font-mono font-medium text-[#9BA6BD]">{label}</span>
        <span
          className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
            row.type === "FORECAST"
              ? "bg-[#42D6FF]/15 text-[#42D6FF]"
              : "bg-[#7957FF]/15 text-[#9177FF]"
          }`}
        >
          {row.type === "FORECAST" ? "Forecast" : "Historical"}
        </span>
      </div>

      <div className="space-y-1.5 text-xs">
        {hasActual && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-[#9BA6BD]">
              <span className="w-2 h-2 rounded-full bg-[#7957FF]" />
              Actual Demand
            </span>
            <span className="font-mono font-semibold text-[#F4F5FF] tabular-nums">
              {row.actualSales} units
            </span>
          </div>
        )}

        {hasForecast && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-[#9BA6BD]">
              <span className="w-2 h-2 rounded-full bg-[#42D6FF]" />
              Predicted Demand
            </span>
            <span className="font-mono font-semibold text-[#42D6FF] tabular-nums">
              {row.predictedDemand} units
            </span>
          </div>
        )}

        {hasCI && (
          <div className="flex items-center justify-between gap-4 pt-1 border-t border-white/[0.06]">
            <span className="text-[#69758D]">95% Confidence</span>
            <span className="font-mono text-[#F4F5FF] tabular-nums">
              {row.confidenceLower} – {row.confidenceUpper}
            </span>
          </div>
        )}

        {row.eventMarker && (
          <div className="flex items-center gap-1.5 pt-1 text-[11px] text-[#FFB84D]">
            <Flame size={12} className="shrink-0" />
            <span className="truncate">{row.eventMarker}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const ForecastChart = ({
  data = [],
  productName,
  algorithmUsed,
  loading = false,
  onGenerateClick,
}) => {
  const { formattedData, boundaryDate, hasConfidenceInterval } = useMemo(() => {
    if (!data || data.length === 0) {
      return { formattedData: [], boundaryDate: null, hasConfidenceInterval: false };
    }

    let lastActualIdx = -1;
    let firstForecastIdx = -1;
    let anyCI = false;

    data.forEach((d, idx) => {
      if (d.actualSales !== undefined && d.actualSales !== null) {
        lastActualIdx = idx;
      }
      if (
        (d.type === "FORECAST" || d.predictedDemand !== undefined) &&
        firstForecastIdx === -1
      ) {
        firstForecastIdx = idx;
      }
      if (d.confidenceLower !== undefined && d.confidenceUpper !== undefined) {
        anyCI = true;
      }
    });

    const mapped = data.map((d, idx) => {
      const hasPred = d.predictedDemand !== undefined && d.predictedDemand !== null;
      const hasLower = d.confidenceLower !== undefined && d.confidenceLower !== null;
      const hasUpper = d.confidenceUpper !== undefined && d.confidenceUpper !== null;

      // Bridge the last historical point to the forecast line for visual continuity
      const isBridge = idx === lastActualIdx && firstForecastIdx > lastActualIdx;
      const forecastBridge = isBridge
        ? d.actualSales
        : hasPred
        ? d.predictedDemand
        : null;

      const ciBase = hasLower && hasUpper ? d.confidenceLower : isBridge ? d.actualSales : null;
      const ciSpan =
        hasLower && hasUpper
          ? Math.max(0, d.confidenceUpper - d.confidenceLower)
          : isBridge
          ? 0
          : null;

      return {
        date: d.date,
        type: d.type || (hasPred ? "FORECAST" : "ACTUAL"),
        actualSales: d.actualSales ?? null,
        predictedDemand: hasPred ? d.predictedDemand : null,
        _forecastLine: forecastBridge,
        confidenceLower: hasLower ? d.confidenceLower : null,
        confidenceUpper: hasUpper ? d.confidenceUpper : null,
        _ciBase: ciBase,
        _ciSpan: ciSpan,
        eventMarker: d.eventMarker || null,
      };
    });

    const boundary =
      lastActualIdx >= 0 && firstForecastIdx > lastActualIdx
        ? data[lastActualIdx].date
        : null;

    return {
      formattedData: mapped,
      boundaryDate: boundary,
      hasConfidenceInterval: anyCI,
    };
  }, [data]);

  if (loading) {
    return <ChartSkeleton height="h-80" />;
  }

  if (!data || data.length === 0) {
    return (
      <div className="rounded-[14px] border border-white/[0.075] bg-[#131A2B] p-6">
        <EmptyState
          icon={BrainCircuit}
          accent="cyan"
          title="Ready to Generate Predictive Demand Trajectory"
          description="Select a target SKU, forecasting horizon, and ML algorithm above to visualize historical demand alongside future projections and 95% confidence bounds."
          action={
            onGenerateClick && (
              <button
                type="button"
                onClick={onGenerateClick}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#42D6FF]/15 hover:bg-[#42D6FF]/25 border border-[#42D6FF]/35 text-[#42D6FF] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Sparkles size={14} />
                Run Selected Forecast
              </button>
            )
          }
        />
      </div>
    );
  }

  return (
    <div className="rounded-[14px] border border-white/[0.075] bg-[#131A2B] shadow-[0_6px_28px_-8px_rgba(0,0,0,0.55)] p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-white/[0.06]">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h4 className="text-sm sm:text-base font-semibold text-[#F4F5FF] tracking-tight">
              Demand Forecast Trajectory &amp; Confidence Interval
            </h4>
            {algorithmUsed && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#42D6FF]/10 text-[#42D6FF] border border-[#42D6FF]/25">
                {algorithmUsed}
              </span>
            )}
          </div>
          {productName && (
            <p className="text-xs text-[#9BA6BD] font-mono mt-1">{productName}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#9BA6BD]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#7957FF] rounded-full" />
            Historical Demand
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-[#42D6FF]" />
            Predicted Demand
          </span>
          {hasConfidenceInterval && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2.5 rounded-xs bg-[#42D6FF]/20 border border-[#42D6FF]/40" />
              95% Confidence Band
            </span>
          )}
        </div>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={formattedData}
            margin={{ top: 14, right: 18, left: -8, bottom: 4 }}
          >
            <defs>
              <linearGradient id="ciRangeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#42D6FF" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#42D6FF" stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={CHART_THEME.gridStroke}
            />
            <XAxis
              dataKey="date"
              stroke={CHART_THEME.axisStroke}
              tick={{ fill: CHART_THEME.tickFill, fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: CHART_THEME.axisStroke }}
            />
            <YAxis
              stroke={CHART_THEME.axisStroke}
              tick={{ fill: CHART_THEME.tickFill, fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ stroke: "rgba(66, 214, 255, 0.28)", strokeDasharray: "4 4" }}
              content={<ForecastTooltip />}
            />

            {boundaryDate && (
              <ReferenceLine
                x={boundaryDate}
                stroke="rgba(255, 255, 255, 0.2)"
                strokeDasharray="4 4"
                label={{
                  value: "Forecast Horizon →",
                  position: "insideTopRight",
                  fill: "#9BA6BD",
                  fontSize: 10,
                }}
              />
            )}

            {/* Confidence Interval Band (stacked transparent base + cyan span) */}
            {hasConfidenceInterval && (
              <Area
                type="monotone"
                stackId="confidence"
                dataKey="_ciBase"
                stroke="none"
                fill="transparent"
                isAnimationActive={false}
              />
            )}
            {hasConfidenceInterval && (
              <Area
                type="monotone"
                stackId="confidence"
                dataKey="_ciSpan"
                stroke="rgba(66, 214, 255, 0.25)"
                strokeWidth={1}
                fill="url(#ciRangeGrad)"
                isAnimationActive={true}
              />
            )}

            {/* Historical Actual Sales */}
            <Line
              type="monotone"
              dataKey="actualSales"
              name="Actual Demand"
              stroke="#7957FF"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "#7957FF", stroke: "#080B16", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "#9177FF", stroke: "#080B16", strokeWidth: 2 }}
              connectNulls={false}
            />

            {/* Forecast Projection Line */}
            <Line
              type="monotone"
              dataKey="_forecastLine"
              name="Predicted Demand"
              stroke="#42D6FF"
              strokeWidth={2.75}
              strokeDasharray="6 5"
              dot={(props) => {
                const { cx, cy, payload } = props;
                if (!cx || !cy || payload?.predictedDemand === null) return null;
                return (
                  <circle
                    key={`dot-${payload.date}`}
                    cx={cx}
                    cy={cy}
                    r={5.5}
                    fill="#42D6FF"
                    stroke="#080B16"
                    strokeWidth={2.5}
                  />
                );
              }}
              activeDot={{ r: 7, fill: "#42D6FF", stroke: "#080B16", strokeWidth: 2 }}
              connectNulls
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ForecastChart;
