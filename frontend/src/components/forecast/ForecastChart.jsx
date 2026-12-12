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
import { Radio, Sparkles, Flame } from "lucide-react";
import { CHART_THEME } from "../../design/tokens";
import { ChartSkeleton } from "../ui/LoadingSkeleton";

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
    <div className="rounded-[10px] bg-[var(--bg-glass)] border border-[var(--border-strong)] px-3.5 py-3 shadow-[var(--shadow-overlay)] backdrop-blur-md min-w-[205px]">
      <div className="flex items-center justify-between gap-3 pb-2 mb-2 border-b border-[var(--border-subtle)]">
        <span className="text-[11px] font-mono font-medium text-[var(--text-secondary)]">
          {label}
        </span>
        <span
          className={`text-[10px] font-mono font-semibold uppercase px-1.5 py-0.5 rounded-[6px] ${
            row.type === "FORECAST"
              ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
              : "bg-[var(--secondary-soft)] text-[var(--secondary)]"
          }`}
        >
          {row.type === "FORECAST" ? "Forecast" : "Historical"}
        </span>
      </div>

      <div className="space-y-1.5 text-xs">
        {hasActual && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-[var(--text-secondary)]">
              <span className="w-2 h-2 rounded-full bg-[var(--secondary)]" />
              Actual Demand
            </span>
            <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
              {row.actualSales} units
            </span>
          </div>
        )}

        {hasForecast && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-[var(--text-secondary)]">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              Predicted Demand
            </span>
            <span className="font-mono font-semibold text-[var(--accent-ink)] tabular-nums">
              {row.predictedDemand} units
            </span>
          </div>
        )}

        {hasCI && (
          <div className="flex items-center justify-between gap-4 pt-1 border-t border-[var(--border-subtle)]">
            <span className="text-[var(--text-muted)]">95% Confidence</span>
            <span className="font-mono text-[var(--text-primary)] tabular-nums">
              {row.confidenceLower} – {row.confidenceUpper}
            </span>
          </div>
        )}

        {row.eventMarker && (
          <div className="flex items-center gap-1.5 pt-1 text-[11px] text-[var(--status-low)]">
            <Flame size={12} strokeWidth={1.5} className="shrink-0" />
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
  thinkingStage = 0,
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

      const isBridge = idx === lastActualIdx && firstForecastIdx > lastActualIdx;
      const forecastBridge = isBridge
        ? d.actualSales
        : hasPred
        ? d.predictedDemand
        : null;

      const ciBase =
        hasLower && hasUpper
          ? d.confidenceLower
          : isBridge
          ? d.actualSales
          : null;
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

  const STAGES = [
    "Loading historical telemetry",
    "Fitting seasonal multipliers",
    "Computing 95% confidence bounds",
  ];

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="rounded-[14px] surface-raised p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--accent)]" />
            </span>
            <span className="text-xs font-mono text-[var(--accent-ink)]">
              {STAGES[thinkingStage % STAGES.length]}...
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
            {STAGES.map((label, i) => (
              <span
                key={label}
                className={
                  i <= thinkingStage ? "text-[var(--text-primary)]" : "opacity-45"
                }
              >
                {i + 1}. {label.split(" ")[0]}
                {i < STAGES.length - 1 ? " →" : ""}
              </span>
            ))}
          </div>
        </div>
        <ChartSkeleton height="h-72" />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="rounded-[14px] surface-raised py-9 px-6 flex flex-col items-center justify-center text-center">
        {/* Compact animated orbital pulse icon */}
        <div className="relative flex items-center justify-center w-14 h-14 mb-4">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-dashed border-[var(--accent-border)] animate-[beam-spin_12s_linear_infinite]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-2 rounded-full border border-[var(--secondary-border)]"
          />
          <Radio size={20} strokeWidth={1.5} className="text-[var(--accent-ink)]" />
        </div>

        <h4 className="font-display text-2xl text-[var(--text-primary)] tracking-tight">
          Ready to project future demand
        </h4>
        <p className="text-xs text-[var(--text-secondary)] mt-1.5 max-w-md leading-relaxed">
          Select a target SKU and forecasting model above to plot historical velocity against
          predicted demand and 95% confidence bounds.
        </p>

        {onGenerateClick && (
          <button
            type="button"
            onClick={onGenerateClick}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#07090F] text-xs font-semibold transition-all cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
          >
            <Sparkles size={14} strokeWidth={1.75} />
            Run Selected Forecast
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-[14px] surface-raised p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h4 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] tracking-tight">
              Demand Trajectory &amp; Confidence Interval
            </h4>
            {algorithmUsed && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-[6px] bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)]">
                {algorithmUsed}
              </span>
            )}
          </div>
          {productName && (
            <p className="text-xs text-[var(--text-secondary)] font-mono mt-1">
              {productName}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#8B7CFF] rounded-full" />
            Historical
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-[#C6F432]" />
            Forecast
          </span>
          {hasConfidenceInterval && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2.5 rounded-[3px] bg-[#C6F432]/20 border border-[#C6F432]/40" />
              95% CI Ribbon
            </span>
          )}
        </div>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={formattedData}
            margin={{ top: 18, right: 18, left: -8, bottom: 4 }}
          >
            <defs>
              <linearGradient id="ciRangeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C6F432" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#8B7CFF" stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 4"
              vertical={false}
              stroke={CHART_THEME.gridStroke}
            />
            <XAxis
              dataKey="date"
              tick={{ fill: CHART_THEME.tickFill, fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: CHART_THEME.tickFill, fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ stroke: "var(--border-strong)", strokeDasharray: "3 3" }}
              content={<ForecastTooltip />}
            />

            {boundaryDate && (
              <ReferenceLine
                x={boundaryDate}
                stroke="var(--border-strong)"
                strokeDasharray="4 4"
                label={{
                  value: "Today",
                  position: "insideTopRight",
                  fill: "var(--text-secondary)",
                  fontSize: 11,
                }}
              />
            )}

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
                stroke="rgba(198, 244, 50, 0.28)"
                strokeWidth={1}
                fill="url(#ciRangeGrad)"
                animationDuration={750}
              />
            )}

            <Line
              type="monotone"
              dataKey="actualSales"
              name="Actual Demand"
              stroke="#8B7CFF"
              strokeWidth={2}
              dot={{ r: 3.5, fill: "#8B7CFF", stroke: "var(--bg-raised)", strokeWidth: 2 }}
              activeDot={{ r: 5.5, fill: "#8B7CFF", stroke: "var(--bg-raised)", strokeWidth: 2 }}
              connectNulls={false}
              animationDuration={800}
            />

            <Line
              type="monotone"
              dataKey="_forecastLine"
              name="Predicted Demand"
              stroke="#C6F432"
              strokeWidth={2.5}
              strokeDasharray="6 5"
              className="forecast-dash-march"
              dot={(props) => {
                const { cx, cy, payload } = props;
                if (!cx || !cy || payload?.predictedDemand === null) return null;
                return (
                  <g key={`fdot-${payload.date}`}>
                    <circle cx={cx} cy={cy} r={8} fill="#C6F432" opacity={0.2}>
                      <animate
                        attributeName="r"
                        values="5;10;5"
                        dur="2.2s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={4.5}
                      fill="#C6F432"
                      stroke="var(--bg-raised)"
                      strokeWidth={2}
                    />
                  </g>
                );
              }}
              activeDot={{ r: 6.5, fill: "#C6F432", stroke: "var(--bg-raised)", strokeWidth: 2 }}
              connectNulls
              animationDuration={900}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ForecastChart;
