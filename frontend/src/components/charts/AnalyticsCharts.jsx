import React, { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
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
import { CHART_THEME } from "../../design/tokens";
import {
  formatMoney,
  formatInt,
  formatUnits,
  formatPercent,
  formatDate,
  formatDateShort,
  formatMonth,
  sortChronologicalMonths,
  computeNiceAxis,
} from "../../lib/format";
import { Num, Percent } from "../ui/Display";

/**
 * Bespoke Area / Bar trend chart with chronological sorting, nice round axis ticks,
 * period-over-period delta, pulsing latest endpoint, dashed 5% gridlines, and zero axis lines.
 */
export const RevenueTrendChart = ({
  data = [],
  mode = "area",
  dataKey = "revenue",
  xKey = "month",
  accentHex = "var(--chart-revenue, #C6F432)",
  secondaryHex = "var(--chart-secondary, #8B7CFF)",
  seriesLabel = "Revenue",
  isCurrency = true,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const enrichedData = useMemo(() => {
    const ordered =
      xKey === "month" ? sortChronologicalMonths(data, "month") : [...data];
    return ordered.map((item, idx) => {
      const curr = Number(item[dataKey] || 0);
      const prev = idx > 0 ? Number(ordered[idx - 1][dataKey] || 0) : null;
      const deltaPct =
        prev !== null && prev > 0 ? ((curr - prev) / prev) * 100 : null;
      return { ...item, _deltaPct: deltaPct };
    });
  }, [data, dataKey, xKey]);

  const yAxisConfig = useMemo(() => {
    const maxVal = enrichedData.reduce(
      (max, d) => Math.max(max, Number(d[dataKey] || 0)),
      0
    );
    return computeNiceAxis(maxVal, 4);
  }, [enrichedData, dataKey]);

  const formatY = (v) =>
    isCurrency ? formatMoney(v, { compact: true }) : formatInt(v);
  const formatTip = (v) =>
    isCurrency ? formatMoney(v, { compact: false }) : formatUnits(v);
  const formatXAxis = (val) =>
    xKey === "month" ? formatMonth(val) : formatDateShort(val);
  const formatTipLabel = (val) =>
    xKey === "month" ? formatMonth(val) : formatDate(val);

  return (
    <ResponsiveContainer width="100%" height="100%">
      {mode === "bar" ? (
        <BarChart
          data={enrichedData}
          margin={{ top: 14, right: 10, left: -8, bottom: 0 }}
          onMouseMove={(state) => {
            if (state?.activeTooltipIndex !== undefined) {
              setHoveredIdx(state.activeTooltipIndex);
            }
          }}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id={`barGrad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentHex} stopOpacity={0.95} />
              <stop offset="100%" stopColor={secondaryHex} stopOpacity={0.35} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 4"
            vertical={false}
            stroke={CHART_THEME.gridStroke}
          />
          <XAxis
            dataKey={xKey}
            tickFormatter={formatXAxis}
            tick={{ fill: CHART_THEME.tickFill, fontSize: 11, fontFamily: "var(--font-sans)" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={yAxisConfig.domain}
            ticks={yAxisConfig.ticks}
            tick={{ fill: CHART_THEME.tickFill, fontSize: 11, fontFamily: "var(--font-sans)" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatY}
          />
          <Tooltip
            cursor={{ fill: "rgba(156,163,181,0.06)" }}
            content={
              <ChartTooltip
                showDelta
                labelFormatter={formatTipLabel}
                valueFormatter={(val) => formatTip(val)}
              />
            }
          />
          <Bar
            dataKey={dataKey}
            name={seriesLabel}
            fill={`url(#barGrad-${dataKey})`}
            radius={[7, 7, 0, 0]}
            maxBarSize={42}
            animationDuration={650}
          >
            {enrichedData.map((_, idx) => (
              <Cell
                key={`bcell-${idx}`}
                fillOpacity={hoveredIdx === null || hoveredIdx === idx ? 1 : 0.45}
              />
            ))}
          </Bar>
        </BarChart>
      ) : (
        <AreaChart
          data={enrichedData}
          margin={{ top: 14, right: 12, left: -8, bottom: 0 }}
        >
          <defs>
            <linearGradient id={`areaGrad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentHex} stopOpacity={0.28} />
              <stop offset="100%" stopColor={accentHex} stopOpacity={0} />
            </linearGradient>
            <filter id={`lineGlow-${dataKey}`} x="-10%" y="-20%" width="120%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <CartesianGrid
            strokeDasharray="3 4"
            vertical={false}
            stroke={CHART_THEME.gridStroke}
          />
          <XAxis
            dataKey={xKey}
            tickFormatter={formatXAxis}
            tick={{ fill: CHART_THEME.tickFill, fontSize: 11, fontFamily: "var(--font-sans)" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={yAxisConfig.domain}
            ticks={yAxisConfig.ticks}
            tick={{ fill: CHART_THEME.tickFill, fontSize: 11, fontFamily: "var(--font-sans)" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatY}
          />
          <Tooltip
            cursor={{ stroke: "var(--border-strong)", strokeDasharray: "3 3" }}
            content={
              <ChartTooltip
                showDelta
                labelFormatter={formatTipLabel}
                valueFormatter={(val) => formatTip(val)}
              />
            }
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            name={seriesLabel}
            stroke={accentHex}
            strokeWidth={2}
            fill={`url(#areaGrad-${dataKey})`}
            filter={`url(#lineGlow-${dataKey})`}
            animationDuration={850}
            dot={(props) => {
              const { cx, cy, index } = props;
              if (index !== enrichedData.length - 1 || !cx || !cy) return null;
              return (
                <g key={`latest-${index}`}>
                  <circle cx={cx} cy={cy} r={7} fill={accentHex} opacity={0.22}>
                    <animate
                      attributeName="r"
                      values="4;9;4"
                      dur="2.4s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.35;0.05;0.35"
                      dur="2.4s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={3.5}
                    fill={accentHex}
                    stroke="var(--bg-raised)"
                    strokeWidth={2}
                  />
                </g>
              );
            }}
            activeDot={{
              r: 5,
              fill: accentHex,
              stroke: "var(--bg-raised)",
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      )}
    </ResponsiveContainer>
  );
};

/**
 * Thinner Donut Chart with rounded caps, segment gaps, lining-tabular count-up center total,
 * and bidirectional legend hover highlighting.
 */
export const HealthDonutChart = ({
  data = [],
  centerLabel = "Total SKUs",
  centerValue,
  unitLabel = "SKUs",
  activeSegment = null,
  onHoverSegment,
}) => {
  const total =
    centerValue !== undefined
      ? Number(centerValue || 0)
      : data.reduce((sum, item) => sum + Number(item.value || 0), 0);

  const [displayTotal, setDisplayTotal] = useState(0);

  useEffect(() => {
    const target = Number(total || 0);
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplayTotal(target);
      return;
    }
    const start = performance.now();
    let raf;
    const step = (now) => {
      const p = Math.min(1, (now - start) / 800);
      setDisplayTotal(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
      else setDisplayTotal(target);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [total]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            innerRadius="70%"
            outerRadius="88%"
            paddingAngle={4}
            cornerRadius={6}
            dataKey="value"
            stroke="none"
            animationDuration={750}
            onMouseEnter={(_, idx) => onHoverSegment?.(data[idx]?.name ?? null)}
            onMouseLeave={() => onHoverSegment?.(null)}
          >
            {data.map((entry, idx) => {
              const dimmed =
                activeSegment !== null && activeSegment !== entry.name;
              return (
                <Cell
                  key={`cell-${idx}`}
                  fill={entry.color}
                  fillOpacity={dimmed ? 0.25 : 1}
                  style={{ transition: "fill-opacity 180ms ease" }}
                />
              );
            })}
          </Pie>
          <Tooltip
            content={
              <ChartTooltip
                valueFormatter={(val) => {
                  const pct = total > 0 ? (Number(val) / total) * 100 : 0;
                  return `${formatInt(val)} ${unitLabel} (${formatPercent(pct)})`;
                }}
              />
            }
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="micro-label">{centerLabel}</span>
        <Num
          value={displayTotal}
          className="num-kpi text-[var(--text-primary)] mt-0.5"
        />
      </div>
    </div>
  );
};

/**
 * Segmented Stock Health Bar with gaps, animated fill, and consistent 1-decimal percentages.
 */
export const HorizontalDistributionBar = ({ segments = [] }) => {
  const [hovered, setHovered] = useState(null);
  const total = segments.reduce((acc, s) => acc + Number(s.value || 0), 0);

  if (total === 0) {
    return (
      <div className="h-3 w-full rounded-full bg-[var(--bg-base)] border border-[var(--border-subtle)]" />
    );
  }

  return (
    <div className="space-y-3.5 relative">
      <div className="h-3.5 w-full rounded-full bg-[var(--bg-base)] border border-[var(--border-subtle)] overflow-hidden flex gap-1 p-0.5">
        {segments.map((seg) => {
          const pct = (Number(seg.value || 0) / total) * 100;
          if (pct <= 0) return null;
          const isDimmed = hovered !== null && hovered !== seg.name;
          return (
            <motion.div
              key={seg.name}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={() => setHovered(seg.name)}
              onMouseLeave={() => setHovered(null)}
              title={`${seg.name}: ${formatInt(seg.value)} (${formatPercent(pct)})`}
              style={{
                width: `${pct}%`,
                backgroundColor: seg.color,
                transformOrigin: "left",
                opacity: isDimmed ? 0.3 : 1,
              }}
              className="h-full rounded-full transition-opacity duration-150 cursor-pointer"
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
        {segments.map((seg) => {
          const pct = total > 0 ? (Number(seg.value || 0) / total) * 100 : 0;
          const isActive = hovered === seg.name;
          return (
            <div
              key={seg.name}
              onMouseEnter={() => setHovered(seg.name)}
              onMouseLeave={() => setHovered(null)}
              className={`flex items-center gap-2 px-2 py-1 rounded-[8px] transition-colors cursor-default ${
                isActive ? "bg-[var(--bg-overlay)]" : ""
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <span className="text-[var(--text-secondary)]">{seg.name}</span>
              <Num
                value={seg.value}
                className="font-semibold text-[var(--text-primary)]"
              />
              <Percent
                value={pct}
                className="num-caption text-[var(--text-muted)]"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Horizontal Bar Chart with gradient fill, rounded caps, nice round ticks, and hover highlight.
 */
export const HorizontalBarComparison = ({
  data = [],
  nameKey = "name",
  valueKey = "value",
  barColor = "var(--chart-revenue, #C6F432)",
  seriesLabel = "Revenue",
  isCurrency = true,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const gradId = `hbarGrad-${String(seriesLabel).replace(/[^a-zA-Z0-9]/g, "")}`;

  const xAxisConfig = useMemo(() => {
    const maxVal = data.reduce((m, d) => Math.max(m, Number(d[valueKey] || 0)), 0);
    return computeNiceAxis(maxVal, 4);
  }, [data, valueKey]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
        onMouseMove={(state) => {
          if (state?.activeTooltipIndex !== undefined) {
            setHoveredIdx(state.activeTooltipIndex);
          }
        }}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={barColor} stopOpacity={0.45} />
            <stop offset="100%" stopColor={barColor} stopOpacity={0.95} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 4"
          horizontal={false}
          stroke={CHART_THEME.gridStroke}
        />
        <XAxis
          type="number"
          domain={xAxisConfig.domain}
          ticks={xAxisConfig.ticks}
          tick={{ fill: CHART_THEME.tickFill, fontSize: 11, fontFamily: "var(--font-sans)" }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) =>
            isCurrency ? formatMoney(v, { compact: true }) : formatInt(v)
          }
        />
        <YAxis
          type="category"
          dataKey={nameKey}
          width={120}
          tick={{ fill: "var(--text-secondary)", fontSize: 11, fontFamily: "var(--font-sans)" }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          cursor={{ fill: "rgba(156,163,181,0.05)" }}
          content={
            <ChartTooltip
              valueFormatter={(v) =>
                isCurrency ? formatMoney(v) : formatUnits(v)
              }
            />
          }
        />
        <Bar
          dataKey={valueKey}
          name={seriesLabel}
          fill={`url(#${gradId})`}
          radius={[0, 7, 7, 0]}
          barSize={16}
          animationDuration={650}
        >
          {data.map((_, idx) => (
            <Cell
              key={`hcell-${idx}`}
              fillOpacity={hoveredIdx === null || hoveredIdx === idx ? 1 : 0.45}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};
