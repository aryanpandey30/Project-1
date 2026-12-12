import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import ChartTooltip from "./ChartTooltip";
import { CHART_THEME, formatCompactCurrency, formatCurrency } from "../../design/tokens";

/**
 * Toggleable Area or Bar chart for Monthly Revenue / Sales trends.
 */
export const RevenueTrendChart = ({
  data = [],
  mode = "area",
  dataKey = "revenue",
  xKey = "month",
  accentHex = "#7957FF",
  secondaryHex = "#42D6FF",
  seriesLabel = "Revenue",
  isCurrency = true,
}) => {
  const formatY = (v) => (isCurrency ? formatCompactCurrency(v) : v);
  const formatTip = (v) => (isCurrency ? formatCurrency(v) : `${v} units`);

  return (
    <ResponsiveContainer width="100%" height="100%">
      {mode === "bar" ? (
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id={`barGrad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentHex} stopOpacity={0.95} />
              <stop offset="100%" stopColor={accentHex} stopOpacity={0.45} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke={CHART_THEME.gridStroke}
          />
          <XAxis
            dataKey={xKey}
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
            tickFormatter={formatY}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.03)" }}
            content={<ChartTooltip valueFormatter={(val) => formatTip(val)} />}
          />
          <Bar
            dataKey={dataKey}
            name={seriesLabel}
            fill={`url(#barGrad-${dataKey})`}
            radius={[6, 6, 0, 0]}
            maxBarSize={44}
          />
        </BarChart>
      ) : (
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id={`areaGrad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentHex} stopOpacity={0.34} />
              <stop offset="85%" stopColor={secondaryHex} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke={CHART_THEME.gridStroke}
          />
          <XAxis
            dataKey={xKey}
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
            tickFormatter={formatY}
          />
          <Tooltip
            cursor={{ stroke: "rgba(255,255,255,0.16)", strokeDasharray: "4 4" }}
            content={<ChartTooltip valueFormatter={(val) => formatTip(val)} />}
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            name={seriesLabel}
            stroke={accentHex}
            strokeWidth={2.5}
            fill={`url(#areaGrad-${dataKey})`}
            activeDot={{ r: 5, fill: accentHex, stroke: "#080B16", strokeWidth: 2 }}
          />
        </AreaChart>
      )}
    </ResponsiveContainer>
  );
};

/**
 * Refined Donut Chart with center total readout.
 */
export const HealthDonutChart = ({
  data = [],
  centerLabel = "Total SKUs",
  centerValue,
  unitLabel = "items",
}) => {
  const total =
    centerValue !== undefined
      ? centerValue
      : data.reduce((sum, item) => sum + Number(item.value || 0), 0);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            innerRadius="62%"
            outerRadius="86%"
            paddingAngle={3}
            dataKey="value"
            stroke="rgba(8,11,22,0.75)"
            strokeWidth={2}
          >
            {data.map((entry, idx) => (
              <Cell key={`cell-${idx}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            content={
              <ChartTooltip
                valueFormatter={(val) => {
                  const pct = total > 0 ? ((Number(val) / total) * 100).toFixed(1) : "0.0";
                  return `${val} ${unitLabel} (${pct}%)`;
                }}
              />
            }
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-[11px] uppercase tracking-wider font-medium text-[#69758D]">
          {centerLabel}
        </span>
        <span className="text-2xl font-semibold text-[#F4F5FF] tabular-nums mt-0.5">
          {total}
        </span>
      </div>
    </div>
  );
};

/**
 * Horizontal segmented distribution bar for Stock Health or Category breakdown.
 */
export const HorizontalDistributionBar = ({ segments = [] }) => {
  const total = segments.reduce((acc, s) => acc + Number(s.value || 0), 0);
  if (total === 0) {
    return (
      <div className="h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden" />
    );
  }

  return (
    <div className="space-y-3">
      <div className="h-3 w-full rounded-full bg-[#0D1222] border border-white/[0.06] overflow-hidden flex gap-0.5 p-0.5">
        {segments.map((seg) => {
          const pct = (Number(seg.value || 0) / total) * 100;
          if (pct <= 0) return null;
          return (
            <div
              key={seg.name}
              title={`${seg.name}: ${seg.value} (${pct.toFixed(1)}%)`}
              style={{ width: `${pct}%`, backgroundColor: seg.color }}
              className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-300"
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
        {segments.map((seg) => {
          const pct = total > 0 ? ((Number(seg.value || 0) / total) * 100).toFixed(1) : "0.0";
          return (
            <div key={seg.name} className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <span className="text-[#9BA6BD]">{seg.name}</span>
              <span className="font-mono font-semibold text-[#F4F5FF] tabular-nums">
                {seg.value}
              </span>
              <span className="text-[11px] font-mono text-[#69758D] tabular-nums">
                ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Horizontal Bar Chart for Product-wise Sales / Category comparisons.
 */
export const HorizontalBarComparison = ({
  data = [],
  nameKey = "name",
  valueKey = "value",
  barColor = "#38BDF8",
  seriesLabel = "Revenue",
  isCurrency = true,
}) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          horizontal={false}
          stroke={CHART_THEME.gridStroke}
        />
        <XAxis
          type="number"
          stroke={CHART_THEME.axisStroke}
          tick={{ fill: CHART_THEME.tickFill, fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => (isCurrency ? formatCompactCurrency(v) : v)}
        />
        <YAxis
          type="category"
          dataKey={nameKey}
          width={120}
          stroke={CHART_THEME.axisStroke}
          tick={{ fill: "#9BA6BD", fontSize: 11 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          cursor={{ fill: "rgba(255,255,255,0.03)" }}
          content={
            <ChartTooltip
              valueFormatter={(v) =>
                isCurrency ? formatCurrency(v) : `${v} units`
              }
            />
          }
        />
        <Bar
          dataKey={valueKey}
          name={seriesLabel}
          fill={barColor}
          radius={[0, 6, 6, 0]}
          barSize={18}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};
